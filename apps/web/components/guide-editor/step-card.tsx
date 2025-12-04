"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GripVertical, MoreVertical, Edit, Trash2, MousePointerClick, Type, Navigation } from "lucide-react";
import type { Step } from "@prisma/client";

interface StepCardProps {
  step: Step;
  isEditing: boolean;
  onEdit: () => void;
  onUpdate: (updates: Partial<Step>) => void;
  onDelete: () => void;
}

const actionIcons: Record<string, React.ReactNode> = {
  CLICK: <MousePointerClick className="w-4 h-4" />,
  INPUT: <Type className="w-4 h-4" />,
  NAVIGATE: <Navigation className="w-4 h-4" />,
  SCROLL: <Navigation className="w-4 h-4" />,
  HOVER: <MousePointerClick className="w-4 h-4" />,
};

export function StepCard({ step, isEditing, onEdit, onUpdate, onDelete }: StepCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card ref={setNodeRef} style={style} className={isDragging ? "ring-2 ring-primary" : ""}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <button
            className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                <Input
                  value={step.title}
                  onChange={(e) => onUpdate({ title: e.target.value })}
                  placeholder="Step title"
                  className="font-medium"
                />
                <Textarea
                  value={step.description || ""}
                  onChange={(e) => onUpdate({ description: e.target.value })}
                  placeholder="Step description (optional)"
                  rows={2}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={onEdit}>
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-1">
                  <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">
                    {step.order + 1}
                  </span>
                  <h4 className="font-medium">{step.title}</h4>
                </div>
                {step.description && (
                  <p className="text-sm text-muted-foreground ml-9 mb-2">{step.description}</p>
                )}
                <div className="flex items-center gap-2 ml-9">
                  <Badge variant="outline" className="text-xs">
                    {actionIcons[step.action]}
                    <span className="ml-1">{step.action.toLowerCase()}</span>
                  </Badge>
                  <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {step.selector}
                  </span>
                </div>
              </>
            )}
          </div>

          {!isEditing && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
