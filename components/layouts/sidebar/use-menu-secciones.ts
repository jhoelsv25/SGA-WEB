"use client";

import * as React from "react";
import { menuDelUsuario, puedeAbrirRuta } from "@/config";
import { useSession } from "@/features/auth";

/** Secciones del menú que corresponden al rol activo. */
export function useMenuSecciones() {
  const { data: session } = useSession();
  const rolActivo = session?.user.activeRoleName ?? session?.user.roles?.[0] ?? "";
  const menuRoutes = session?.user.menuRoutes;

  return React.useMemo(
    () => menuDelUsuario({ esAdministrador: rolActivo === "Administrador", menuRoutes }),
    [rolActivo, menuRoutes],
  );
}

/** Si el rol activo puede abrir la dirección indicada. Sin sesión cargada no decide nada. */
export function useRutaPermitida(pathname: string): boolean {
  const { data: session } = useSession();
  if (!session?.user) return true;
  const rolActivo = session.user.activeRoleName ?? session.user.roles?.[0] ?? "";
  return puedeAbrirRuta(pathname, {
    esAdministrador: rolActivo === "Administrador",
    menuRoutes: session.user.menuRoutes,
  });
}
