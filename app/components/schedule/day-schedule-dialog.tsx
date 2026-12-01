"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDaysIcon,
  PlusIcon,
  SearchIcon,
  UserRoundIcon,
  XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatDayLong, initials, toDateKey } from "@/lib/scheduler/date";
import {
  SHIFTS,
  WORKER_COLOR_CLASSES,
  type ShiftDefinition,
  type Worker,
} from "@/lib/scheduler/types";
import { useScheduler } from "./scheduler-provider";

const skillSummary = (worker: Worker, limit = 2) =>
  worker.skills
    .slice(0, limit)
    .map((skill) => skill.name)
    .join(" · ");

type WorkerAvatarProps = {
  worker: Worker;
  className?: string;
};

function WorkerAvatar({ worker, className }: WorkerAvatarProps) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ring-1",
        WORKER_COLOR_CLASSES[worker.color % WORKER_COLOR_CLASSES.length],
        className
      )}
    >
      {initials(worker.name)}
    </span>
  );
}

type ShiftSectionProps = {
  shift: ShiftDefinition;
  assigned: Worker[];
  available: Worker[];
  onToggle: (workerId: string) => void;
};

function ShiftSection({
  shift,
  assigned,
  available,
  onToggle,
}: ShiftSectionProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const matches = available.filter((worker) => {
    if (!normalizedQuery) return true;
    return (
      worker.name.toLowerCase().includes(normalizedQuery) ||
      worker.role.toLowerCase().includes(normalizedQuery) ||
      worker.skills.some((skill) =>
        skill.name.toLowerCase().includes(normalizedQuery)
      )
    );
  });

  return (
    <section className="overflow-hidden rounded-lg border bg-card/40">
      <header className="flex items-center gap-2 border-b bg-muted/30 px-3 py-2">
        <span className={cn("size-2 rounded-full", shift.dotClass)} />
        <span className="text-sm font-medium">{shift.label}</span>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {shift.hours}
        </span>

        <Badge variant="secondary" className="ml-auto tabular-nums">
          {assigned.length}
        </Badge>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="xs"
                aria-label={`Asignar en el turno de ${shift.label}`}
              />
            }
          >
            <PlusIcon />
            Asignar
          </PopoverTrigger>

          <PopoverContent align="end" className="w-72 p-0">
            <div className="border-b p-2">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Nombre, rol o skill"
                  className="h-8 pl-7 text-xs"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto p-1">
              {matches.length === 0 ? (
                <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                  {available.length === 0
                    ? "Todo el equipo ya está en este turno."
                    : "Sin coincidencias."}
                </p>
              ) : (
                matches.map((worker) => (
                  <button
                    key={worker.id}
                    type="button"
                    onClick={() => {
                      onToggle(worker.id);
                      setQuery("");
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <WorkerAvatar worker={worker} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">
                        {worker.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {worker.role}
                        {worker.skills.length > 0
                          ? ` · ${skillSummary(worker)}`
                          : ""}
                      </span>
                    </span>
                    <PlusIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </header>

      <div className="p-1">
        {assigned.length === 0 ? (
          <p className="px-2 py-2 text-xs text-muted-foreground">
            Nadie asignado todavía.
          </p>
        ) : (
          <ul className="flex flex-col">
            {assigned.map((worker) => (
              <li
                key={worker.id}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-muted/50"
              >
                <WorkerAvatar worker={worker} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{worker.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {worker.role}
                    {worker.skills.length > 0
                      ? ` · ${skillSummary(worker)}`
                      : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Quitar a ${worker.name} del turno de ${shift.label}`}
                  onClick={() => onToggle(worker.id)}
                >
                  <XIcon className="text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

type DayScheduleDialogProps = {
  date: Date | null;
  onOpenChange: (open: boolean) => void;
};

export default function DayScheduleDialog({
  date,
  onOpenChange,
}: DayScheduleDialogProps) {
  const { workers, assignmentsFor, workerById, toggleAssignment } =
    useScheduler();

  if (!date) return null;

  const dateKey = toDateKey(date);
  const total = SHIFTS.reduce(
    (sum, shift) => sum + assignmentsFor(dateKey, shift.key).length,
    0
  );

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDaysIcon className="size-4 text-muted-foreground" />
            {formatDayLong(date)}
          </DialogTitle>
          <DialogDescription>
            Asigna quién cubre cada turno. Solo se muestra el equipo asignado.
          </DialogDescription>
        </DialogHeader>

        {workers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-center">
            <UserRoundIcon className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Todavía no hay personal para asignar.
            </p>
            <Link
              href="/personal"
              className={cn(buttonVariants({ size: "sm" }))}
            >
              <PlusIcon />
              Gestionar personal
            </Link>
          </div>
        ) : (
          <div className="-mx-1 flex max-h-[58vh] flex-col gap-2.5 overflow-y-auto px-1">
            {SHIFTS.map((shift) => {
              const assignedIds = new Set(
                assignmentsFor(dateKey, shift.key).map(
                  (assignment) => assignment.workerId
                )
              );
              const assigned = workers.filter((worker) =>
                assignedIds.has(worker.id)
              );
              const available = workers.filter(
                (worker) => !assignedIds.has(worker.id)
              );

              return (
                <ShiftSection
                  key={shift.key}
                  shift={shift}
                  assigned={assigned}
                  available={available}
                  onToggle={(workerId) =>
                    toggleAssignment(dateKey, shift.key, workerId)
                  }
                />
              );
            })}
          </div>
        )}

        <DialogFooter className="items-center sm:justify-between">
          <span className="text-xs text-muted-foreground">
            {total} {total === 1 ? "asignación" : "asignaciones"} este día
          </span>
          <DialogClose render={<Button variant="outline" size="sm" />}>
            Listo
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
