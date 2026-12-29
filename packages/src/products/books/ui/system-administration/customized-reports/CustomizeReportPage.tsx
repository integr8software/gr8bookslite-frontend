"use client";

import { useCustomizeReportDesigner } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCustomizeReportDesigner";
import { useCustomizeReportTip } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCustomizeReportTip";
import { CustomizeReportCanvasToolbar } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportCanvasToolbar";
import { CustomizeReportTipBar } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportTipBar";
import { CustomizeReportDesignerCanvas } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportDesignerCanvas";
import { CustomizeReportDesignerHeader } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportDesignerHeader";
import { CustomizeReportElementsPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportElementsPanel";
import { CustomizeReportInspectorPanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportInspectorPanel";
import { CustomizeReportPageSetupDialog } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportPageSetupDialog";
import { CustomizeReportToolsDialog } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportToolsDialog";
import { CustomizedReportNotFound } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizedReportNotFound";
import { getCustomizeReportPresetTemplates } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function CustomizeReportPage() {
  const {
    alignmentGuides,
    canvasScrollRef,
    canvasSelectionRect,
    cancelPendingConfirmAction,
    confirmPendingConfirmAction,
    canRedo,
    canGroupSelection,
    canUndo,
    canUngroupSelection,
    deleteTargetType,
    fields,
    gridSize,
    groupAutoLayout,
    handleApplyGroupAutoLayout,
    handleFillSelectedItemWidth,
    handleRenameElement,
    handleEnterGroup,
    handleMoveToGroup,
    handleRenameGroup,
    handleResizeSelection,
    selectionBounds,
    handleSetSelectedVisibility,
    handleConfirmDeleteSelection,
    handleUngroupGroup,
    isDeleteSelectionPending,
    setIsDeleteSelectionPending,
    handleAddLine,
    handleAddShape,
    handleAccentColorChange,
    handleAddStaticText,
    handleAddTableColumn,
    handleCanvasPointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    handleConfirmDeleteSelectedElement,
    handleDuplicateSelectedElement,
    handleElementSelect,
    handleFieldInlineEditStart,
    handleFitZoom,
    handleListElementSelect,
    handleListGroupSelect,
    handleSelectTable,
    handleToggleSelectedVisibility,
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
    hasUnsavedChanges,
    isElementsPanelOpen,
    isPageSetupDialogOpen,
    isRendering,
    isToolsDialogOpen,
    lines,
    marginSetup,
    pageSetup,
    pendingConfirmAction,
    reportData,
    requestApplyPresetTemplate,
    requestResetLayout,
    requestSelectedReportChange,
    selectedElementSet,
    selectedElementType,
    selectedElements,
    selectedField,
    selectedFieldId,
    selectedLine,
    selectedPresetTemplateId,
    selectedReport,
    selectedReportId,
    setDeleteTargetType,
    setGridSize,
    setIsElementsPanelOpen,
    setIsPageSetupDialogOpen,
    setIsToolsDialogOpen,
    setSelectedPresetTemplateId,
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
  const { dismissTip, isTipVisible } = useCustomizeReportTip();

  if (!selectedReport) {
    return <CustomizedReportNotFound />;
  }

  const accentColor = tableSetup.headerBackgroundColor || "#174d7d";
  const pendingTemplateName =
    getCustomizeReportPresetTemplates(selectedReportId).find((template) => template.id === selectedPresetTemplateId)?.name ||
    "the selected template";
  const pendingConfirmDialog =
    pendingConfirmAction?.kind === "reset"
      ? {
          confirmLabel: "Reset layout",
          description: `This replaces the saved ${selectedReport.label} layout with the original design. Your current changes will be lost.`,
          title: "Reset to the original layout?",
          tone: "danger" as const,
        }
      : pendingConfirmAction?.kind === "template"
        ? {
            confirmLabel: "Use template",
            description: `This replaces the current layout with ${pendingTemplateName}. You can undo with Ctrl+Z. Nothing is saved until you click Save Layout.`,
            title: "Use this template?",
            tone: "warning" as const,
          }
        : {
            confirmLabel: "Discard and switch",
            description: "You have unsaved changes on this report. Switching to another report discards them.",
            title: "Discard unsaved changes?",
            tone: "warning" as const,
          };

  return (
    <main
      className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-6"
      onContextMenu={(event) => {
        // No browser right-click menu in the designer; text boxes keep it for copy and paste.
        const target = event.target as HTMLElement;

        if (!target.closest("input, textarea, select, [contenteditable='true']")) {
          event.preventDefault();
        }
      }}
    >
      <AppDialog
        confirmLabel="Delete"
        description="This removes the selected item from the report layout. You can undo with Ctrl+Z."
        iconTone="error"
        isOpen={deleteTargetType !== null}
        onCancel={() => setDeleteTargetType(null)}
        onConfirm={handleConfirmDeleteSelectedElement}
        title="Delete selected item?"
        tone="danger"
      />
      <AppDialog
        confirmLabel="Delete all"
        description="This removes every selected item from the report layout. Locked items are kept. You can undo with Ctrl+Z."
        iconTone="error"
        isOpen={isDeleteSelectionPending}
        onCancel={() => setIsDeleteSelectionPending(false)}
        onConfirm={handleConfirmDeleteSelection}
        title="Delete selected items?"
        tone="danger"
      />
      <AppDialog
        confirmLabel={pendingConfirmDialog.confirmLabel}
        description={pendingConfirmDialog.description}
        iconTone="warning"
        isOpen={pendingConfirmAction !== null}
        onCancel={cancelPendingConfirmAction}
        onConfirm={confirmPendingConfirmAction}
        title={pendingConfirmDialog.title}
        tone={pendingConfirmDialog.tone}
      />
      <CustomizeReportDesignerHeader
        hasUnsavedChanges={hasUnsavedChanges}
        isRendering={isRendering}
        onPreviewPdf={handlePreviewPdf}
        onSaveLayout={handleSaveLayout}
        onSelectedReportIdChange={requestSelectedReportChange}
        selectedReport={selectedReport}
        selectedReportId={selectedReportId}
      />

      <CustomizeReportToolsDialog
        gridSize={gridSize}
        isOpen={isToolsDialogOpen}
        onClose={() => setIsToolsDialogOpen(false)}
        onGridSizeChange={setGridSize}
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
        className={`grid gap-4 xl:h-[calc(100vh-10rem)] xl:min-h-[32rem] ${
          isElementsPanelOpen ? "xl:grid-cols-[240px_minmax(0,1fr)_290px]" : "xl:grid-cols-[48px_minmax(0,1fr)_290px]"
        }`}
      >
        <CustomizeReportElementsPanel
          actions={{
            onDeleteItem: setDeleteTargetType,
            onDeleteSelection: () => setIsDeleteSelectionPending(true),
            onDuplicate: handleDuplicateSelectedElement,
            onGroup: handleGroupSelectedElements,
            onLayer: handleLayerSelectedElement,
            onRenameGroup: handleRenameGroup,
            onSetSelectionVisibility: handleSetSelectedVisibility,
            onToggleLock: handleToggleSelectedLock,
            onUngroupGroup: handleUngroupGroup,
          }}
          fields={fields}
          isOpen={isElementsPanelOpen}
          isTableSelected={selectedElementType === "table"}
          lines={lines}
          onElementSelect={handleListElementSelect}
          onGroupSelect={handleListGroupSelect}
            onMoveToGroup={handleMoveToGroup}
          onRename={handleRenameElement}
          onOpenChange={setIsElementsPanelOpen}
          onTableSelect={handleSelectTable}
          onToggleFieldVisibility={handleToggleFieldVisibility}
          onToggleLineVisibility={handleToggleLineVisibility}
          selectedElementSet={selectedElementSet}
          tableY={tableSetup.y}
        />
        <div className="min-w-0 xl:flex xl:h-full xl:min-h-0 xl:flex-col">
          {isTipVisible ? <CustomizeReportTipBar onDismiss={dismissTip} /> : null}
          <CustomizeReportCanvasToolbar
            accentColor={accentColor}
            canRedo={canRedo}
            canUndo={canUndo}
            onRedo={handleRedoLayout}
            onReset={requestResetLayout}
            onUndo={handleUndoLayout}
            onAccentColorChange={handleAccentColorChange}
            onAddLine={handleAddLine}
            onAddShape={handleAddShape}
            onAddText={handleAddStaticText}
            onApplyTemplate={(templateId) => {
              setSelectedPresetTemplateId(templateId);
              requestApplyPresetTemplate();
            }}
            onFitZoom={handleFitZoom}
            onLogoUpload={handleLogoUpload}
            onOpenGridSettings={() => setIsToolsDialogOpen(true)}
            onOpenPageSetup={() => setIsPageSetupDialogOpen(true)}
            onSnapToGridChange={setSnapToGrid}
            onZoomChange={setZoom}
            selectedReportId={selectedReportId}
            snapToGrid={snapToGrid}
            zoom={zoom}
          />
          <CustomizeReportDesignerCanvas
            actions={{
              onDeleteItem: setDeleteTargetType,
              onDeleteSelection: () => setIsDeleteSelectionPending(true),
              onDuplicate: handleDuplicateSelectedElement,
              onGroup: handleGroupSelectedElements,
              onLayer: handleLayerSelectedElement,
              onSetSelectionVisibility: handleSetSelectedVisibility,
              onToggleLock: handleToggleSelectedLock,
              onUngroupSelection: handleUngroupSelectedElements,
            }}
            onEnterGroup={handleEnterGroup}
            onResizeSelection={handleResizeSelection}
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
        </div>
        <CustomizeReportInspectorPanel
          hasMultiSelection={hasMultiSelection}
          canGroupSelection={canGroupSelection}
          canUngroupSelection={canUngroupSelection}
          groupAutoLayout={groupAutoLayout}
          onResizeSelection={handleResizeSelection}
          selectionBounds={selectionBounds}
          marginSetup={marginSetup}
          onAddTableColumn={handleAddTableColumn}
          onApplyGroupAutoLayout={handleApplyGroupAutoLayout}
          onDeleteField={() => setDeleteTargetType("field")}
          onDeleteLine={() => setDeleteTargetType("line")}
          onDuplicate={handleDuplicateSelectedElement}
          onFillSelectedItemWidth={handleFillSelectedItemWidth}
          onGroup={handleGroupSelectedElements}
          onLayer={handleLayerSelectedElement}
          onOpenPageSetup={() => setIsPageSetupDialogOpen(true)}
          onRemoveTableColumn={handleRemoveTableColumn}
          onReplaceImage={handleLogoFileDrop}
          onToggleLock={handleToggleSelectedLock}
          onToggleVisible={handleToggleSelectedVisibility}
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
