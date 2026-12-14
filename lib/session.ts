import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

/**
 * Devuelve la sesión validada contra la base de datos.
 * `connection()` fuerza render por petición: Better Auth usa la hora actual
 * (expiración de la cookie cache) y no puede resolverse en el prerender.
 * Memoizada por render de React para no repetir la consulta.
 */
export const getSession = cache(async () => {
  await connection();

  return auth.api.getSession({ headers: await headers() });
});

/**
 * Igual que getSession, pero redirige a /sign-in cuando no hay sesión.
 * Úsalo en layouts, páginas y server actions que requieran autenticación.
 */
export const requireSession = cache(async () => {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
});

/**
 * Exige una sesión con rol `admin`. Si el usuario está autenticado pero no es
 * administrador se le devuelve al panel.
 */
export const requireAdmin = cache(async () => {
  const session = await requireSession();

  if (session.user.role !== "admin") {
    redirect("/");
  }

  return session;
});
