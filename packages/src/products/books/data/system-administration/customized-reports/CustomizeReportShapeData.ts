import type { CustomizeReportShapeKind } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

/**
 * Shape outlines drawn in a 100 x 100 box and stretched to the item's size. The same SVG markup is used on the
 * designer page and in the printed PDF, so both always match.
 */
type ShapeGeometry =
  | { element: "rect"; radius?: number }
  | { element: "ellipse" }
  | { element: "polygon"; points: string }
  | { element: "polyline"; points: string }
  | { element: "path"; d: string };

export type CustomizeReportShapeDefinition = {
  kind: CustomizeReportShapeKind;
  label: string;
  category: "Basic shapes" | "Arrows" | "Stars & symbols";
  geometry: ShapeGeometry;
  defaultSize: { width: number; height: number };
};

export const CustomizeReportShapeDefinitions: CustomizeReportShapeDefinition[] = [
  { kind: "rectangle", label: "Rectangle", category: "Basic shapes", geometry: { element: "rect" }, defaultSize: { width: 140, height: 80 } },
  { kind: "rounded-rectangle", label: "Rounded rectangle", category: "Basic shapes", geometry: { element: "rect", radius: 12 }, defaultSize: { width: 140, height: 80 } },
  { kind: "ellipse", label: "Oval", category: "Basic shapes", geometry: { element: "ellipse" }, defaultSize: { width: 120, height: 80 } },
  { kind: "circle", label: "Circle", category: "Basic shapes", geometry: { element: "ellipse" }, defaultSize: { width: 90, height: 90 } },
  { kind: "triangle", label: "Triangle", category: "Basic shapes", geometry: { element: "polygon", points: "50,2 98,98 2,98" }, defaultSize: { width: 100, height: 90 } },
  { kind: "right-triangle", label: "Right triangle", category: "Basic shapes", geometry: { element: "polygon", points: "2,2 2,98 98,98" }, defaultSize: { width: 100, height: 90 } },
  { kind: "diamond", label: "Diamond", category: "Basic shapes", geometry: { element: "polygon", points: "50,2 98,50 50,98 2,50" }, defaultSize: { width: 100, height: 100 } },
  { kind: "parallelogram", label: "Parallelogram", category: "Basic shapes", geometry: { element: "polygon", points: "25,2 98,2 75,98 2,98" }, defaultSize: { width: 140, height: 70 } },
  { kind: "trapezoid", label: "Trapezoid", category: "Basic shapes", geometry: { element: "polygon", points: "22,2 78,2 98,98 2,98" }, defaultSize: { width: 140, height: 70 } },
  { kind: "pentagon", label: "Pentagon", category: "Basic shapes", geometry: { element: "polygon", points: "50,2 98,38 80,98 20,98 2,38" }, defaultSize: { width: 100, height: 95 } },
  { kind: "hexagon", label: "Hexagon", category: "Basic shapes", geometry: { element: "polygon", points: "25,2 75,2 98,50 75,98 25,98 2,50" }, defaultSize: { width: 110, height: 95 } },
  { kind: "octagon", label: "Octagon", category: "Basic shapes", geometry: { element: "polygon", points: "30,2 70,2 98,30 98,70 70,98 30,98 2,70 2,30" }, defaultSize: { width: 100, height: 100 } },
  { kind: "diagonal-line", label: "Diagonal line", category: "Basic shapes", geometry: { element: "polyline", points: "2,98 98,2" }, defaultSize: { width: 120, height: 60 } },
  { kind: "arrow-right", label: "Right arrow", category: "Arrows", geometry: { element: "polygon", points: "2,30 62,30 62,5 98,50 62,95 62,70 2,70" }, defaultSize: { width: 140, height: 60 } },
  { kind: "arrow-left", label: "Left arrow", category: "Arrows", geometry: { element: "polygon", points: "98,30 38,30 38,5 2,50 38,95 38,70 98,70" }, defaultSize: { width: 140, height: 60 } },
  { kind: "arrow-up", label: "Up arrow", category: "Arrows", geometry: { element: "polygon", points: "30,98 30,38 5,38 50,2 95,38 70,38 70,98" }, defaultSize: { width: 60, height: 140 } },
  { kind: "arrow-down", label: "Down arrow", category: "Arrows", geometry: { element: "polygon", points: "30,2 30,62 5,62 50,98 95,62 70,62 70,2" }, defaultSize: { width: 60, height: 140 } },
  { kind: "double-arrow", label: "Left-right arrow", category: "Arrows", geometry: { element: "polygon", points: "2,50 25,5 25,30 75,30 75,5 98,50 75,95 75,70 25,70 25,95" }, defaultSize: { width: 160, height: 60 } },
  { kind: "chevron", label: "Chevron", category: "Arrows", geometry: { element: "polygon", points: "2,2 70,2 98,50 70,98 2,98 30,50" }, defaultSize: { width: 120, height: 60 } },
  { kind: "star", label: "Star", category: "Stars & symbols", geometry: { element: "polygon", points: "50,2 61,37 98,37 68,59 79,95 50,73 21,95 32,59 2,37 39,37" }, defaultSize: { width: 100, height: 100 } },
  { kind: "plus", label: "Plus", category: "Stars & symbols", geometry: { element: "polygon", points: "35,2 65,2 65,35 98,35 98,65 65,65 65,98 35,98 35,65 2,65 2,35 35,35" }, defaultSize: { width: 90, height: 90 } },
  { kind: "heart", label: "Heart", category: "Stars & symbols", geometry: { element: "path", d: "M50,92 C20,70 2,52 2,30 C2,14 14,4 28,4 C38,4 46,10 50,18 C54,10 62,4 72,4 C86,4 98,14 98,30 C98,52 80,70 50,92 Z" }, defaultSize: { width: 100, height: 90 } },
];

export const DefaultShapeFillColor = "#dbeafe";
export const DefaultShapeStrokeColor = "#1e3a8a";
export const DefaultShapeStrokeWidth = 1.5;

export function getCustomizeReportShapeDefinition(kind?: CustomizeReportShapeKind) {
  return CustomizeReportShapeDefinitions.find((definition) => definition.kind === kind) ?? CustomizeReportShapeDefinitions[0];
}

function escapeSvgAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** SVG markup for a shape that fills its box. Stroke width stays the same however the shape is stretched. */
export function createCustomizeReportShapeSvg(options: {
  kind?: CustomizeReportShapeKind;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const { geometry } = getCustomizeReportShapeDefinition(options.kind);
  const isOpenShape = geometry.element === "polyline";
  const fill = isOpenShape ? "none" : escapeSvgAttribute(options.fill || "none");
  const stroke = escapeSvgAttribute(options.stroke || "none");
  const strokeWidth = Math.max(0, options.strokeWidth ?? DefaultShapeStrokeWidth);
  const paint = `fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
  const body =
    geometry.element === "rect"
      ? `<rect x="1" y="1" width="98" height="98" rx="${geometry.radius ?? 0}" ry="${geometry.radius ?? 0}" ${paint} />`
      : geometry.element === "ellipse"
        ? `<ellipse cx="50" cy="50" rx="49" ry="49" ${paint} />`
        : geometry.element === "path"
          ? `<path d="${geometry.d}" ${paint} />`
          : `<${geometry.element} points="${geometry.points}" ${paint} />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style="display:block;overflow:visible">${body}</svg>`;
}
