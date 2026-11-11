"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";
import {
  AvailableStageColors,
  StageColorStyles,
} from "../../../constants/pipeline/PipelineConstants";
import {
  CrmPipelineStageQueryKeys,
  createPipelineStage,
  deletePipelineStage,
  reorderPipelineStages,
  updatePipelineStage,
} from "../../../services/pipeline/PipelineStageApi";

interface ManageStagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  stages: PipelineStage[];
}

export function ManageStagesModal({ isOpen, onClose, stages }: ManageStagesModalProps) {
  const queryClient = useQueryClient();

  // Create Form State
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [newStageProb, setNewStageProb] = useState<number>(30);
  const [newStageColor, setNewStageColor] = useState("sky");

  // Edit Stage State
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editProb, setEditProb] = useState<number>(50);
  const [editColor, setEditColor] = useState("sky");

  // Mutations
  const createMutation = useMutation({
    mutationFn: createPipelineStage,
    onSuccess: () => {
      toast.success("Stage added successfully.");
      void queryClient.invalidateQueries({ queryKey: CrmPipelineStageQueryKeys.lists() });
      setIsAddingNew(false);
      setNewStageName("");
      setNewStageProb(30);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to create stage");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PipelineStage> }) =>
      updatePipelineStage(id, data),
    onSuccess: () => {
      toast.success("Stage updated.");
      void queryClient.invalidateQueries({ queryKey: CrmPipelineStageQueryKeys.lists() });
      setEditingStageId(null);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to update stage");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deletePipelineStage,
    onSuccess: () => {
      toast.success("Stage removed.");
      void queryClient.invalidateQueries({ queryKey: CrmPipelineStageQueryKeys.lists() });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete stage");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderPipelineStages,
    onSuccess: () => {
      toast.success("Stages reordered.");
      void queryClient.invalidateQueries({ queryKey: CrmPipelineStageQueryKeys.lists() });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to reorder stages");
    },
  });

  if (!isOpen) return null;

  const handleStartEdit = (stage: PipelineStage) => {
    setEditingStageId(stage.id);
    setEditName(stage.name);
    setEditProb(stage.defaultProbability);
    setEditColor(stage.color || "sky");
  };

  const handleSaveEdit = (stageId: string) => {
    if (!editName.trim()) {
      toast.error("Stage name cannot be empty");
      return;
    }
    updateMutation.mutate({
      id: stageId,
      data: {
        name: editName.trim(),
        defaultProbability: Number(editProb),
        color: editColor,
      },
    });
  };

  const handleCreateStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageName.trim()) {
      toast.error("Please enter a stage name");
      return;
    }

    const nextOrder = stages.length > 0 ? Math.max(...stages.map((s) => s.sortOrder)) + 1 : 0;
    createMutation.mutate({
      name: newStageName.trim(),
      defaultProbability: Number(newStageProb),
      color: newStageColor,
      sortOrder: nextOrder,
      isActive: true,
      isWon: false,
      isLost: false,
    });
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stages.length) return;

    const newStages = [...stages];
    const [moved] = newStages.splice(index, 1);
    newStages.splice(targetIndex, 0, moved);

    const stageIds = newStages.map((s) => s.id);
    reorderMutation.mutate(stageIds);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-darknavy/50 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-darknavy/10 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-darknavy">Configure Pipeline Stages</h2>
            <p className="text-xs text-darknavy/60">
              Customize categories, reorder columns, or set default win probabilities.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/5 hover:text-darknavy transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[65vh] overflow-y-auto p-6 space-y-4">
          {/* Stage list */}
          <div className="divide-y divide-darknavy/10 rounded-xl border border-darknavy/10 bg-offwhite/30">
            {stages.map((stage, index) => {
              const isEditing = editingStageId === stage.id;
              const colorStyle = StageColorStyles[stage.color || "sky"] ?? StageColorStyles.sky;

              return (
                <div
                  key={stage.id}
                  className="flex items-center justify-between gap-3 p-3 text-xs"
                >
                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="rounded-lg border border-darknavy/20 px-2.5 py-1 text-xs font-semibold text-darknavy focus:border-skyblue focus:outline-none"
                        placeholder="Stage Name"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editProb}
                          onChange={(e) => setEditProb(Number(e.target.value))}
                          className="w-14 rounded-lg border border-darknavy/20 px-2 py-1 text-xs text-darknavy focus:border-skyblue focus:outline-none"
                        />
                        <span className="text-darknavy/50">%</span>
                      </div>
                      <select
                        value={editColor}
                        onChange={(e) => setEditColor(e.target.value)}
                        className="rounded-lg border border-darknavy/20 px-2 py-1 text-xs text-darknavy focus:border-skyblue focus:outline-none"
                      >
                        {AvailableStageColors.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(stage.id)}
                        disabled={updateMutation.isPending}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700 transition"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStageId(null)}
                        className="rounded-lg border border-darknavy/20 px-2 py-1 text-darknavy/60 hover:bg-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        {/* Sort Order Reorder Buttons */}
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMove(index, "up")}
                            className="rounded p-0.5 text-darknavy/40 hover:bg-darknavy/10 hover:text-darknavy disabled:opacity-20"
                            title="Move up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === stages.length - 1}
                            onClick={() => handleMove(index, "down")}
                            className="rounded p-0.5 text-darknavy/40 hover:bg-darknavy/10 hover:text-darknavy disabled:opacity-20"
                            title="Move down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Color badge & Name */}
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${colorStyle.badge}`}
                        >
                          {stage.name}
                        </span>

                        <span className="text-[11px] text-darknavy/50">
                          {stage.defaultProbability}% default probability
                        </span>

                        {stage.isWon && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            Won Stage
                          </span>
                        )}
                        {stage.isLost && (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                            Lost Stage
                          </span>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(stage)}
                          className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/10 hover:text-darknavy transition"
                          title="Edit stage"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {!stage.isWon && !stage.isLost && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Delete stage "${stage.name}"?`)) {
                                deleteMutation.mutate(stage.id);
                              }
                            }}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition"
                            title="Delete stage"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* New Stage section */}
          {isAddingNew ? (
            <form
              onSubmit={handleCreateStage}
              className="rounded-xl border border-skyblue/30 bg-sky-50/30 p-4 space-y-3"
            >
              <h4 className="text-xs font-bold text-darknavy">Add New Stage</h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-medium text-darknavy/70 mb-1">
                    Stage Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStageName}
                    onChange={(e) => setNewStageName(e.target.value)}
                    placeholder="e.g. Contract Review"
                    className="w-full rounded-lg border border-darknavy/20 bg-white px-3 py-1.5 text-xs text-darknavy focus:border-skyblue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-darknavy/70 mb-1">
                    Default Probability (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newStageProb}
                    onChange={(e) => setNewStageProb(Number(e.target.value))}
                    className="w-full rounded-lg border border-darknavy/20 bg-white px-3 py-1.5 text-xs text-darknavy focus:border-skyblue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-darknavy/70 mb-1">
                    Color Theme
                  </label>
                  <select
                    value={newStageColor}
                    onChange={(e) => setNewStageColor(e.target.value)}
                    className="w-full rounded-lg border border-darknavy/20 bg-white px-3 py-1.5 text-xs text-darknavy focus:border-skyblue focus:outline-none"
                  >
                    {AvailableStageColors.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="rounded-lg border border-darknavy/20 px-3 py-1.5 text-xs font-medium text-darknavy/70 hover:bg-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-skyblue px-3 py-1.5 text-xs font-semibold text-white hover:bg-skyblue/90 transition disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Stage
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingNew(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-darknavy/20 px-4 py-2.5 text-xs font-semibold text-darknavy hover:border-skyblue hover:text-skyblue transition w-full justify-center"
            >
              <Plus className="h-4 w-4" />
              Add Custom Stage
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-darknavy/10 px-6 py-3.5 bg-offwhite/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-darknavy px-4 py-2 text-xs font-semibold text-white hover:bg-darknavy/90 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
