'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { WidgetConfig } from '@/types';
import { GenericWidget } from '@/components/widgets/GenericWidget';

interface WidgetWrapperProps {
  widget: WidgetConfig;
  onRemove: (id: string) => void;
}

export function WidgetWrapper({ widget, onRemove }: WidgetWrapperProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      {/* Widget Controls */}
      <div className="absolute -top-3 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          {...attributes}
          {...listeners}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to remove this widget?')) {
              onRemove(widget.id);
            }
          }}
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          title="Remove widget"
        >
          <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
        </button>
      </div>

      {/* Widget Content - Use Generic Widget */}
      <GenericWidget
        title={widget.title}
        apiEndpoint={widget.apiEndpoint}
        selectedFields={widget.selectedFields || []}
        refreshInterval={widget.refreshInterval}
        displayMode={widget.config?.displayMode as 'card' | 'table' | 'chart'}
      />
    </div>
  );
}