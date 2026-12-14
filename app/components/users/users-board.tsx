"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  EllipsisIcon,
  LoaderCircleIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShieldMinusIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { initials } from "@/lib/scheduler/date";

export type PanelUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

type UsersBoardProps = {
  users: PanelUser[];
  currentUserId: string;
};

const ERROR_MESSAGES: Record<string, string> = {
  USER_ALREADY_EXISTS: "Ya existe una cuenta con ese email.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Ya existe una cuenta con ese email.",
  PASSWORD_TOO_SHORT: "La contraseña debe tener al menos 8 caracteres.",
  INVALID_EMAIL: "El email no es válido.",
};

function roleLabel(role: string) {
  return role === "admin" ? "Administrador" : "Equipo";
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function UsersBoard({ users, currentUserId }: UsersBoardProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [makeAdmin, setMakeAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const admins = users.filter((user) => user.role === "admin").length;

  function openDialog() {
    setError(null);
    setMakeAdmin(false);
    setOpen(true);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);

    const { error: createError } = await authClient.admin.createUser({
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      role: makeAdmin ? "admin" : "user",
    });

    if (createError) {
      setError(
        (createError.code && ERROR_MESSAGES[createError.code]) ||
          createError.message ||
          "No se pudo crear la cuenta.",
      );
      setPending(false);
      return;
    }

    setPending(false);
    setOpen(false);
    router.refresh();
  }

  async function toggleRole(user: PanelUser) {
    setBusyId(user.id);

    await authClient.admin.setRole({
      userId: user.id,
      role: user.role === "admin" ? "user" : "admin",
    });

    setBusyId(null);
    router.refresh();
  }

  return (
    <main className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-4xl flex-col gap-5 p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Administración
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Usuarios
            </h1>
            <p className="text-sm text-muted-foreground">
              Cuentas con acceso al panel. El registro público está desactivado.
            </p>
          </div>

          <Button size="sm" onClick={openDialog}>
            <PlusIcon />
            Nuevo usuario
          </Button>
        </header>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Cuentas</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {users.length}
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Administradores</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{admins}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs text-muted-foreground">Equipo</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {users.length - admins}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-medium">Cuentas</p>
            <p className="text-xs text-muted-foreground">
              {users.length} en total
            </p>
          </div>

          {users.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Todavía no hay cuentas.
            </p>
          ) : (
            <ul className="divide-y">
              {users.map((user) => {
                const isSelf = user.id === currentUserId;

                return (
                  <li key={user.id} className="flex items-center gap-3 px-4 py-3">
                    <Avatar>
                      <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                        {user.name}
                        {isSelf && (
                          <Badge variant="outline" className="text-[10px]">
                            Tú
                          </Badge>
                        )}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>

                    <span className="hidden text-xs text-muted-foreground sm:block">
                      {formatDate(user.createdAt)}
                    </span>

                    <Badge
                      variant={user.role === "admin" ? "default" : "secondary"}
                    >
                      {roleLabel(user.role)}
                    </Badge>

                    {isSelf ? (
                      <span className="size-7 shrink-0" aria-hidden />
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={busyId === user.id}
                            />
                          }
                          aria-label={`Opciones de ${user.name}`}
                        >
                          {busyId === user.id ? (
                            <LoaderCircleIcon className="animate-spin" />
                          ) : (
                            <EllipsisIcon />
                          )}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => toggleRole(user)}>
                            {user.role === "admin" ? (
                              <ShieldMinusIcon />
                            ) : (
                              <ShieldCheckIcon />
                            )}
                            {user.role === "admin"
                              ? "Quitar administrador"
                              : "Hacer administrador"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo usuario</DialogTitle>
            <DialogDescription>
              Crea una cuenta interna. La persona podrá iniciar sesión con este
              email y contraseña.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-user-name">Nombre</Label>
              <Input
                id="new-user-name"
                name="name"
                placeholder="Ana García"
                required
                minLength={2}
                maxLength={80}
                autoComplete="off"
                disabled={pending}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-user-email">Email</Label>
              <Input
                id="new-user-email"
                name="email"
                type="email"
                placeholder="ana@empresa.com"
                required
                autoComplete="off"
                disabled={pending}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="new-user-password">Contraseña temporal</Label>
              <Input
                id="new-user-password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={pending}
              />
              <p className="text-xs text-muted-foreground">
                Mínimo 8 caracteres. Compártela con la persona por un canal
                seguro.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="new-user-admin"
                checked={makeAdmin}
                onCheckedChange={(checked) => setMakeAdmin(Boolean(checked))}
                disabled={pending}
              />
              <Label htmlFor="new-user-admin" className="font-normal">
                Dar permisos de administrador
              </Label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {error}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={pending}>
                {pending && <LoaderCircleIcon className="animate-spin" />}
                Crear cuenta
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
