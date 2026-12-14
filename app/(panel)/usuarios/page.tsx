import { headers } from "next/headers";

import UsersBoard from "@/app/components/users/users-board";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export default async function UsersPage() {
  const session = await requireAdmin();

  const { users } = await auth.api.listUsers({
    query: {
      limit: 100,
      sortBy: "createdAt",
      sortDirection: "desc",
    },
    headers: await headers(),
  });

  return (
    <UsersBoard
      currentUserId={session.user.id}
      users={users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? "user",
        createdAt: new Date(user.createdAt).toISOString(),
      }))}
    />
  );
}
