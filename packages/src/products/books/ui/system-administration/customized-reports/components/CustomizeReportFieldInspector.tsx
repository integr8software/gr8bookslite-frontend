import {
  AlignButton,
  FieldNumberControl,
  TextControl,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportFormControls";
import { CustomizeReportElementActionPanel as ElementActionPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportElementActionPanel";
import {
  DefaultFieldColor,
  DefaultFontFamily,
  FontFamilyOptions,
  InspectorNumberInputClassName,
  MinFieldHeight,
  ToolbarButtonClassName,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type {
  CustomizeReportField,
  CustomizeReportPageSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  clamp,
  getFieldPreviewValue,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const ImageFieldType = "image";

export function CustomizeReportFieldInspector({
  field,
  onDelete,
  onDuplicate,
  onLayer,
  onToggleLock,
  onUpdate,
  pageSetup,
  reportData,
}: {
  field: CustomizeReportField;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (action: "backward" | "forward" | "back" | "front") => void;
  onToggleLock: () => void;
  onUpdate: (updater: (field: CustomizeReportField) => CustomizeReportField) => void;
  pageSetup: CustomizeReportPageSetup;
  reportData: Record<string, unknown>;
}) {
  const isScannableCodeField = field.id === "pr-barcode" || field.binding === "referenceCodeImage";
  const isVisualOnlyField = field.type === ImageFieldType || isScannableCodeField;
  const editableTextValue = field.value ?? getFieldPreviewValue(field, reportData);

  return (
    <>
      <ElementActionPanel
        isLocked={Boolean(field.locked)}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        onLayer={onLayer}
        onToggleLock={onToggleLock}
      />

      <div className="grid grid-cols-2 gap-3">
        <FieldNumberControl
          label="X"
          value={field.x}
          onChange={(value) =>
            onUpdate((currentField) => ({
              ...currentField,
              x: clamp(value, 0, pageSetup.width - currentField.width),
            }))
          }
        />
        <FieldNumberControl
          label="Y"
          value={field.y}
          onChange={(value) =>
            onUpdate((currentField) => ({
              ...currentField,
              y: clamp(value, 0, pageSetup.height - currentField.height),
            }))
          }
        />
        <FieldNumberControl
          label="Width"
          value={field.width}
          onChange={(value) =>
            onUpdate((currentField) => ({
              ...currentField,
              width: clamp(value, 40, pageSetup.width - currentField.x),
            }))
          }
        />
        <FieldNumberControl
          label="Height"
          value={field.height}
          onChange={(value) =>
            onUpdate((currentField) => ({
              ...currentField,
              height: clamp(value, MinFieldHeight, pageSetup.height - currentField.y),
            }))
          }
        />
        {!isVisualOnlyField ? (
          <FieldNumberControl
            label="Font"
            value={field.fontSize}
            onChange={(value) =>
              onUpdate((currentField) => ({
                ...currentField,
                fontSize: clamp(value, 8, 36),
              }))
            }
          />
        ) : null}
      </div>

      {isScannableCodeField ? (
        <label className="mt-4 block space-y-1">
          <span className="text-xs font-semibold uppercase text-slate-500">Reference Code Format</span>
          <select
            className={InspectorNumberInputClassName}
            onChange={(event) =>
              onUpdate((currentField) => ({
                ...currentField,
                codeFormat: event.target.value === "qrcode" ? "qrcode" : "barcode",
              }))
            }
            value={field.codeFormat || "barcode"}
          >
            <option value="barcode">Barcode (Code 128)</option>
            <option value="qrcode">QR Code</option>
          </select>
          <span className="block text-[11px] text-slate-500">Encodes the current document number as a scannable code.</span>
        </label>
      ) : null}

      {!isVisualOnlyField ? (
        <div className="mt-4 space-y-3">
          <TextControl
            label="Label"
            onChange={(value) =>
              onUpdate((currentField) => ({
                ...currentField,
                label: value || currentField.label,
              }))
            }
            value={field.label}
          />
          <TextControl
            multiline
            label="Text"
            onChange={(value) =>
              onUpdate((currentField) => ({
                ...currentField,
                value,
              }))
            }
            value={editableTextValue}
          />
        </div>
      ) : null}

      {!isVisualOnlyField ? (
        <div className="mt-4 space-y-3">
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Font Family</span>
            <select
              className={InspectorNumberInputClassName}
              onChange={(event) =>
                onUpdate((currentField) => ({
                  ...currentField,
                  fontFamily: event.target.value,
                }))
              }
              value={field.fontFamily || DefaultFontFamily}
            >
              {FontFamilyOptions.map((fontFamily) => (
                <option key={fontFamily} value={fontFamily}>
                  {fontFamily.split(",")[0]}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Text Color</span>
            <input
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              onChange={(event) =>
                onUpdate((currentField) => ({
                  ...currentField,
                  color: event.target.value,
                }))
              }
              type="color"
              value={field.color || DefaultFieldColor}
            />
          </label>
        </div>
      ) : null}

      {!isVisualOnlyField ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Alignment</p>
          <div className="grid grid-cols-3 overflow-hidden rounded-md border border-slate-200">
            <AlignButton
              align="left"
              currentAlign={field.align}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  align: "left",
                }))
              }
            />
            <AlignButton
              align="center"
              currentAlign={field.align}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  align: "center",
                }))
              }
            />
            <AlignButton
              align="right"
              currentAlign={field.align}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  align: "right",
                }))
              }
            />
          </div>
        </div>
      ) : null}

      {!isVisualOnlyField ? (
        <label className="mt-4 block space-y-1">
          <span className="text-xs font-semibold uppercase text-slate-500">Vertical Alignment</span>
          <select
            className={InspectorNumberInputClassName}
            value={field.verticalAlign || (field.atEndOfReport ? "middle" : "top")}
            onChange={(event) => {
              const verticalAlign = event.target.value as NonNullable<CustomizeReportField["verticalAlign"]>;
              onUpdate((currentField) => ({ ...currentField, verticalAlign }));
            }}
          >
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
        </label>
      ) : null}

      <label className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-700">
        <input
          checked={Boolean(field.repeatOnEveryPage)}
          onChange={(event) =>
            onUpdate((currentField) => ({ ...currentField, repeatOnEveryPage: event.target.checked, atEndOfReport: false }))
          }
          type="checkbox"
        />
        Repeat on every page
      </label>
      <label className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-700">
        <input
          checked={Boolean(field.atEndOfReport)}
          onChange={(event) =>
            onUpdate((currentField) => ({ ...currentField, atEndOfReport: event.target.checked, repeatOnEveryPage: false }))
          }
          type="checkbox"
        />
        Place at end of report
      </label>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {!isVisualOnlyField ? (
          <>
            <button
              className={`${ToolbarButtonClassName} justify-center ${field.bold ? "border-orange-300 text-orange-600" : ""}`}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  bold: !currentField.bold,
                }))
              }
            >
              Bold
            </button>
            <button
              className={`${ToolbarButtonClassName} justify-center ${field.italic ? "border-orange-300 text-orange-600" : ""}`}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  italic: !currentField.italic,
                }))
              }
            >
              Italic
            </button>
            <button
              className={`${ToolbarButtonClassName} justify-center ${field.underline ? "border-orange-300 text-orange-600" : ""}`}
              onClick={() =>
                onUpdate((currentField) => ({
                  ...currentField,
                  underline: !currentField.underline,
                }))
              }
            >
              Underline
            </button>
          </>
        ) : null}
        <button
          className={`${ToolbarButtonClassName} justify-center`}
          onClick={() =>
            onUpdate((currentField) => ({
              ...currentField,
              visible: !currentField.visible,
            }))
          }
        >
          {field.visible ? "Hide" : "Show"}
        </button>
      </div>
    </>
  );
}
