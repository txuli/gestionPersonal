"use client";

import { usePathname } from "next/navigation";

import NavCard, { type NavIconName } from "./nav-card";
import ProfileCard from "./profile-card";

type NavItem = {
  icon: NavIconName;
  title: string;
  description: string;
  href: string;
};

const navItems: NavItem[] = [
  {
    icon: "home",
    title: "Turnos",
    description: "Calendario mensual",
    href: "/",
  },
  {
    icon: "users",
    title: "Personal",
    description: "Equipo y skills",
    href: "/personal",
  },
];

export default function SideBar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-1/6 min-w-56 shrink-0 flex-col justify-between gap-4 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
      <nav className="flex flex-col gap-1" aria-label="Navegación principal">
        <p className="px-2 pt-1 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Secciones
        </p>

        {navItems.map((item) => (
          <NavCard
            key={item.href}
            {...item}
            active={
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
            }
          />
        ))}
      </nav>

      <ProfileCard name="Asier" role="Cuenta personal" initials="A" />
    </aside>
  );
}
