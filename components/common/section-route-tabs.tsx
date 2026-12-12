"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { pestanasDelModulo } from "@/config";
import type { NavItem } from "@/config/navigation/types";
import { useSession } from "@/features/auth";
import { cn } from "@/lib/utils";

function IconoPestana({ icon }: { icon: NavItem["icon"] }) {
  const clase = "size-3.5 shrink-0";
  if (typeof icon === "function") {
    const Componente = icon;
    return <Componente className={clase} />;
  }
  if (Array.isArray(icon)) return <HugeiconsIcon icon={icon} className={clase} />;
  return null;
}

/**
 * Pestañas del módulo: el menú lateral muestra una sola entrada por grupo y las demás opciones del grupo
 * se abren desde aquí. Se arman del mismo árbol del menú, con los permisos del rol activo.
 */
export function TabsDelModulo({ className }: { className?: string }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const rolActivo = session?.user.activeRoleName ?? session?.user.roles?.[0] ?? "";
  const menuRoutes = session?.user.menuRoutes;

  const tabs = React.useMemo(
    () =>
      pestanasDelModulo(pathname, { esAdministrador: rolActivo === "Administrador", menuRoutes }),
    [pathname, rolActivo, menuRoutes],
  );
  if (tabs.length <= 1) return null;

  // Gana la pestaña más específica: «Planificaciones» cuelga de la ruta de «Seguimiento».
  const rutasDe = (t: NavItem) => [t.link, ...(t.rutasIncluidas ?? [])];
  const coincidencia = (t: NavItem) =>
    Math.max(
      0,
      ...rutasDe(t)
        .filter((r) => pathname === r || pathname.startsWith(`${r}/`))
        .map((r) => r.length),
    );
  const mejor = Math.max(...tabs.map(coincidencia));

  return (
    <nav
      aria-label="Secciones del módulo"
      className={cn(
        "border-border/70 bg-card dark:bg-muted/30 mb-4 flex flex-wrap items-center gap-1 rounded-2xl border p-1.5",
        className,
      )}
    >
      {tabs.map((tab) => {
        const activa = mejor > 0 && coincidencia(tab) === mejor;
        return (
          <Link
            key={tab.id}
            href={tab.link}
            aria-current={activa ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors",
              activa
                ? "bg-primary text-primary-foreground dark:bg-background dark:text-primary dark:border-border/60 font-semibold shadow-2xs dark:border"
                : "text-muted-foreground hover:bg-muted dark:hover:bg-background/60 hover:text-foreground",
            )}
          >
            <IconoPestana icon={tab.icon} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
