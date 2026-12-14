import type { ReactNode } from "react";

import SideBar from "@/app/components/SideBar";
import { SchedulerProvider } from "@/app/components/schedule/scheduler-provider";
import { requireSession } from "@/lib/session";

// El panel depende de la sesión y no puede prerenderizarse: se permite que la
// navegación espere al render en servidor (Cache Components).
export const instant = false;

export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireSession();

  return (
    <SchedulerProvider>
      <div className="flex h-screen overflow-hidden">
        <SideBar
          user={{
            name: session.user.name,
            email: session.user.email,
            role: session.user.role,
          }}
        />
        {children}
      </div>
    </SchedulerProvider>
  );
}
