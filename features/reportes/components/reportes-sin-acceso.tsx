"use client";

import { AccesoNoPermitido } from "@/components/common/acceso-no-permitido";

export function ReportesSinAcceso() {
  return (
    <AccesoNoPermitido detalle="Los reportes institucionales son de Dirección, Secretaría y Administración. Sus reportes propios están en las opciones asignadas a su rol." />
  );
}
