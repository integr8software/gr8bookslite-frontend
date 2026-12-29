import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type {
  CustomizeReportModuleOption,
  CustomizeReportPageSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const CustomizeReportPreviewErrorMessage = "Unable to generate PDF preview.";
const PreviewLoadingHtml =
  '<!doctype html><title>Generating PDF preview...</title><body style="margin:0;display:flex;height:100vh;align-items:center;justify-content:center;font-family:Arial,sans-serif;color:#475569;background:#f8fafc">Generating PDF preview...</body>';

type UseCustomizeReportPdfPreviewParams = {
  pageSetup: CustomizeReportPageSetup;
  reportData: Record<string, unknown>;
  selectedReport: CustomizeReportModuleOption | null;
  templatePreview: string;
};

export function useCustomizeReportPdfPreview({
  pageSetup,
  reportData,
  selectedReport,
  templatePreview,
}: UseCustomizeReportPdfPreviewParams) {
  const previewMutation = useMutation({
    mutationFn: RenderCustomizeReportPdf,
  });

  async function handlePreviewPdf() {
    if (!selectedReport) {
      toast.error("Select a report module before previewing.");
      return;
    }

    const previewWindow = window.open("", "_blank");
    // Show something in the new tab while the PDF renders instead of a blank about:blank page.
    previewWindow?.document.write(PreviewLoadingHtml);

    try {
      const pdfBlob = await previewMutation.mutateAsync({
        template: templatePreview,
        data: reportData,
        fileName: `${selectedReport.documentPrefix}-custom-report-preview`,
        page: {
          format: pageSetup.format,
          height: pageSetup.height,
          landscape: pageSetup.orientation === "landscape",
          width: pageSetup.width,
        },
      });
      const pdfUrl = URL.createObjectURL(pdfBlob);

      if (previewWindow) {
        previewWindow.location.href = pdfUrl;
      } else {
        window.location.href = pdfUrl;
      }
    } catch (error) {
      previewWindow?.close();
      toast.error(error instanceof Error ? error.message : CustomizeReportPreviewErrorMessage);
    }
  }

  return {
    handlePreviewPdf,
    isRendering: previewMutation.isPending,
  };
}
