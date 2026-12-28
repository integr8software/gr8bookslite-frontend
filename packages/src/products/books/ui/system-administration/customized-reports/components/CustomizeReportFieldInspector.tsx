import { Bold, ImagePlus, Italic, MoveHorizontal, Underline } from "lucide-react";
import { useId } from "react";
import {
  AlignButton,
  FieldNumberControl,
  InspectorSection,
  PlacementCheckbox,
  TextControl,
  TextStyleToggle,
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
import {
  CustomizeReportShapeDefinitions,
  DefaultShapeFillColor,
  DefaultShapeStrokeColor,
  DefaultShapeStrokeWidth,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportShapeData";
import type {
  CustomizeReportField,
  CustomizeReportPageSetup,
  CustomizeReportShapeKind,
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
  onFillWidth,
  onLayer,
  onReplaceImage,
  onToggleLock,
  onToggleVisible,
  onUpdate,
  pageSetup,
  reportData,
}: {
  field: CustomizeReportField;
  onDelete: () => void;
  onDuplicate: () => void;
  onFillWidth: () => void;
  onLayer: (action: "backward" | "forward" | "back" | "front") => void;
  onReplaceImage: (file: File, fieldId: string) => void;
  onToggleLock: () => void;
  onToggleVisible: () => void;
  onUpdate: (updater: (field: CustomizeReportField) => CustomizeReportField) => void;
  pageSetup: CustomizeReportPageSetup;
  reportData: Record<string, unknown>;
}) {
  const imageInputId = useId();
  const isImageField = field.type === ImageFieldType;
  const isScannableCodeField = field.id === "pr-barcode" || field.binding === "referenceCodeImage";
  const isShapeField = field.type === "shape";
  const isVisualOnlyField = isImageField || isScannableCodeField || isShapeField;
  const editableTextValue = field.value ?? getFieldPreviewValue(field, reportData);

  return (
    <>
      <ElementActionPanel
        isLocked={Boolean(field.locked)}
        isVisible={field.visible}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        onLayer={onLayer}
        onToggleLock={onToggleLock}
        onToggleVisible={onToggleVisible}
      />

      {isImageField && !isScannableCodeField ? (
        <InspectorSection title="Image">
          <label className={`${ToolbarButtonClassName} w-full cursor-pointer`} htmlFor={imageInputId}>
            <ImagePlus className="h-4 w-4" />
            Replace image
          </label>
          <input
            accept="image/*"
            className="hidden"
            id={imageInputId}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onReplaceImage(file, field.id);
              }
              event.target.value = "";
            }}
            type="file"
          />
          <p className="text-[11px] text-slate-500">You can also drag an image file onto the logo on the page.</p>
        </InspectorSection>
      ) : null}

      {isShapeField ? (
        <InspectorSection title="Shape">
          <label className="block space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Shape</span>
            <select
              className={InspectorNumberInputClassName}
              onChange={(event) =>
                onUpdate((currentField) => ({ ...currentField, shapeKind: event.target.value as CustomizeReportShapeKind }))
              }
              value={field.shapeKind || "rectangle"}
            >
              {CustomizeReportShapeDefinitions.map((definition) => (
                <option key={definition.kind} value={definition.kind}>
                  {definition.label}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase text-slate-500" htmlFor={`${imageInputId}-fill`}>
                Fill
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  className="block h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white px-1 disabled:opacity-40"
                  disabled={field.shapeFill === "none"}
                  id={`${imageInputId}-fill`}
                  onChange={(event) => onUpdate((currentField) => ({ ...currentField, shapeFill: event.target.value }))}
                  type="color"
                  value={field.shapeFill && field.shapeFill !== "none" ? field.shapeFill : DefaultShapeFillColor}
                />
                <label className="flex items-center gap-1 text-[11px] text-slate-600">
                  <input
                    checked={field.shapeFill === "none"}
                    onChange={(event) =>
                      onUpdate((currentField) => ({ ...currentField, shapeFill: event.target.checked ? "none" : DefaultShapeFillColor }))
                    }
                    type="checkbox"
                  />
                  None
                </label>
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase text-slate-500" htmlFor={`${imageInputId}-stroke`}>
                Outline
              </label>
              <input
                className="block h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white px-1"
                id={`${imageInputId}-stroke`}
                onChange={(event) => onUpdate((currentField) => ({ ...currentField, shapeStroke: event.target.value }))}
                type="color"
                value={field.shapeStroke && field.shapeStroke !== "none" ? field.shapeStroke : DefaultShapeStrokeColor}
              />
            </div>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Outline thickness</span>
            <input
              className={InspectorNumberInputClassName}
              max={12}
              min={0}
              onChange={(event) =>
                onUpdate((currentField) => ({ ...currentField, shapeStrokeWidth: clamp(Number(event.target.value) || 0, 0, 12) }))
              }
              step={0.5}
              type="number"
              value={field.shapeStrokeWidth ?? DefaultShapeStrokeWidth}
            />
            <span className="block text-[11px] text-slate-500">Set to 0 for no outline.</span>
          </label>
        </InspectorSection>
      ) : null}

      {isScannableCodeField ? (
        <InspectorSection title="Code">
          <label className="block space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Code Type</span>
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
            <span className="block text-[11px] text-slate-500">Turns the document number into a code you can scan.</span>
          </label>
        </InspectorSection>
      ) : null}

      {!isVisualOnlyField ? (
        <InspectorSection title="Text">
          <TextControl
            label="Name in list"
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
            label="Text shown on report"
            onChange={(value) =>
              onUpdate((currentField) => ({
                ...currentField,
                value,
              }))
            }
            value={editableTextValue}
          />
        </InspectorSection>
      ) : null}

      {!isVisualOnlyField ? (
        <InspectorSection title="Style">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-semibold uppercase text-slate-500">Font</span>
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
            <FieldNumberControl
              label="Font Size"
              value={field.fontSize}
              onChange={(value) =>
                onUpdate((currentField) => ({
                  ...currentField,
                  fontSize: clamp(value, 8, 36),
                }))
              }
            />
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-slate-500">Alignment</p>
              <div className="grid grid-cols-3 overflow-hidden rounded-md border border-slate-200">
                {(["left", "center", "right"] as const).map((align) => (
                  <AlignButton
                    align={align}
                    currentAlign={field.align}
                    key={align}
                    onClick={() => onUpdate((currentField) => ({ ...currentField, align }))}
                  />
                ))}
              </div>
            </div>
            <label className="space-y-1">
              <span className="text-xs font-semibold uppercase text-slate-500">Color</span>
              <input
                className="block h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white px-1"
                onChange={(event) =>
                  onUpdate((currentField) => ({
                    ...currentField,
                    color: event.target.value,
                  }))
                }
                title="Text color"
                type="color"
                value={field.color || DefaultFieldColor}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-slate-500">Emphasis</p>
              <div className="grid grid-cols-3 overflow-hidden rounded-md border border-slate-200">
                <TextStyleToggle
                  isActive={field.bold}
                  label="Bold"
                  onClick={() => onUpdate((currentField) => ({ ...currentField, bold: !currentField.bold }))}
                >
                  <Bold className="h-4 w-4" />
                </TextStyleToggle>
                <TextStyleToggle
                  isActive={Boolean(field.italic)}
                  label="Italic"
                  onClick={() => onUpdate((currentField) => ({ ...currentField, italic: !currentField.italic }))}
                >
                  <Italic className="h-4 w-4" />
                </TextStyleToggle>
                <TextStyleToggle
                  isActive={Boolean(field.underline)}
                  label="Underline"
                  onClick={() => onUpdate((currentField) => ({ ...currentField, underline: !currentField.underline }))}
                >
                  <Underline className="h-4 w-4" />
                </TextStyleToggle>
              </div>
            </div>
            <label className="space-y-1">
              <span className="text-xs font-semibold uppercase text-slate-500">Vertical</span>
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
          </div>
        </InspectorSection>
      ) : null}

      <InspectorSection title="Placement">
        <PlacementCheckbox
          checked={Boolean(field.repeatOnEveryPage)}
          hint="Shows on all pages, like a page header."
          label="Repeat on every page"
          onChange={(checked) =>
            onUpdate((currentField) => ({ ...currentField, repeatOnEveryPage: checked, atEndOfReport: false }))
          }
        />
        <PlacementCheckbox
          checked={Boolean(field.atEndOfReport)}
          hint="Shows once after the last item, like signatures."
          label="Place at end of report"
          onChange={(checked) =>
            onUpdate((currentField) => ({ ...currentField, atEndOfReport: checked, repeatOnEveryPage: false }))
          }
        />
      </InspectorSection>

      <InspectorSection title="Size">
        <button
          className={`${ToolbarButtonClassName} w-full`}
          disabled={Boolean(field.locked)}
          onClick={onFillWidth}
          title="Only this item changes; other items stay where they are."
          type="button"
        >
          <MoveHorizontal className="h-4 w-4" />
          Fill width
        </button>
        <p className="mt-1.5 text-[11px] text-slate-500">Stretches only this item to the right, up to the next item or the page margin.</p>
      </InspectorSection>

      <InspectorSection defaultOpen={false} hint="or drag on the page" title="Exact Position & Size">
        <div className="grid grid-cols-2 gap-3">
          <FieldNumberControl
            label="Left"
            value={field.x}
            onChange={(value) =>
              onUpdate((currentField) => ({
                ...currentField,
                x: clamp(value, 0, pageSetup.width - currentField.width),
              }))
            }
          />
          <FieldNumberControl
            label="Top"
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
        </div>
      </InspectorSection>
    </>
  );
}
