"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  UsersIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMonthYear, toDateKey } from "@/lib/scheduler/date";
import { SHIFTS } from "@/lib/scheduler/types";
import DayScheduleDialog from "./day-schedule-dialog";
import ExportWeekDialog from "./export-week-dialog";
import MonthCalendar from "./month-calendar";
import { useScheduler } from "./scheduler-provider";

function CalendarSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid grid-cols-7 border-b bg-muted/40">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="h-9" />
        ))}
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: 42 }, (_, index) => (
          <div
            key={index}
            className="min-h-28 animate-pulse border-r border-b border-border/40 bg-muted/10 last:border-r-0"
          />
        ))}
      </div>
    </div>
  );
}

function ScheduleBoardContent() {
  const { ready, workers, assignments } = useScheduler();
  const [month, setMonth] = useState<Date | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  // Reading the clock during render is not allowed during prerendering, so the
  // current month is resolved after mount. The skeleton covers that first paint.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only clock, see comment above
    setMonth(new Date());
  }, []);

  if (!month) {
    return (
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6">
          <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
          <CalendarSkeleton />
        </div>
      </main>
    );
  }

  const monthKey = toDateKey(
    new Date(month.getFullYear(), month.getMonth(), 1)
  ).slice(0, 7);
  const monthAssignments = assignments.filter((assignment) =>
    assignment.date.startsWith(monthKey)
  ).length;

  const goToMonth = (delta: number) =>
    setMonth((previous) => {
      const base = previous ?? new Date();
      return new Date(base.getFullYear(), base.getMonth() + delta, 1);
    });

  return (
    <main className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Planificación mensual
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Turnos · {formatMonthYear(month)}
            </h1>
            <p className="text-sm text-muted-foreground">
              Mañana, tarde y noche por día, asignados a tu equipo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExportOpen(true)}
            >
              <DownloadIcon />
              Exportar
            </Button>

            <Link
              href="/personal"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <UsersIcon />
              Personal
              <Badge variant="secondary" className="tabular-nums">
                {workers.length}
              </Badge>
            </Link>

            <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Mes anterior"
                onClick={() => goToMonth(-1)}
              >
                <ChevronLeftIcon />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMonth(new Date())}
              >
                Hoy
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Mes siguiente"
                onClick={() => goToMonth(1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {SHIFTS.map((shift) => (
              <span
                key={shift.key}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span className={cn("size-2 rounded-full", shift.dotClass)} />
                <span className="font-medium text-foreground/80">
                  {shift.label}
                </span>
                <span className="tabular-nums">{shift.hours}</span>
              </span>
            ))}
          </div>

          <Badge variant="outline" className="tabular-nums">
            {monthAssignments} turnos este mes
          </Badge>
        </div>

        {ready ? (
          <MonthCalendar
            year={month.getFullYear()}
            month={month.getMonth()}
            onSelectDay={setSelectedDay}
          />
        ) : (
          <CalendarSkeleton />
        )}

        <p className="text-xs text-muted-foreground">
          Haz clic en un día para asignar o quitar trabajadores en cada turno.
        </p>
      </div>

      <DayScheduleDialog
        date={selectedDay}
        onOpenChange={(open) => {
          if (!open) setSelectedDay(null);
        }}
      />

      {exportOpen && (
        <ExportWeekDialog open onOpenChange={setExportOpen} />
      )}
    </main>
  );
}

export default function ScheduleBoard() {
  return <ScheduleBoardContent />;
}
