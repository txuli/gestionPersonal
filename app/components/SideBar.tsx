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

type SideBarProps = {
  user: {
    name: string;
    email: string;
    role?: string | null;
  };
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

const adminNavItem: NavItem = {
  icon: "shield",
  title: "Usuarios",
  description: "Cuentas y accesos",
  href: "/usuarios",
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  user: "Equipo",
  staff: "Equipo",
};

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "?";
}

export default function SideBar({ user }: SideBarProps) {
  const pathname = usePathname();
  const items =
    user.role === "admin" ? [...navItems, adminNavItem] : navItems;

  return (
    <aside className="flex h-screen w-1/6 min-w-56 shrink-0 flex-col justify-between gap-4 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
      <nav className="flex flex-col gap-1" aria-label="Navegación principal">
        <p className="px-2 pt-1 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Secciones
        </p>

        {items.map((item) => (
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

      <ProfileCard
        name={user.name}
        email={user.email}
        role={ROLE_LABELS[user.role ?? "staff"] ?? "Equipo"}
        initials={getInitials(user.name)}
      />
    </aside>
  );
}
