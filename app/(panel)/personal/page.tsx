import PersonnelBoard from "@/app/components/personnel/personnel-board";
import { requireSession } from "@/lib/session";

export const instant = false;

export default async function PersonnelPage() {
  await requireSession();

  return <PersonnelBoard />;
}
