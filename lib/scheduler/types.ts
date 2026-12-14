export type ShiftKey = "morning" | "afternoon" | "night";

export type ShiftDefinition = {
  key: ShiftKey;
  label: string;
  short: string;
  hours: string;
  dotClass: string;
  chipClass: string;
  textClass: string;
};

export const SHIFTS: readonly ShiftDefinition[] = [
  {
    key: "morning",
    label: "Mañana",
    short: "M",
    hours: "06:00 – 14:00",
    dotClass: "bg-amber-400",
    chipClass: "bg-amber-400/10 text-amber-200 ring-1 ring-amber-400/25",
    textClass: "text-amber-300",
  },
  {
    key: "afternoon",
    label: "Tarde",
    short: "T",
    hours: "14:00 – 22:00",
    dotClass: "bg-sky-400",
    chipClass: "bg-sky-400/10 text-sky-200 ring-1 ring-sky-400/25",
    textClass: "text-sky-300",
  },
  {
    key: "night",
    label: "Noche",
    short: "N",
    hours: "22:00 – 06:00",
    dotClass: "bg-violet-400",
    chipClass: "bg-violet-400/10 text-violet-200 ring-1 ring-violet-400/25",
    textClass: "text-violet-300",
  },
];

export type Worker = {
  id: string;
  name: string;
  role: string;
  color: number;
  /** Skill names the person has (boolean: has it or not). */
  skills: string[];
};

export const SKILL_SUGGESTIONS: readonly string[] = [
  "Atención al cliente",
  "Barra",
  "Caja",
  "Cocina",
  "Idiomas",
  "Limpieza",
  "Logística",
  "Primeros auxilios",
  "Reposición",
  "Seguridad",
];

export type Assignment = {
  id: string;
  /** Local date in YYYY-MM-DD format. */
  date: string;
  shift: ShiftKey;
  workerId: string;
  /** Optional position inside the shift (Caja, Barra, Cocina...). */
  position?: string;
};

/** Suggested positions inside a shift. */
export const SHIFT_POSITIONS: readonly string[] = [
  "Recepción",
  "Caja",
  "Barra",
  "Sala",
  "Cocina",
  "Almacén",
  "Limpieza",
  "Seguridad",
  "Logística",
];

export const WORKER_COLOR_CLASSES: readonly string[] = [
  "bg-rose-500/15 text-rose-200 ring-rose-400/25",
  "bg-amber-500/15 text-amber-200 ring-amber-400/25",
  "bg-emerald-500/15 text-emerald-200 ring-emerald-400/25",
  "bg-sky-500/15 text-sky-200 ring-sky-400/25",
  "bg-violet-500/15 text-violet-200 ring-violet-400/25",
  "bg-fuchsia-500/15 text-fuchsia-200 ring-fuchsia-400/25",
  "bg-teal-500/15 text-teal-200 ring-teal-400/25",
  "bg-orange-500/15 text-orange-200 ring-orange-400/25",
];
