import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

/**
 * Cliente de Better Auth para componentes de React.
 * Al servirse desde el mismo origen no hace falta indicar baseURL.
 * `adminClient` expone las operaciones de gestión de usuarios (solo para
 * sesiones con rol admin; el servidor las valida igualmente).
 */
export const authClient = createAuthClient({
  plugins: [adminClient()],
});

export const { signIn, signOut, useSession } = authClient;
