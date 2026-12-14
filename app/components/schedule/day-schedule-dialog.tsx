"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDaysIcon,
  CheckIcon,
  ChevronDownIcon,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDayLong, initials, toDateKey } from "@/lib/scheduler/date";
import {
  SHIFTS,
  SHIFT_POSITIONS,
  WORKER_COLOR_CLASSES,
  type ShiftDefinition,
  type Worker,
} from "@/lib/scheduler/types";
import { useScheduler } from "./scheduler-provider";

const skillSummary = (worker: Worker, limit = 2) =>
  worker.skills.slice(0, limit).join(" · ");

function WorkerAvatar({
  worker,
  className,
}: {
  worker: Worker;
  className?: string;
}) {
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

type AssignedEntry = {
  worker: Worker;
  position?: string;
};

type ShiftSectionProps = {
  shift: ShiftDefinition;
  assigned: AssignedEntry[];
  available: Worker[];
  onToggle: (workerId: string) => void;
  onSetPosition: (workerId: string, position: string | null) => void;
};

function ShiftSection({
  shift,
  assigned,
  available,
  onToggle,
  onSetPosition,
}: ShiftSectionProps) {
  const [query, setQuery] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const matches = available.filter((worker) => {
    if (!normalizedQuery) return true;
    return (
      worker.name.toLowerCase().includes(normalizedQuery) ||
      worker.role.toLowerCase().includes(normalizedQuery) ||
      worker.skills.some((skill) =>
        skill.toLowerCase().includes(normalizedQuery)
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

        <Button
          variant="outline"
          size="xs"
          aria-expanded={pickerOpen}
          aria-label={`Asignar en el turno de ${shift.label}`}
          onClick={() => setPickerOpen((current) => !current)}
        >
          <PlusIcon className={cn("transition-transform", pickerOpen && "rotate-45")} />
          {pickerOpen ? "Cerrar" : "Asignar"}
        </Button>
      </header>

      {pickerOpen && (
        <div className="border-b bg-muted/20 p-2">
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

          <div className="mt-2 max-h-40 overflow-y-auto">
            {matches.length === 0 ? (
              <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                {available.length === 0
                  ? "El resto del equipo ya tiene turno ese día."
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
        </div>
      )}

      <div className="p-1">
        {assigned.length === 0 ? (
          <p className="px-2 py-2 text-xs text-muted-foreground">
            Nadie asignado todavía.
          </p>
        ) : (
          <ul className="flex flex-col">
            {assigned.map(({ worker, position }) => (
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

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="outline"
                        size="xs"
                        className={cn(
                          "shrink-0 gap-1",
                          !position && "text-muted-foreground"
                        )}
                        aria-label={`Posición de ${worker.name} en el turno de ${shift.label}`}
                      />
                    }
                  >
                    {position ?? "Posición"}
                    <ChevronDownIcon className="size-3" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    {SHIFT_POSITIONS.map((option) => (
                      <DropdownMenuItem
                        key={option}
                        onClick={() => onSetPosition(worker.id, option)}
                      >
                        {option}
                        {position === option && (
                          <CheckIcon className="ml-auto" />
                        )}
                      </DropdownMenuItem>
                    ))}
                    {position && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onSetPosition(worker.id, null)}
                        >
                          Quitar posición
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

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
  const {
    workers,
    assignmentsFor,
    workerById,
    toggleAssignment,
    setAssignmentPosition,
  } = useScheduler();

  if (!date) return null;

  const dateKey = toDateKey(date);
  const total = SHIFTS.reduce(
    (sum, shift) => sum + assignmentsFor(dateKey, shift.key).length,
    0
  );
  const dayAssignedIds = new Set(
    SHIFTS.flatMap((shift) =>
      assignmentsFor(dateKey, shift.key).map(
        (assignment) => assignment.workerId
      )
    )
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
            Asigna quién cubre cada turno. Cada persona solo puede tener un
            turno por día.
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
              const assigned: AssignedEntry[] = assignmentsFor(
                dateKey,
                shift.key
              ).flatMap((assignment) => {
                const worker = workerById(assignment.workerId);
                return worker
                  ? [{ worker, position: assignment.position }]
                  : [];
              });
              const available = workers.filter(
                (worker) => !dayAssignedIds.has(worker.id)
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
                  onSetPosition={(workerId, position) =>
                    setAssignmentPosition(
                      dateKey,
                      shift.key,
                      workerId,
                      position
                    )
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
