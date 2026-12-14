"use client";

import { useState } from "react";
import { CalendarClockIcon, LoaderCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

type AuthFormProps = {
  redirectTo?: string;
};

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email o contraseña incorrectos.",
  BANNED_USER: "Esta cuenta está bloqueada. Contacta con un administrador.",
  INVALID_EMAIL: "El email no es válido.",
};

function safeRedirect(value?: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  return value;
}

function translateError(error: { code?: string; message?: string }) {
  if (error.code && ERROR_MESSAGES[error.code]) {
    return ERROR_MESSAGES[error.code];
  }

  return error.message ?? "No se pudo iniciar sesión.";
}

export default function AuthForm({ redirectTo }: AuthFormProps) {
  const target = safeRedirect(redirectTo);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const result = await authClient.signIn.email({ email, password });

    if (result.error) {
      setError(translateError(result.error));
      setPending(false);
      return;
    }

    // Navegación completa: garantiza que el servidor lea la nueva cookie de
    // sesión y evita reutilizar el estado del formulario desde la caché.
    window.location.replace(target);
  }

  return (
    <>
      <div className="flex items-center gap-2 text-sm font-medium">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CalendarClockIcon className="size-4" />
        </span>
        Personal Panel
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-lg">Inicia sesión</CardTitle>
          <CardDescription>
            Accede al calendario de turnos y al equipo.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                required
                disabled={pending}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                required
                minLength={8}
                disabled={pending}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={pending} className="w-full">
              {pending && <LoaderCircleIcon className="animate-spin" />}
              {pending ? "Entrando…" : "Entrar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        El acceso se gestiona internamente. Si necesitas una cuenta, pide a un
        administrador que te la cree.
      </p>
    </>
  );
}
