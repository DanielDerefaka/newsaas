"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { StepCard } from "./step-card";
import type { Step } from "@prisma/client";

interface StepListProps {
  steps: Step[];
  onStepsChange: (steps: Step[]) => void;
}

export function StepList({ steps, onStepsChange }: StepListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = steps.findIndex((s) => s.id === active.id);
      const newIndex = steps.findIndex((s) => s.id === over.id);

      const newSteps = arrayMove(steps, oldIndex, newIndex).map((step, index) => ({
        ...step,
        order: index,
      }));

      onStepsChange(newSteps);
    }
  }

  function handleStepUpdate(id: string, updates: Partial<Step>) {
    const newSteps = steps.map((step) =>
      step.id === id ? { ...step, ...updates } : step
    );
    onStepsChange(newSteps);
  }

  function handleStepDelete(id: string) {
    const newSteps = steps
      .filter((step) => step.id !== id)
      .map((step, index) => ({ ...step, order: index }));
    onStepsChange(newSteps);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {steps.map((step) => (
            <StepCard
              key={step.id}
              step={step}
              isEditing={editingId === step.id}
              onEdit={() => setEditingId(editingId === step.id ? null : step.id)}
              onUpdate={(updates) => handleStepUpdate(step.id, updates)}
              onDelete={() => handleStepDelete(step.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
