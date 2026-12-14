"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SKILL_SUGGESTIONS, type Worker } from "@/lib/scheduler/types";

type WorkerDialogProps = {
  worker: Worker | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; role: string; skills: string[] }) => void;
};

export default function WorkerDialog({
  worker,
  onOpenChange,
  onSubmit,
}: WorkerDialogProps) {
  const [name, setName] = useState(worker?.name ?? "");
  const [role, setRole] = useState(worker?.role ?? "");
  const [skills, setSkills] = useState<string[]>(() => worker?.skills ?? []);
  const [skillName, setSkillName] = useState("");

  const addSkill = () => {
    const trimmed = skillName.trim();
    if (!trimmed) return;

    const exists = skills.some(
      (skill) => skill.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) setSkills((current) => [...current, trimmed]);
    setSkillName("");
  };

  const removeSkill = (name: string) => {
    setSkills((current) => current.filter((skill) => skill !== name));
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({ name, role, skills });
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {worker ? "Editar trabajador" : "Nuevo trabajador"}
          </DialogTitle>
          <DialogDescription>
            Define su rol y marca las skills que tiene.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="person-name">Nombre</Label>
              <Input
                id="person-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej. Laura Méndez"
                autoComplete="off"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="person-role">Rol</Label>
              <Input
                id="person-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="Ej. Cocina"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Skills</Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {skills.length}
              </span>
            </div>

            {skills.length === 0 ? (
              <p className="rounded-lg border border-dashed px-3 py-3 text-center text-xs text-muted-foreground">
                Sin skills todavía. Añade la primera abajo.
              </p>
            ) : (
              <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center gap-2 rounded-md border bg-muted/20 px-2 py-1.5"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {skill}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Quitar skill ${skill}`}
                      onClick={() => removeSkill(skill)}
                    >
                      <XIcon className="text-muted-foreground" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-2">
              <Input
                value={skillName}
                onChange={(event) => setSkillName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSkill();
                  }
                }}
                list="skill-suggestions"
                placeholder="Nueva skill (ej. Caja)"
                autoComplete="off"
                className="h-8"
              />
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Añadir skill"
                onClick={addSkill}
                disabled={!skillName.trim()}
              >
                <PlusIcon />
              </Button>
            </div>

            <datalist id="skill-suggestions">
              {SKILL_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </div>
        </div>

        <DialogFooter className="items-center sm:justify-between">
          <span className="text-xs text-muted-foreground">
            {worker
              ? "Los cambios se guardan al instante"
              : "Se añadirá al equipo"}
          </span>
          <Button size="sm" onClick={handleSubmit} disabled={!name.trim()}>
            {worker ? "Guardar cambios" : "Añadir al equipo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
