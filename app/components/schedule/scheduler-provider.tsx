"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import { schedulerRepository } from "@/lib/scheduler/data";
import { WORKER_COLOR_CLASSES } from "@/lib/scheduler/types";
import type { Assignment, ShiftKey, Worker } from "@/lib/scheduler/types";

type SchedulerContextValue = {
  ready: boolean;
  workers: Worker[];
  assignments: Assignment[];
  assignmentsFor: (dateKey: string, shift: ShiftKey) => Assignment[];
  workerById: (workerId: string) => Worker | undefined;
  addWorker: (name: string, role: string, skills?: string[]) => void;
  updateWorker: (worker: Worker) => void;
  removeWorker: (workerId: string) => void;
  toggleAssignment: (
    dateKey: string,
    shift: ShiftKey,
    workerId: string
  ) => void;
  setAssignmentPosition: (
    dateKey: string,
    shift: ShiftKey,
    workerId: string,
    position: string | null
  ) => void;
};

const SchedulerContext = createContext<SchedulerContextValue | null>(null);

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function SchedulerProvider({ children }: { children: ReactNode }) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    schedulerRepository
      .load()
      .then((snapshot) => {
        if (!active) return;
        setWorkers(snapshot.workers);
        setAssignments(snapshot.assignments);
        setReady(true);
      })
      .catch((error) => {
        console.error("No se pudo cargar la planificación", error);
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const assignmentIndex = useMemo(() => {
    const index = new Map<string, Assignment[]>();
    for (const assignment of assignments) {
      const key = `${assignment.date}|${assignment.shift}`;
      const bucket = index.get(key);
      if (bucket) bucket.push(assignment);
      else index.set(key, [assignment]);
    }
    return index;
  }, [assignments]);

  const workersById = useMemo(
    () => new Map(workers.map((worker) => [worker.id, worker])),
    [workers]
  );

  const assignmentsFor = useCallback(
    (dateKey: string, shift: ShiftKey) =>
      assignmentIndex.get(`${dateKey}|${shift}`) ?? [],
    [assignmentIndex]
  );

  const workerById = useCallback(
    (workerId: string) => workersById.get(workerId),
    [workersById]
  );

  const addWorker = useCallback(
    (name: string, role: string, skills: string[] = []) => {
      const trimmedName = name.trim();
      if (!trimmedName) return;

      const nextWorkers: Worker[] = [
        ...workers,
        {
          id: newId(),
          name: trimmedName,
          role: role.trim() || "Sin rol",
          color: workers.length % WORKER_COLOR_CLASSES.length,
          skills,
        },
      ];

      setWorkers(nextWorkers);
      void schedulerRepository.saveWorkers(nextWorkers);
    },
    [workers]
  );

  const updateWorker = useCallback(
    (worker: Worker) => {
      const nextWorkers = workers.map((current) =>
        current.id === worker.id ? worker : current
      );

      setWorkers(nextWorkers);
      void schedulerRepository.saveWorkers(nextWorkers);
    },
    [workers]
  );

  const removeWorker = useCallback(
    (workerId: string) => {
      const nextWorkers = workers.filter((worker) => worker.id !== workerId);
      const nextAssignments = assignments.filter(
        (assignment) => assignment.workerId !== workerId
      );

      setWorkers(nextWorkers);
      setAssignments(nextAssignments);
      void schedulerRepository.saveWorkers(nextWorkers);
      void schedulerRepository.saveAssignments(nextAssignments);
    },
    [assignments, workers]
  );

  const toggleAssignment = useCallback(
    (dateKey: string, shift: ShiftKey, workerId: string) => {
      const existing = assignments.find(
        (assignment) =>
          assignment.date === dateKey &&
          assignment.shift === shift &&
          assignment.workerId === workerId
      );

      const nextAssignments = existing
        ? assignments.filter((assignment) => assignment.id !== existing.id)
        : [
            ...assignments,
            { id: newId(), date: dateKey, shift, workerId },
          ];

      setAssignments(nextAssignments);
      void schedulerRepository.saveAssignments(nextAssignments);
    },
    [assignments]
  );

  const setAssignmentPosition = useCallback(
    (
      dateKey: string,
      shift: ShiftKey,
      workerId: string,
      position: string | null
    ) => {
      const nextAssignments = assignments.map((assignment) =>
        assignment.date === dateKey &&
        assignment.shift === shift &&
        assignment.workerId === workerId
          ? { ...assignment, position: position ?? undefined }
          : assignment
      );

      setAssignments(nextAssignments);
      void schedulerRepository.saveAssignments(nextAssignments);
    },
    [assignments]
  );

  const value = useMemo<SchedulerContextValue>(
    () => ({
      ready,
      workers,
      assignments,
      assignmentsFor,
      workerById,
      addWorker,
      updateWorker,
      removeWorker,
      toggleAssignment,
      setAssignmentPosition,
    }),
    [
      ready,
      workers,
      assignments,
      assignmentsFor,
      workerById,
      addWorker,
      updateWorker,
      removeWorker,
      toggleAssignment,
      setAssignmentPosition,
    ]
  );

  return (
    <SchedulerContext.Provider value={value}>
      {children}
    </SchedulerContext.Provider>
  );
}

export function useScheduler(): SchedulerContextValue {
  const context = useContext(SchedulerContext);
  if (!context) {
    throw new Error("useScheduler debe usarse dentro de <SchedulerProvider>");
  }
  return context;
}
