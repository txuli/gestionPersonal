import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { createPool } from "mysql2/promise";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "Falta la variable DATABASE_URL. Copia .env.example a .env y configúrala.",
  );
}

const url = new URL(databaseUrl);

/**
 * Pool de MySQL usado por Better Auth a través del adaptador Kysely.
 * `timezone: "Z"` fuerza UTC para que las fechas de sesión sean consistentes.
 */
const pool = createPool({
  host: url.hostname,
  port: url.port ? Number(url.port) : 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ""),
  timezone: "Z",
  connectionLimit: 10,
});

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: pool,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // El registro público está cerrado: las cuentas las crea un administrador
    // desde /usuarios o con el CLI (create-admin).
    disableSignUp: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  // Debe ser siempre el último plugin: adapta las cookies a Next.js cuando
  // se usa la API de servidor (server actions / route handlers).
  plugins: [admin(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
