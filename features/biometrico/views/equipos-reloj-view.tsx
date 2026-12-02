"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermisos } from "@/features/permisos/use-permisos";
import { EquiposAgenteTable } from "../components/equipos-agente-table";

export function EquiposRelojView() {
  const tienePermiso = usePermisos();

  if (!tienePermiso("permiso.biometrico.equipos")) {
    return (
      <p className="text-muted-foreground text-sm">
        No tienes permiso para aprobar los equipos del reloj.
      </p>
    );
  }

  return (
    <Card className="border-border/60 bg-card rounded-2xl shadow-xs">
      <CardHeader className="border-border/40 border-b pb-4">
        <CardTitle className="text-base font-bold">Equipos del programa del reloj</CardTitle>
        <CardDescription className="text-xs">
          Cuando el programa del reloj se conecta por primera vez desde una computadora, la
          solicitud queda <strong>pendiente</strong> y no envía marcas hasta que un administrador la
          apruebe aquí.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <EquiposAgenteTable />
      </CardContent>
    </Card>
  );
}
