"use client";

import { useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  LoaderCircleIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  formatShortDate,
  getWeekDays,
  toDateKey,
  WEEKDAY_LABELS,
} from "@/lib/scheduler/date";
import { exportWeekToXlsx } from "@/lib/scheduler/export";
import { useScheduler } from "./scheduler-provider";

type ExportWeekDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function ExportWeekDialog({
  open,
  onOpenChange,
}: ExportWeekDialogProps) {
  const { workers, assignments } = useScheduler();
  const [weekStart, setWeekStart] = useState(
    () => getWeekDays(new Date())[0]
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const days = getWeekDays(weekStart);
  const dateKeys = days.map(toDateKey);
  const weekAssignments = assignments.filter((assignment) =>
    dateKeys.includes(assignment.date)
  );
  const peopleCount = new Set(
    weekAssignments.map((assignment) => assignment.workerId)
  ).size;

  const shiftWeek = (delta: number) => {
    setWeekStart(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth(),
          previous.getDate() + delta * 7
        )
    );
    setError(null);
  };

  const handleDownload = async () => {
    setBusy(true);
    setError(null);

    try {
      await exportWeekToXlsx({ days, workers, assignments });
    } catch (downloadError) {
      console.error("No se pudo exportar la semana", downloadError);
      setError("No se pudo generar el archivo. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheetIcon className="size-4 text-muted-foreground" />
            Exportar semana
          </DialogTitle>
          <DialogDescription>
            Tabla con una fila por trabajador y una columna por día, indicando
            turno y posición. Se descarga en formato Excel.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 p-2">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Semana anterior"
            onClick={() => shiftWeek(-1)}
          >
            <ChevronLeftIcon />
          </Button>

          <div className="text-center">
            <p className="text-sm font-medium tabular-nums">
              {formatShortDate(days[0])} – {formatShortDate(days[6])}
            </p>
            <p className="text-xs text-muted-foreground">
              {weekAssignments.length}{" "}
              {weekAssignments.length === 1 ? "turno" : "turnos"} ·{" "}
              {peopleCount} {peopleCount === 1 ? "persona" : "personas"}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Semana siguiente"
            onClick={() => shiftWeek(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((day, index) => (
            <div
              key={dateKeys[index]}
              className={cn(
                "rounded-md border bg-card px-1 py-1.5",
                index >= 5 && "bg-muted/30"
              )}
            >
              <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
                {WEEKDAY_LABELS[index]}
              </p>
              <p className="text-xs tabular-nums">
                {day.getDate()}/{day.getMonth() + 1}
              </p>
            </div>
          ))}
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        <DialogFooter className="items-center sm:justify-between">
          <span className="text-xs text-muted-foreground">
            {workers.length}{" "}
            {workers.length === 1 ? "trabajador" : "trabajadores"} en la tabla
          </span>
          <Button size="sm" onClick={handleDownload} disabled={busy}>
            {busy ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <DownloadIcon />
            )}
            Descargar .xlsx
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
