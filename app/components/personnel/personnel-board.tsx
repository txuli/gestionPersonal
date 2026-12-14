"use client";

import { useMemo, useState } from "react";
import {
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/scheduler/date";
import { WORKER_COLOR_CLASSES, type Worker } from "@/lib/scheduler/types";
import { useScheduler } from "@/app/components/schedule/scheduler-provider";
import WorkerDialog from "./worker-dialog";

function WorkerCard({
  worker,
  onEdit,
  onDelete,
}: {
  worker: Worker;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card size="sm" className="gap-0 p-4">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1",
            WORKER_COLOR_CLASSES[worker.color % WORKER_COLOR_CLASSES.length]
          )}
        >
          {initials(worker.name)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{worker.name}</p>
          <p className="truncate text-xs text-muted-foreground">{worker.role}</p>
        </div>

        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Editar a ${worker.name}`}
            onClick={onEdit}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Eliminar a ${worker.name}`}
            onClick={onDelete}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {worker.skills.length === 0 ? (
          <span className="text-xs text-muted-foreground">
            Sin skills registradas
          </span>
        ) : (
          worker.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              {skill}
            </span>
          ))
        )}
      </div>
    </Card>
  );
}

export default function PersonnelBoard() {
  const { ready, workers, addWorker, updateWorker, removeWorker } =
    useScheduler();

  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ worker: Worker | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Worker | null>(null);

  const allSkills = useMemo(() => {
    const names = new Set<string>();
    for (const worker of workers) {
      for (const skill of worker.skills) names.add(skill);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b, "es"));
  }, [workers]);

  const totalSkills = useMemo(
    () => workers.reduce((sum, worker) => sum + worker.skills.length, 0),
    [workers]
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return workers.filter((worker) => {
      const matchesSkill =
        !skillFilter || worker.skills.includes(skillFilter);
      if (!matchesSkill) return false;
      if (!normalized) return true;

      return (
        worker.name.toLowerCase().includes(normalized) ||
        worker.role.toLowerCase().includes(normalized) ||
        worker.skills.some((skill) =>
          skill.toLowerCase().includes(normalized)
        )
      );
    });
  }, [query, skillFilter, workers]);

  const handleSubmit = (data: {
    name: string;
    role: string;
    skills: string[];
  }) => {
    if (dialog?.worker) {
      updateWorker({ ...dialog.worker, ...data });
    } else {
      addWorker(data.name, data.role, data.skills);
    }
    setDialog(null);
  };

  const averageSkills =
    workers.length > 0 ? (totalSkills / workers.length).toFixed(1) : "0";

  return (
    <main className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Equipo
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Personal
            </h1>
            <p className="text-sm text-muted-foreground">
              Plantilla, roles y skills para repartir mejor los turnos.
            </p>
          </div>

          <Button size="sm" onClick={() => setDialog({ worker: null })}>
            <PlusIcon />
            Nuevo trabajador
          </Button>
        </header>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Trabajadores</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {workers.length}
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Skills distintas</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {allSkills.length}
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Skills por persona</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {averageSkills}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, rol o skill"
              className="pl-8"
              aria-label="Buscar personal"
            />
          </div>

          {allSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant={skillFilter === null ? "secondary" : "ghost"}
                size="xs"
                onClick={() => setSkillFilter(null)}
              >
                Todas
              </Button>
              {allSkills.map((skill) => (
                <Button
                  key={skill}
                  variant={skillFilter === skill ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() =>
                    setSkillFilter(skillFilter === skill ? null : skill)
                  }
                >
                  {skill}
                </Button>
              ))}
            </div>
          )}
        </div>

        {!ready ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-xl border bg-card"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
            <UsersIcon className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {workers.length === 0
                ? "Todavía no hay nadie en el equipo."
                : "Nadie coincide con la búsqueda o el filtro."}
            </p>
            {workers.length === 0 ? (
              <Button size="sm" onClick={() => setDialog({ worker: null })}>
                <PlusIcon />
                Añadir el primero
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setSkillFilter(null);
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onEdit={() => setDialog({ worker })}
                onDelete={() => setPendingDelete(worker)}
              />
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          {filtered.length} de {workers.length} trabajadores mostrados.
        </p>
      </div>

      {dialog && (
        <WorkerDialog
          worker={dialog.worker}
          onOpenChange={(open) => {
            if (!open) setDialog(null);
          }}
          onSubmit={handleSubmit}
        />
      )}

      {pendingDelete && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setPendingDelete(null);
          }}
        >
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Eliminar trabajador</DialogTitle>
              <DialogDescription>
                ¿Seguro que quieres eliminar a {pendingDelete.name}? También se
                quitarán sus turnos asignados.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="items-center sm:justify-between">
              <DialogClose render={<Button variant="outline" size="sm" />}>
                Cancelar
              </DialogClose>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  removeWorker(pendingDelete.id);
                  setPendingDelete(null);
                }}
              >
                <Trash2Icon />
                Eliminar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}
