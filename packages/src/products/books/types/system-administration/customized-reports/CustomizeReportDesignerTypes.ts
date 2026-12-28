import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

export type DragState = {
  elementId: string;
  elementType: "field" | "line" | "table";
  action: "move" | "resize";
  resizeHandle?: "nw" | "ne" | "sw" | "se";
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  originWidth?: number;
  originHeight?: number;
  groupOrigins?: Array<{
    key: SelectedElementKey;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
};

export type CanvasSelectionState = {
  additive: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
};

export type CanvasSelectionRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ReportElementBounds = {
  id: string;
  label: string;
  type: "field" | "line" | "table";
  x: number;
  y: number;
  width: number;
  height: number;
};

export type AlignmentGuide = {
  id: string;
  /** "align" draws a dashed line on a shared edge/center; "spacing" draws a measured gap with its distance. */
  kind?: "align" | "spacing";
  orientation: "horizontal" | "vertical";
  position: number;
  start: number;
  end: number;
  /** Spacing only: the measured gap, in layout points. */
  distance?: number;
  /** Spacing only: true when this gap equals a matching gap (even spacing). */
  isEqualGap?: boolean;
  /** Spacing only: an Alt-hover measurement between the selection and another item (drawn in red). */
  isMeasurement?: boolean;
};

export type SnapPosition = {
  x: number;
  y: number;
  guides: AlignmentGuide[];
};

export type LayoutHistory = {
  past: CustomizeReportLayout[];
  future: CustomizeReportLayout[];
};

export type SelectedElementKey = `field:${string}` | `line:${string}` | `table:${string}`;

export type AlignDistributionAction =
  | "left"
  | "center"
  | "right"
  | "top"
  | "middle"
  | "bottom"
  | "distribute-horizontal"
  | "distribute-vertical";


export type CustomizeReportPendingConfirmAction =
  | { kind: "reset" }
  | { kind: "template" }
  | { kind: "switchReport"; reportId: string };

export type GroupAutoLayoutDirection = "vertical" | "horizontal";

export type GroupAutoLayoutAlign = "start" | "center" | "end" | "stretch";

export type GroupAutoLayoutPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

/** Figma-style auto layout for a group, applied once to item positions (not stored with the layout). */
export type GroupAutoLayoutSettings = {
  direction: GroupAutoLayoutDirection;
  /** Lays items out last-to-first, like flex-direction: row-reverse / column-reverse. */
  reverse: boolean;
  gap: number;
  align: GroupAutoLayoutAlign;
  padding: GroupAutoLayoutPadding;
};

export type GroupAutoLayoutState = {
  groupId: string;
  /** The group item that surrounds all the others (e.g. a background box); padding is measured from it. */
  frameId: string | null;
  frameLabel: string | null;
  hasLockedItems: boolean;
  settings: GroupAutoLayoutSettings;
};
