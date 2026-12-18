"use client";

import { useState } from "react";

export function useModuleImportPreviewColumns<TId extends string>(
  definitions: readonly { id: TId; label: string }[],
  requiredIds: readonly TId[] = [],
  defaultVisibleIds?: readonly TId[],
) {
  const availableIds = definitions.map((column) => column.id);
  const initialVisibleIds = defaultVisibleIds ?? availableIds;
  const [order, setOrder] = useState<TId[]>(() => [...availableIds]);
  const [visibleIds, setVisibleIds] = useState<TId[]>(() => [...initialVisibleIds]);

  const columns = order
    .filter((id) => availableIds.includes(id) && visibleIds.includes(id))
    .map((id) => definitions.find((column) => column.id === id)!);
  const options = order
    .filter((id) => availableIds.includes(id))
    .map((id) => ({
      id,
      label: definitions.find((column) => column.id === id)!.label,
      isHideable: !requiredIds.includes(id),
      isVisible: visibleIds.includes(id),
    }));

  function toggle(id: string, isVisible: boolean) {
    if (!availableIds.some((available) => available === id) || (requiredIds.some((required) => required === id) && !isVisible)) return;
    setVisibleIds((current) =>
      isVisible
        ? order.filter((columnId) => columnId === id || current.includes(columnId))
        : current.filter((columnId) => columnId !== id),
    );
  }

  function move(fromId: string, toId: string) {
    if (fromId === toId) return;
    setOrder((current) => {
      const source = current.find((id) => id === fromId);
      const target = current.find((id) => id === toId);
      if (!source || !target) return current;
      const next = current.filter((id) => id !== source);
      next.splice(next.indexOf(target), 0, source);
      return next;
    });
  }

  function reset() {
    setOrder([...availableIds]);
    setVisibleIds([...initialVisibleIds]);
  }

  return { columns, options, toggle, move, reset };
}
