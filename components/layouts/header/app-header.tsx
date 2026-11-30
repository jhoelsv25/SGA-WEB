"use client";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { HeaderNotificationBell } from "@/features/notificaciones";
import { HeaderSesionDocente } from "@/features/sesiones";
import { HeaderAcademicYearSelect } from "./header-academic-year";
import { HeaderBimestre } from "./header-bimestre";
import { HeaderLiveClock } from "./header-live-clock";
import { HeaderSearch } from "./header-search";
import { HeaderUserMenu } from "./header-user-menu";
import type { UserProfileData } from "../sidebar/nav-user";
import { useMenuSecciones } from "../sidebar/use-menu-secciones";

export function AppHeader({ user }: { user?: UserProfileData }) {
  const sections = useMenuSecciones();

  return (
    <header
      data-barra-superior
      className="border-border/60 bg-card dark:bg-background sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-1 border-b px-2 transition-[width,height] ease-linear sm:gap-2 sm:px-3 md:px-4"
    >
      <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1 size-10 shrink-0 sm:size-11" />
        <HeaderSearch sections={sections} />
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
        <HeaderLiveClock />
        <div className="border-primary/40 flex shrink-0 items-center overflow-hidden rounded-full border shadow-xs">
          <HeaderAcademicYearSelect />
          <HeaderBimestre />
        </div>

        <Separator
          orientation="vertical"
          className="mx-1 hidden data-[orientation=vertical]:h-4 sm:block"
        />

        <HeaderSesionDocente />
        <HeaderNotificationBell />
        <ThemeToggle />
        <HeaderUserMenu user={user} />
      </div>
    </header>
  );
}
