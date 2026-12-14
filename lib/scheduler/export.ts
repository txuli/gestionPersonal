import type { Cell, Row, SheetData } from "write-excel-file/browser";

import { formatShortDate, toDateKey, WEEKDAY_LABELS } from "./date";
import { SHIFTS, type Assignment, type ShiftKey, type Worker } from "./types";

const BORDER_COLOR = "#D4D4D8";
const HEADER_BACKGROUND = "#F4F4F5";

const border = {
  borderColor: BORDER_COLOR,
  borderStyle: "thin",
} as const;

const shiftLabel = (key: ShiftKey) =>
  SHIFTS.find((shift) => shift.key === key)?.label ?? key;

export type WeekExportInput = {
  days: Date[];
  workers: Worker[];
  assignments: Assignment[];
};

/**
 * Rows = workers (alphabetical), columns = days of the week.
 * Each cell holds the shift plus the assigned position, e.g. "Mañana · Caja".
 */
export function buildWeekSheet({
  days,
  workers,
  assignments,
}: WeekExportInput): SheetData {
  const dateKeys = days.map(toDateKey);
  const range = `${formatShortDate(days[0])} – ${formatShortDate(
    days[days.length - 1]
  )}`;

  const titleRow: Row = [
    {
      value: `Turnos · ${range}`,
      columnSpan: 8,
      fontSize: 14,
      fontWeight: "bold",
      alignVertical: "center",
      height: 26,
    },
  ];

  const headerRow: Row = [
    {
      value: "Trabajador",
      ...border,
      fontWeight: "bold",
      backgroundColor: HEADER_BACKGROUND,
      align: "left",
      alignVertical: "center",
      height: 22,
    },
    ...days.map(
      (day, index): Cell => ({
        value: `${WEEKDAY_LABELS[index]} ${day.getDate()}/${day.getMonth() + 1}`,
        ...border,
        fontWeight: "bold",
        backgroundColor: HEADER_BACKGROUND,
        align: "center",
        alignVertical: "center",
        height: 22,
      })
    ),
  ];

  const rows: SheetData = [...workers]
    .sort((a, b) => a.name.localeCompare(b.name, "es"))
    .map((worker): Row => {
      const cells: Cell[] = dateKeys.map((dateKey) => {
        const entries = assignments.filter(
          (assignment) =>
            assignment.workerId === worker.id && assignment.date === dateKey
        );

        if (entries.length === 0) {
          return {
            value: "",
            ...border,
            align: "center",
          };
        }

        return {
          value: entries
            .map(
              (assignment) =>
                `${shiftLabel(assignment.shift)}${
                  assignment.position ? ` · ${assignment.position}` : ""
                }`
            )
            .join("\n"),
          ...border,
          align: "center",
          alignVertical: "center",
          wrap: true,
        };
      });

      return [
        {
          value: worker.name,
          ...border,
          fontWeight: "bold",
          align: "left",
          alignVertical: "center",
        },
        ...cells,
      ];
    });

  return [titleRow, headerRow, ...rows];
}

/** Generates and downloads the weekly `.xlsx` in the browser. */
export async function exportWeekToXlsx(input: WeekExportInput): Promise<void> {
  const { days } = input;
  const sheet = buildWeekSheet(input);
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const fileName = `turnos-${toDateKey(days[0])}_${toDateKey(
    days[days.length - 1]
  )}.xlsx`;

  await writeXlsxFile(sheet, {
    sheet: "Turnos",
    showGridLines: false,
    columns: [{ width: 28 }, ...days.map(() => ({ width: 18 }))],
  }).toFile(fileName);
}
