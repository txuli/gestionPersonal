import { redirect } from "next/navigation";

import AuthForm from "@/app/components/auth/auth-form";
import { getSession } from "@/lib/session";

export const instant = false;

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  const { next } = await searchParams;

  return <AuthForm redirectTo={next} />;
}
