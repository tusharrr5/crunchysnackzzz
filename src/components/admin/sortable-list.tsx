"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";

export interface DragHandleProps {
  attributes: ReturnType<typeof useSortable>["attributes"];
  listeners: ReturnType<typeof useSortable>["listeners"];
  moveUp: () => void;
  moveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function SortableRow({ id, children }: { id: string; children: (handle: Omit<DragHandleProps, "moveUp" | "moveDown" | "isFirst" | "isLast">) => ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-10 opacity-90 shadow-xl" : ""}
    >
      {children({ attributes, listeners })}
    </li>
  );
}

/**
 * Drag-to-reorder list (mouse, touch and keyboard via dnd-kit) with up/down
 * fallbacks so reordering also works comfortably on a phone.
 */
export function SortableList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  className = "grid gap-2",
}: {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, handle: DragHandleProps, index: number) => ReactNode;
  className?: string;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = items.findIndex((i) => i.id === active.id);
    const to = items.findIndex((i) => i.id === over.id);
    onReorder(arrayMove(items, from, to));
  };

  const move = (index: number, delta: number) => {
    const to = index + delta;
    if (to < 0 || to >= items.length) return;
    onReorder(arrayMove(items, index, to));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ul className={className}>
          {items.map((item, index) => (
            <SortableRow key={item.id} id={item.id}>
              {(handle) =>
                renderItem(
                  item,
                  {
                    ...handle,
                    moveUp: () => move(index, -1),
                    moveDown: () => move(index, 1),
                    isFirst: index === 0,
                    isLast: index === items.length - 1,
                  },
                  index,
                )
              }
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

export function DragHandle({ handle, label }: { handle: DragHandleProps; label: string }) {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button
        type="button"
        className="inline-flex size-11 cursor-grab touch-none items-center justify-center rounded-lg text-muted hover:bg-ink/5 active:cursor-grabbing"
        aria-label={`Drag to reorder ${label}`}
        {...handle.attributes}
        {...handle.listeners}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <circle cx="9" cy="6" r="1.6" />
          <circle cx="15" cy="6" r="1.6" />
          <circle cx="9" cy="12" r="1.6" />
          <circle cx="15" cy="12" r="1.6" />
          <circle cx="9" cy="18" r="1.6" />
          <circle cx="15" cy="18" r="1.6" />
        </svg>
      </button>
      <div className="flex flex-col">
        <button
          type="button"
          onClick={handle.moveUp}
          disabled={handle.isFirst}
          className="inline-flex h-[22px] w-8 items-center justify-center rounded text-xs text-muted hover:bg-ink/5 disabled:opacity-30"
          aria-label={`Move ${label} up`}
        >
          ▲
        </button>
        <button
          type="button"
          onClick={handle.moveDown}
          disabled={handle.isLast}
          className="inline-flex h-[22px] w-8 items-center justify-center rounded text-xs text-muted hover:bg-ink/5 disabled:opacity-30"
          aria-label={`Move ${label} down`}
        >
          ▼
        </button>
      </div>
    </div>
  );
}
