import {
  FieldNumberControl,
  InspectorSection,
  PlacementCheckbox,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportFormControls";
import { CustomizeReportElementActionPanel as ElementActionPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportElementActionPanel";
import { InspectorNumberInputClassName } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type {
  CustomizeReportLine,
  CustomizeReportPageSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { clamp } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

export function CustomizeReportLineInspector({
  line,
  onDelete,
  onDuplicate,
  onLayer,
  onToggleLock,
  onToggleVisible,
  onUpdate,
  pageSetup,
}: {
  line: CustomizeReportLine;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (action: "backward" | "forward" | "back" | "front") => void;
  onToggleLock: () => void;
  onToggleVisible: () => void;
  onUpdate: (updater: (line: CustomizeReportLine) => CustomizeReportLine) => void;
  pageSetup: CustomizeReportPageSetup;
}) {
  return (
    <>
      <ElementActionPanel
        isLocked={Boolean(line.locked)}
        isVisible={line.visible}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        onLayer={onLayer}
        onToggleLock={onToggleLock}
        onToggleVisible={onToggleVisible}
      />

      <InspectorSection title="Style">
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Direction</span>
            <select
              className={InspectorNumberInputClassName}
              onChange={(event) =>
                onUpdate((currentLine) => ({
                  ...currentLine,
                  orientation: event.target.value as CustomizeReportLine["orientation"],
                }))
              }
              value={line.orientation}
            >
              <option value="horizontal">Horizontal</option>
              <option value="vertical">Vertical</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Color</span>
            <input
              className="block h-9 w-full cursor-pointer rounded-md border border-slate-200 bg-white px-1"
              onChange={(event) =>
                onUpdate((currentLine) => ({
                  ...currentLine,
                  color: event.target.value,
                }))
              }
              type="color"
              value={line.color}
            />
          </label>
          <FieldNumberControl
            label="Length"
            value={line.length}
            onChange={(value) =>
              onUpdate((currentLine) => ({
                ...currentLine,
                length: clamp(
                  value,
                  12,
                  currentLine.orientation === "horizontal"
                    ? pageSetup.width - currentLine.x
                    : pageSetup.height - currentLine.y,
                ),
              }))
            }
          />
          <FieldNumberControl
            label="Thickness"
            value={line.thickness}
            onChange={(value) =>
              onUpdate((currentLine) => ({
                ...currentLine,
                thickness: clamp(value, 1, 8),
              }))
            }
          />
        </div>
      </InspectorSection>

      <InspectorSection title="Placement">
        <PlacementCheckbox
          checked={Boolean(line.repeatOnEveryPage)}
          hint="Shows on all pages, like a page header."
          label="Repeat on every page"
          onChange={(checked) =>
            onUpdate((currentLine) => ({ ...currentLine, repeatOnEveryPage: checked, atEndOfReport: false }))
          }
        />
        <PlacementCheckbox
          checked={Boolean(line.atEndOfReport)}
          hint="Shows once after the last item, like signatures."
          label="Place at end of report"
          onChange={(checked) =>
            onUpdate((currentLine) => ({ ...currentLine, atEndOfReport: checked, repeatOnEveryPage: false }))
          }
        />
      </InspectorSection>

      <InspectorSection defaultOpen={false} hint="or drag on the page" title="Exact Position">
        <div className="grid grid-cols-2 gap-3">
          <FieldNumberControl
            label="Left"
            value={line.x}
            onChange={(value) =>
              onUpdate((currentLine) => ({
                ...currentLine,
                x: clamp(
                  value,
                  0,
                  pageSetup.width -
                    (currentLine.orientation === "horizontal" ? currentLine.length : currentLine.thickness),
                ),
              }))
            }
          />
          <FieldNumberControl
            label="Top"
            value={line.y}
            onChange={(value) =>
              onUpdate((currentLine) => ({
                ...currentLine,
                y: clamp(
                  value,
                  0,
                  pageSetup.height -
                    (currentLine.orientation === "horizontal" ? currentLine.thickness : currentLine.length),
                ),
              }))
            }
          />
        </div>
      </InspectorSection>
    </>
  );
}
