'use client';

import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { WidgetWrapper } from './WidgetWrapper';
import { useDashboardStore } from '@/store/useDashboardStore';
import { LayoutGrid } from 'lucide-react';

export function DashboardGrid() {
  const { widgets, removeWidget, reorderWidgets } = useDashboardStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = widgets.findIndex((w) => w.id === active.id);
      const newIndex = widgets.findIndex((w) => w.id === over.id);

      const newWidgets = arrayMove(widgets, oldIndex, newIndex).map(
        (widget, index) => ({
          ...widget,
          position: index,
        })
      );

      reorderWidgets(newWidgets);
    }
  };

  if (widgets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6 mb-6">
          <LayoutGrid className="w-12 h-12 text-gray-400 dark:text-gray-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          No Widgets Added Yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-center max-w-md">
          Start building your dashboard by adding widgets. Click the "Add Widget" button to get started.
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={widgets.map((w) => w.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {widgets.map((widget) => (
            <WidgetWrapper
              key={widget.id}
              widget={widget}
              onRemove={removeWidget}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}