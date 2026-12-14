import { toDateKey } from "./date";
import type { Assignment, ShiftKey, Worker } from "./types";

export type SchedulerSnapshot = {
  workers: Worker[];
  assignments: Assignment[];
};

/**
 * Single seam between the UI and the data source. Swap the exported
 * `schedulerRepository` for `createApiRepository(...)` when the backend exists.
 */
export interface SchedulerRepository {
  load(): Promise<SchedulerSnapshot>;
  saveWorkers(workers: Worker[]): Promise<void>;
  saveAssignments(assignments: Assignment[]): Promise<void>;
}

const WORKERS_KEY = "personal-panel:workers";
const ASSIGNMENTS_KEY = "personal-panel:assignments";

const seedWorkers: Worker[] = [
  {
    id: "w1",
    name: "Ana García",
    role: "Recepción",
    color: 0,
    skills: ["Atención al cliente", "Caja", "Idiomas"],
  },
  {
    id: "w2",
    name: "Luis Pérez",
    role: "Cocina",
    color: 1,
    skills: ["Cocina", "Reposición", "Primeros auxilios"],
  },
  {
    id: "w3",
    name: "Marta Ruiz",
    role: "Sala",
    color: 2,
    skills: ["Atención al cliente", "Barra"],
  },
  {
    id: "w4",
    name: "Jorge Díaz",
    role: "Almacén",
    color: 3,
    skills: ["Logística", "Reposición"],
  },
  {
    id: "w5",
    name: "Elena Soto",
    role: "Limpieza",
    color: 4,
    skills: ["Limpieza", "Reposición"],
  },
  {
    id: "w6",
    name: "Iván Mora",
    role: "Seguridad",
    color: 5,
    skills: ["Seguridad", "Primeros auxilios"],
  },
  {
    id: "w7",
    name: "Sara Vidal",
    role: "Cocina",
    color: 6,
    skills: ["Cocina", "Barra"],
  },
  {
    id: "w8",
    name: "Pablo Nieto",
    role: "Sala",
    color: 7,
    skills: ["Barra", "Atención al cliente", "Idiomas"],
  },
];

/** Keeps old localStorage payloads usable: string skills or `{ name }` objects. */
function normalizeWorkers(value: unknown): Worker[] | null {
  if (!Array.isArray(value)) return null;

  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const raw = entry as Partial<Worker> & { skills?: unknown };
    if (typeof raw.id !== "string" || typeof raw.name !== "string") return [];

    const skillNames: string[] = [];
    if (Array.isArray(raw.skills)) {
      for (const skill of raw.skills) {
        const name =
          typeof skill === "string"
            ? skill
            : skill && typeof skill === "object" && "name" in skill
              ? String((skill as { name: unknown }).name)
              : "";
        const trimmed = name.trim();
        if (trimmed && !skillNames.includes(trimmed)) {
          skillNames.push(trimmed);
        }
      }
    }

    return [
      {
        id: raw.id,
        name: raw.name,
        role: typeof raw.role === "string" && raw.role ? raw.role : "Sin rol",
        color: typeof raw.color === "number" ? raw.color : 0,
        skills: skillNames,
      },
    ];
  });
}

/** Demo coverage for the current month so the calendar is not empty on first run. */
function createSeedAssignments(workers: Worker[]): Assignment[] {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const plan: Array<{ day: number; shift: ShiftKey; workers: number[] }> = [
    { day: 2, shift: "morning", workers: [0, 2] },
    { day: 2, shift: "night", workers: [4] },
    { day: 4, shift: "afternoon", workers: [1, 3] },
    { day: 5, shift: "morning", workers: [0, 6] },
    { day: 5, shift: "night", workers: [5] },
    { day: 8, shift: "afternoon", workers: [2, 7] },
    { day: 8, shift: "night", workers: [3] },
    { day: 11, shift: "morning", workers: [1, 4, 6] },
    { day: 11, shift: "afternoon", workers: [0] },
    { day: 14, shift: "morning", workers: [5] },
    { day: 14, shift: "night", workers: [7] },
    { day: 17, shift: "afternoon", workers: [2, 4] },
    { day: 17, shift: "night", workers: [6] },
    { day: 20, shift: "morning", workers: [0, 3] },
    { day: 20, shift: "night", workers: [1] },
    { day: 23, shift: "afternoon", workers: [5, 7] },
    { day: 23, shift: "night", workers: [2] },
    { day: 26, shift: "morning", workers: [4, 6] },
    { day: 26, shift: "afternoon", workers: [3] },
    { day: 29, shift: "night", workers: [0, 5] },
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return plan
    .filter((entry) => entry.day <= daysInMonth)
    .flatMap((entry) =>
      entry.workers
        .filter((index) => workers[index] !== undefined)
        .map((index) => ({
          id: `seed-${entry.day}-${entry.shift}-${workers[index].id}`,
          date: toDateKey(new Date(year, month, entry.day)),
          shift: entry.shift,
          workerId: workers[index].id,
        }))
    );
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be disabled (private mode/quota); the session still works in memory.
  }
}

/**
 * Default repository: persists in localStorage so the board is usable today.
 * The async API mirrors a real backend, so swapping implementations is transparent.
 */
export const localSchedulerRepository: SchedulerRepository = {
  async load() {
    const workers =
      normalizeWorkers(readJson<unknown>(WORKERS_KEY)) ?? seedWorkers;
    const assignments =
      readJson<Assignment[]>(ASSIGNMENTS_KEY) ?? createSeedAssignments(workers);

    return { workers, assignments };
  },
  async saveWorkers(workers) {
    writeJson(WORKERS_KEY, workers);
  },
  async saveAssignments(assignments) {
    writeJson(ASSIGNMENTS_KEY, assignments);
  },
};

/** Adapter ready for a REST backend: GET /workers, GET/PUT /assignments. */
export function createApiRepository(baseUrl: string): SchedulerRepository {
  const endpoint = (path: string) =>
    `${baseUrl.replace(/\/$/, "")}${path}`;

  async function send(path: string, init: RequestInit): Promise<void> {
    const response = await fetch(endpoint(path), {
      headers: { "Content-Type": "application/json" },
      ...init,
    });

    if (!response.ok) {
      throw new Error(`Scheduler API ${response.status} on ${path}`);
    }
  }

  async function read<T>(path: string): Promise<T> {
    const response = await fetch(endpoint(path));
    if (!response.ok) {
      throw new Error(`Scheduler API ${response.status} on ${path}`);
    }
    return (await response.json()) as T;
  }

  return {
    async load() {
      const [workers, assignments] = await Promise.all([
        read<Worker[]>("/workers"),
        read<Assignment[]>("/assignments"),
      ]);
      return { workers, assignments };
    },
    saveWorkers: (workers) =>
      send("/workers", { method: "PUT", body: JSON.stringify(workers) }),
    saveAssignments: (assignments) =>
      send("/assignments", {
        method: "PUT",
        body: JSON.stringify(assignments),
      }),
  };
}

/** Swap this line for `createApiRepository(process.env.NEXT_PUBLIC_API_URL!)`. */
export const schedulerRepository: SchedulerRepository = localSchedulerRepository;
