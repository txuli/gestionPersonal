"use client";

import { PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  firstName,
  formatDayLong,
  getMonthGrid,
  isSameDay,
  toDateKey,
  WEEKDAY_LABELS,
} from "@/lib/scheduler/date";
import { SHIFTS } from "@/lib/scheduler/types";
import { useScheduler } from "./scheduler-provider";

type MonthCalendarProps = {
  year: number;
  month: number;
  onSelectDay: (day: Date) => void;
};

export default function MonthCalendar({
  year,
  month,
  onSelectDay,
}: MonthCalendarProps) {
  const { assignmentsFor, workerById } = useScheduler();
  const days = getMonthGrid(year, month);
  const today = new Date();

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <div className="min-w-[780px]">
        <div className="grid grid-cols-7 border-b bg-muted/40">
          {WEEKDAY_LABELS.map((label, index) => (
            <div
              key={label}
              className={cn(
                "px-2 py-2 text-xs font-medium tracking-wide text-muted-foreground uppercase",
                index >= 5 && "text-muted-foreground/60"
              )}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const dateKey = toDateKey(day);
            const outside = day.getMonth() !== month;
            const weekend = index % 7 >= 5;
            const isToday = isSameDay(day, today);

            const shifts = SHIFTS.map((shift) => ({
              shift,
              workers: assignmentsFor(dateKey, shift.key)
                .map((assignment) => workerById(assignment.workerId))
                .filter((worker) => worker !== undefined),
            }));
            const total = shifts.reduce(
              (sum, entry) => sum + entry.workers.length,
              0
            );

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDay(day)}
                aria-label={`Asignar turnos del ${formatDayLong(day)}`}
                className={cn(
                  "group relative flex min-h-28 flex-col gap-1.5 border-b border-border/60 p-1.5 text-left transition-colors",
                  index % 7 !== 6 && "border-r",
                  index >= 35 && "border-b-0",
                  weekend && "bg-muted/20",
                  outside && "bg-muted/10",
                  "hover:bg-muted/50 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums",
                      isToday
                        ? "bg-primary text-primary-foreground"
                        : outside
                          ? "text-muted-foreground/40"
                          : "text-foreground/80"
                    )}
                  >
                    {day.getDate()}
                  </span>

                  {total === 0 && (
                    <PlusIcon className="size-3.5 text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-1">
                  {shifts.map(({ shift, workers }) => {
                    if (workers.length === 0) return null;

                    return (
                      <div
                        key={shift.key}
                        className="flex min-w-0 items-center gap-1.5"
                      >
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            shift.dotClass
                          )}
                        />
                        <span className="truncate text-[11px] leading-4 text-muted-foreground">
                          {workers
                            .slice(0, 2)
                            .map((worker) => firstName(worker.name))
                            .join(", ")}
                          {workers.length > 2 ? ` +${workers.length - 2}` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
