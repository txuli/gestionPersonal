import ScheduleBoard from "@/app/components/schedule/schedule-board";
import { requireSession } from "@/lib/session";

// La página depende de la sesión: se permite bloquear hasta tenerla.
export const instant = false;

export default async function Home() {
  await requireSession();

  return <ScheduleBoard />;
}
