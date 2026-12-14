import Link from "next/link";
import { HouseIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const icons = {
  home: HouseIcon,
  users: UsersIcon,
  shield: ShieldCheckIcon,
} satisfies Record<string, LucideIcon>;

export type NavIconName = keyof typeof icons;

type NavCardProps = {
  icon: NavIconName;
  title: string;
  description: string;
  href: string;
  active?: boolean;
};

export default function NavCard({
  icon,
  title,
  description,
  href,
  active = false,
}: NavCardProps) {
  const Icon = icons[icon];

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        buttonVariants({ variant: active ? "secondary" : "ghost" }),
        "h-auto w-full justify-start gap-2.5 px-2.5 py-2 text-left whitespace-normal"
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-md",
          active
            ? "bg-foreground/10 text-foreground"
            : "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-3.5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm leading-5 font-medium">
          {title}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </Link>
  );
}
