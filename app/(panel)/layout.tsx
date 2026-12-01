import type { ReactNode } from "react";

import SideBar from "@/app/components/SideBar";
import { SchedulerProvider } from "@/app/components/schedule/scheduler-provider";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <SchedulerProvider>
      <div className="flex h-screen overflow-hidden">
        <SideBar />
        {children}
      </div>
    </SchedulerProvider>
  );
}
