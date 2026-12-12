"use client";

import * as React from "react";
import { menuDelUsuario, puedeAbrirRuta } from "@/config";
import { useSession } from "@/features/auth";
import { usePermisos } from "@/features/permisos/use-permisos";

function useOpcionesDelMenu() {
  const { data: session } = useSession();
  const gestionarAvisos = usePermisos()("permiso.institucion.avisos_portal");
  const rolActivo = session?.user.activeRoleName ?? session?.user.roles?.[0] ?? "";
  const rutasAsignadas = session?.user.menuRoutes;
  const menuRoutes = React.useMemo(
    () => (gestionarAvisos ? [...(rutasAsignadas ?? []), "/admin/institucion"] : rutasAsignadas),
    [gestionarAvisos, rutasAsignadas],
  );

  return {
    esAdministrador: rolActivo === "Administrador",
    menuRoutes,
    tieneSesion: Boolean(session?.user),
  };
}

/** Secciones del menú que corresponden al rol activo. */
export function useMenuSecciones() {
  const { esAdministrador, menuRoutes } = useOpcionesDelMenu();
  return React.useMemo(
    () => menuDelUsuario({ esAdministrador, menuRoutes }),
    [esAdministrador, menuRoutes],
  );
}

/** Si el rol activo puede abrir la dirección indicada. Sin sesión cargada no decide nada. */
export function useRutaPermitida(pathname: string): boolean {
  const { tieneSesion, esAdministrador, menuRoutes } = useOpcionesDelMenu();
  return !tieneSesion || puedeAbrirRuta(pathname, { esAdministrador, menuRoutes });
}
