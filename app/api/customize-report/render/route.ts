import { createRequire } from "module";
import { NextResponse } from "next/server";
import { inlineCustomizeReportImages } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportImageInliner";
import type { CustomizeReportPaperFormat } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
export const runtime = "nodejs";

type CustomizeReportRenderPdfPayload = {
  data?: Record<string, unknown>;
  documentTitle?: string;
  fileName?: string;
  page?: {
    format?: CustomizeReportPaperFormat;
    height?: number;
    landscape?: boolean;
    width?: number;
  };
  template: string;
};

const ChromePdfFormats: CustomizeReportPaperFormat[] = ["A3", "A4", "A5", "B4", "B5", "Legal", "Letter", "Tabloid"];

const SupportedPdfFormats: CustomizeReportPaperFormat[] = [...ChromePdfFormats, "Custom", "Executive", "Folio", "Statement"];

const PageNumberFooterTemplate = `
  <div style="
    box-sizing: border-box;
    width: 100%;
    padding: 0 22px 6px 22px;
    color: #475569;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 8px;
    text-align: right;
  ">
    Page <span class="pageNumber"></span> of <span class="totalPages"></span>
  </div>
`;

type JsreportInstance = {
  init: () => Promise<void>;
  render: (request: { template: Record<string, unknown>; data?: Record<string, unknown> }) => Promise<{ content: Buffer }>;
};

type JsreportFactory = (options?: Record<string, unknown>) => JsreportInstance & {
  use: (extension: unknown) => void;
};

const require = createRequire(import.meta.url);
let reporterPromise: Promise<JsreportInstance> | null = null;

async function createReporter() {
  const jsreport = require("@jsreport/jsreport-core") as JsreportFactory;
  const chromePdf = require("@jsreport/jsreport-chrome-pdf") as () => unknown;
  const handlebars = require("@jsreport/jsreport-handlebars") as () => unknown;

  const reporter = jsreport({
    reportTimeout: 120000,
    chrome: {
      // Keeps one Chrome running between renders instead of launching a new one for every preview.
      strategy: "chrome-pool",
      numberOfWorkers: 1,
      launchOptions: {
        args: ["--no-sandbox", "--disable-dev-shm-usage"],
        timeout: 120000,
        protocolTimeout: 120000,
      },
    },
  });

  reporter.use(chromePdf());
  reporter.use(handlebars());

  await reporter.init();

  return reporter;
}

function getReporter() {
  reporterPromise ??= createReporter();
  return reporterPromise;
}

function sanitizeFileName(fileName?: string) {
  return (fileName || "custom-report")
    .replace(/[^a-z0-9-_]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function escapeHtmlText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function setDocumentTitle(template: string, title: string) {
  const titleTag = `<title>${escapeHtmlText(title)}</title>`;
  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(template)) {
    return template.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, titleTag);
  }

  return template.replace("</head>", `${titleTag}</head>`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRenderRequest(value: unknown): CustomizeReportRenderPdfPayload | null {
  if (!isRecord(value) || typeof value.template !== "string" || !value.template.trim()) {
    return null;
  }

  const page = isRecord(value.page) ? value.page : {};
  const format = page.format;
  const height = page.height;
  const landscape = page.landscape;
  const width = page.width;
  const documentTitle = typeof value.documentTitle === "string" ? value.documentTitle.trim() : "";

  if (format !== undefined && !SupportedPdfFormats.includes(String(format) as CustomizeReportPaperFormat)) {
    return null;
  }

  if (landscape !== undefined && typeof landscape !== "boolean") {
    return null;
  }

  if (height !== undefined && (typeof height !== "number" || !Number.isFinite(height) || height <= 0)) {
    return null;
  }

  if (width !== undefined && (typeof width !== "number" || !Number.isFinite(width) || width <= 0)) {
    return null;
  }

  const parsedFormat =
    typeof format === "string" && SupportedPdfFormats.includes(format as CustomizeReportPaperFormat)
      ? (format as CustomizeReportPaperFormat)
      : undefined;

  return {
    data: isRecord(value.data) ? value.data : undefined,
    documentTitle: documentTitle || undefined,
    fileName: typeof value.fileName === "string" ? value.fileName : undefined,
    page: {
      format: parsedFormat,
      height,
      landscape,
      width,
    },
    template: value.template,
  };
}

function extractRepeatedHeader(template: string, data?: Record<string, unknown>) {
  const marker = /<!--CUSTOMIZE_REPORT_REPEAT_HEADER_START height="([\d.]+)"-->([\s\S]*?)<!--CUSTOMIZE_REPORT_REPEAT_HEADER_END-->/;
  const match = template.match(marker);

  if (!match) {
    return { headerTemplate: "<div></div>", marginTop: "0in", template };
  }

  const height = Math.max(1, Number(match[1]) || 104);
  const renderedHeader = match[2].replace(/{{([^{}]+)}}/g, (_token, key: string) => {
    const value = data?.[key.trim()];
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  });

  return {
    headerTemplate: `<div style="position:absolute;top:0;left:0;width:100%;height:${height}px;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;">${renderedHeader}</div>`,
    marginTop: `${height}px`,
    template: template.replace(marker, ""),
  };
}

export async function POST(request: Request) {
  try {
    const body = parseRenderRequest(await request.json());

    if (!body) {
      return NextResponse.json({ message: "Valid report template content is required." }, { status: 400 });
    }

    const [reporter, inlined] = await Promise.all([getReporter(), inlineCustomizeReportImages(body.template, body.data)]);
    const repeatedHeader = extractRepeatedHeader(inlined.template, inlined.data);
    const useNamedFormat = body.page?.format && ChromePdfFormats.includes(body.page.format);
    const report = await reporter.render({
      template: {
        content: setDocumentTitle(repeatedHeader.template, body.documentTitle || body.fileName || "Customized Report"),
        engine: "handlebars",
        recipe: "chrome-pdf",
        chrome: {
          ...(useNamedFormat ? { format: body.page?.format } : {}),
          ...(!useNamedFormat && body.page?.width ? { width: `${body.page.width}px` } : {}),
          ...(!useNamedFormat && body.page?.height ? { height: `${body.page.height}px` } : {}),
          displayHeaderFooter: true,
          footerTemplate: PageNumberFooterTemplate,
          headerTemplate: repeatedHeader.headerTemplate,
          landscape: body.page?.landscape || false,
          marginTop: repeatedHeader.marginTop,
          marginRight: "0in",
          marginBottom: "22px",
          marginLeft: "0in",
          printBackground: true,
          waitForNetworkIdle: false,
        },
      },
      data: inlined.data,
    });

    const fileName = `${sanitizeFileName(body.fileName)}.pdf`;

    return new NextResponse(new Uint8Array(report.content), {
      headers: {
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("[customize-report:render] PDF render failed", {
      message: error instanceof Error ? error.message : "Unknown render error.",
    });

    return NextResponse.json(
      {
        message: "Unable to render the report.",
      },
      { status: 500 },
    );
  }
}
