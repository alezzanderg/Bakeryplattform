"use client";

import { useCallback, useState } from "react";
import { GripVerticalIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

type StepItem = {
  id: string;
  value: string;
};

function createStep(value = ""): StepItem {
  return { id: crypto.randomUUID(), value };
}

function toStepItems(steps: string[]): StepItem[] {
  if (steps.length === 0) return [createStep()];
  return steps.map((value) => createStep(value));
}

type RecipeStepsEditorProps = {
  initialSteps?: string[];
  className?: string;
};

export function RecipeStepsEditor({
  initialSteps = [],
  className,
}: RecipeStepsEditorProps) {
  const t = useT();
  const [steps, setSteps] = useState<StepItem[]>(() => toStepItems(initialSteps));
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const updateStep = useCallback((id: string, value: string) => {
    setSteps((current) =>
      current.map((step) => (step.id === id ? { ...step, value } : step)),
    );
  }, []);

  const addStep = useCallback(() => {
    setSteps((current) => [...current, createStep()]);
  }, []);

  const removeStep = useCallback((id: string) => {
    setSteps((current) => {
      if (current.length === 1) return [createStep()];
      return current.filter((step) => step.id !== id);
    });
  }, []);

  const moveStep = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;

    setSteps((current) => {
      const fromIndex = current.findIndex((step) => step.id === fromId);
      const toIndex = current.findIndex((step) => step.id === toId);
      if (fromIndex === -1 || toIndex === -1) return current;

      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label>{t("Pasos de preparación")}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={addStep}
        >
          <PlusIcon />
          {t("Añadir paso")}
        </Button>
      </div>

      <ul className="space-y-2">
        {steps.map((step, index) => (
          <li
            key={step.id}
            onDragOver={(event) => {
              event.preventDefault();
              if (draggedId && draggedId !== step.id) {
                setDragOverId(step.id);
              }
            }}
            onDragLeave={() => {
              if (dragOverId === step.id) setDragOverId(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (draggedId) moveStep(draggedId, step.id);
              setDraggedId(null);
              setDragOverId(null);
            }}
            className={cn(
              "flex items-center gap-2 rounded-xl border border-border/60 bg-card p-2 shadow-sm transition-[opacity,box-shadow,border-color]",
              draggedId === step.id && "opacity-40",
              dragOverId === step.id &&
                draggedId !== step.id &&
                "border-primary/40 ring-2 ring-primary/20",
            )}
          >
            <button
              type="button"
              draggable
              aria-label={t("Reordenar paso {n}", { n: index + 1 })}
              className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
              onDragStart={(event) => {
                setDraggedId(step.id);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragEnd={() => {
                setDraggedId(null);
                setDragOverId(null);
              }}
            >
              <GripVerticalIcon className="size-4" />
            </button>

            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {index + 1}
            </span>

            <Input
              name="steps"
              value={step.value}
              onChange={(event) => updateStep(step.id, event.target.value)}
              placeholder={t("Paso {n}…", { n: index + 1 })}
              className="h-10 flex-1 rounded-xl"
            />

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
              aria-label={t("Eliminar paso {n}", { n: index + 1 })}
              onClick={() => removeStep(step.id)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>

      <p className="text-xs text-muted-foreground">
        {t("Arrastra el icono de la izquierda para cambiar el orden de los pasos.")}
      </p>
    </div>
  );
}
