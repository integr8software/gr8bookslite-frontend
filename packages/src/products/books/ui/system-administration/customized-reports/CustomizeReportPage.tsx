"use client";

import { useCustomizeReportDesigner } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCustomizeReportDesigner";
import { CustomizeReportDesignerCanvas } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportDesignerCanvas";
import { CustomizeReportDesignerHeader } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportDesignerHeader";
import { CustomizeReportElementsPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportElementsPanel";
import { CustomizeReportInspectorPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportInspectorPanel";
import { CustomizeReportPageSetupDialog } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportPageSetupDialog";
import { CustomizeReportToolsDialog } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportToolsDialog";
import { CustomizedReportNotFound } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizedReportNotFound";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function CustomizeReportPage() {
  const {
    alignmentGuides,
    canvasScrollRef,
    canvasSelectionRect,
    canRedo,
    canGroupSelection,
    canUndo,
    canUngroupSelection,
    deleteTargetType,
    dvPreviewError,
    dvPreviewIsLoading,
    dvPreviewRecords,
    fields,
    gridSize,
    handleAddLine,
    handleAccentColorChange,
    handleAddStaticText,
    handleAddTableColumn,
    handleApplyPresetTemplate,
    handleAlignDistributeSelected,
    handleCanvasPointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    handleConfirmDeleteSelectedElement,
    handleDuplicateSelectedElement,
    handleElementSelect,
    handleFieldInlineEditStart,
    handleGroupSelectedElements,
    handleLayerSelectedElement,
    handleLinePointerDown,
    handleLogoUpload,
    handleLogoFileDrop,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePreviewPdf,
    handleRedoLayout,
    handleResetLayout,
    handleResizePointerDown,
    handleRemoveTableColumn,
    handleSaveLayout,
    handleTablePointerDown,
    handleToggleFieldVisibility,
    handleToggleLineVisibility,
    handleToggleSelectedLock,
    handleUngroupSelectedElements,
    handleUndoLayout,
    hasMultiSelection,
    isElementsPanelOpen,
    isPageSetupDialogOpen,
    isRendering,
    isToolsDialogOpen,
    lines,
    marginSetup,
    pageSetup,
    reportData,
    selectedElementSet,
    selectedDvPreviewId,
    selectedElementType,
    selectedElements,
    selectedField,
    selectedFieldId,
    selectedLine,
    selectedPresetTemplateId,
    selectedReport,
    selectedReportId,
    setDeleteTargetType,
    setSelectedDvPreviewId,
    setGridSize,
    setIsElementsPanelOpen,
    setIsPageSetupDialogOpen,
    setIsToolsDialogOpen,
    setSelectedPresetTemplateId,
    setSelectedReportId,
    setSnapToGrid,
    setZoom,
    snapToGrid,
    tableSetup,
    templatePreview,
    updateMarginSetup,
    updateFieldInlineText,
    updatePageSetup,
    updateSelectedField,
    updateSelectedLine,
    updateTableColumn,
    updateTableSetup,
    zoom,
  } = useCustomizeReportDesigner();

  if (!selectedReport) {
    return <CustomizedReportNotFound />;
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-6">
      <AppDialog
        confirmLabel="Delete"
        description="This removes the selected report element from the layout."
        iconTone="error"
        isOpen={deleteTargetType !== null}
        onCancel={() => setDeleteTargetType(null)}
        onConfirm={handleConfirmDeleteSelectedElement}
        title="Delete selected element?"
        tone="danger"
      />
      <CustomizeReportDesignerHeader
        canRedo={canRedo}
        canUndo={canUndo}
        accentColor={tableSetup.headerBackgroundColor || "#174d7d"}
        isRendering={isRendering}
        dvPreviewError={dvPreviewError}
        dvPreviewIsLoading={dvPreviewIsLoading}
        dvPreviewRecords={dvPreviewRecords}
        onOpenPageSetup={() => setIsPageSetupDialogOpen(true)}
        onOpenTools={() => setIsToolsDialogOpen(true)}
        onAccentColorChange={handleAccentColorChange}
        onPresetTemplateApply={handleApplyPresetTemplate}
        onPreviewPdf={handlePreviewPdf}
        onRedoLayout={handleRedoLayout}
        onResetLayout={handleResetLayout}
        onSaveLayout={handleSaveLayout}
        onSelectedPresetTemplateIdChange={setSelectedPresetTemplateId}
        onSelectedReportIdChange={setSelectedReportId}
        onSelectedDvPreviewIdChange={setSelectedDvPreviewId}
        onUndoLayout={handleUndoLayout}
        onZoomChange={setZoom}
        selectedPresetTemplateId={selectedPresetTemplateId}
        selectedReport={selectedReport}
        selectedReportId={selectedReportId}
        selectedDvPreviewId={selectedDvPreviewId}
        zoom={zoom}
      />

      <CustomizeReportToolsDialog
        gridSize={gridSize}
        isOpen={isToolsDialogOpen}
        onAddLine={handleAddLine}
        onAddStaticText={handleAddStaticText}
        onClose={() => setIsToolsDialogOpen(false)}
        onGridSizeChange={setGridSize}
        onLogoUpload={handleLogoUpload}
        onSnapToGridChange={setSnapToGrid}
        snapToGrid={snapToGrid}
      />
      <CustomizeReportPageSetupDialog
        isOpen={isPageSetupDialogOpen}
        marginSetup={marginSetup}
        onClose={() => setIsPageSetupDialogOpen(false)}
        onMarginSetupChange={updateMarginSetup}
        onPageSetupChange={updatePageSetup}
        pageSetup={pageSetup}
      />
      <section
        className={`grid gap-4 ${
          isElementsPanelOpen ? "xl:grid-cols-[240px_minmax(0,1fr)_290px]" : "xl:grid-cols-[48px_minmax(0,1fr)_290px]"
        }`}
      >
        <CustomizeReportElementsPanel
          fields={fields}
          isOpen={isElementsPanelOpen}
          lines={lines}
          onElementSelect={handleElementSelect}
          onOpenChange={setIsElementsPanelOpen}
          onToggleFieldVisibility={handleToggleFieldVisibility}
          onToggleLineVisibility={handleToggleLineVisibility}
          selectedElementSet={selectedElementSet}
        />
        <CustomizeReportDesignerCanvas
          alignmentGuides={alignmentGuides}
          canvasScrollRef={canvasScrollRef}
          canvasSelectionRect={canvasSelectionRect}
          fields={fields}
          gridSize={gridSize}
          lines={lines}
          marginSetup={marginSetup}
          onCanvasPointerDown={handleCanvasPointerDown}
          onCanvasPointerMove={handleCanvasPointerMove}
          onCanvasPointerUp={handleCanvasPointerUp}
          onElementSelect={handleElementSelect}
          onFieldInlineEditStart={handleFieldInlineEditStart}
          onFieldInlineTextChange={updateFieldInlineText}
          onFieldPointerDown={handlePointerDown}
          onLogoFileDrop={handleLogoFileDrop}
          onLinePointerDown={handleLinePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onResizePointerDown={handleResizePointerDown}
          onTableColumnChange={updateTableColumn}
          onTablePointerDown={handleTablePointerDown}
          onZoomChange={setZoom}
          pageSetup={pageSetup}
          reportData={reportData}
          isPurchaseRequestReport={selectedReport?.id === "purchasing-purchase-request"}
          selectedElementSet={selectedElementSet}
          selectedElementType={selectedElementType}
          selectedFieldId={selectedFieldId}
          snapToGrid={snapToGrid}
          tableSetup={tableSetup}
          zoom={zoom}
        />
        <CustomizeReportInspectorPanel
          hasMultiSelection={hasMultiSelection}
          canGroupSelection={canGroupSelection}
          canUngroupSelection={canUngroupSelection}
          marginSetup={marginSetup}
          onAddTableColumn={handleAddTableColumn}
          onAlignDistribute={handleAlignDistributeSelected}
          onDeleteField={() => setDeleteTargetType("field")}
          onDeleteLine={() => setDeleteTargetType("line")}
          onDuplicate={handleDuplicateSelectedElement}
          onGroup={handleGroupSelectedElements}
          onLayer={handleLayerSelectedElement}
          onRemoveTableColumn={handleRemoveTableColumn}
          onToggleLock={handleToggleSelectedLock}
          onUngroup={handleUngroupSelectedElements}
          onTableColumnChange={updateTableColumn}
          onTableSetupChange={updateTableSetup}
          onUpdateField={updateSelectedField}
          onUpdateLine={updateSelectedLine}
          pageSetup={pageSetup}
          reportData={reportData}
          selectedElementType={selectedElementType}
          selectedElements={selectedElements}
          selectedField={selectedField}
          selectedLine={selectedLine}
          tableSetup={tableSetup}
          templatePreview={templatePreview}
        />
      </section>
    </main>
  );
}
