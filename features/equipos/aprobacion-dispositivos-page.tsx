"use client";

import * as React from "react";
import { RefreshIcon, ShieldCheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TarjetaKiosko } from "./components/tarjeta-kiosko";
import { PageHeader } from "@/components/common/page-header";
import { SelectOption } from "@/components/common/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useEquiposQuery,
  useResolverSolicitudKioskoMutation,
  useSolicitudesKioskoQuery,
} from "./hooks";
import type { SolicitudKiosko } from "./types";
import { nombreDeSolicitud } from "./utils";
import { AccesoNoPermitido } from "@/components/common/acceso-no-permitido";
import { esSinPermiso } from "@/lib/sin-permiso";

export function AprobacionDispositivosPage() {
  const solicitudes = useSolicitudesKioskoQuery();
  const equiposQuery = useEquiposQuery();
  const equipos = equiposQuery.data ?? [];
  const resolver = useResolverSolicitudKioskoMutation();

  const [porAprobar, setPorAprobar] = React.useState<SolicitudKiosko | null>(null);
  const [equipoId, setEquipoId] = React.useState("");
  const [nombre, setNombre] = React.useState("");
  const [porRenombrar, setPorRenombrar] = React.useState<SolicitudKiosko | null>(null);
  const [porRevocar, setPorRevocar] = React.useState<SolicitudKiosko | null>(null);

  const opciones = equipos
    .filter((e) => e.activo)
    .map((e) => ({ value: e.id, label: `${e.nombre} (${e.ubicacion})` }));
  const equipoElegido = equipos.find((e) => e.id === equipoId);
  // Primero las que funcionan y las que esperan aprobación
  const filas = [...(solicitudes.data ?? [])].sort(
    (a, b) => Number(b.vigente) - Number(a.vigente) || a.estado - b.estado || a.numero - b.numero,
  );
  const actualizando = solicitudes.isFetching || equiposQuery.isFetching;

  const actualizar = () => {
    void solicitudes.refetch();
    void equiposQuery.refetch();
  };

  const abrir = (solicitud: SolicitudKiosko) => {
    setEquipoId("");
    setNombre(solicitud.nombre ?? "");
    setPorAprobar(solicitud);
  };

  const guardarNombre = () => {
    if (!porRenombrar || !nombre.trim()) return;
    resolver.mutate(
      { tipo: "renombrar", id: porRenombrar.id, nombre: nombre.trim() },
      { onSuccess: () => setPorRenombrar(null) },
    );
  };

  const aprobar = () => {
    if (!porAprobar || !equipoId) return;
    resolver.mutate(
      { tipo: "aprobar", id: porAprobar.id, equipoId, nombre: nombre.trim() || undefined },
      { onSuccess: () => setPorAprobar(null) },
    );
  };

  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Aprobación de dispositivos"
        description="Apruebe el kiosko por el número que muestra su pantalla."
        icon={ShieldCheckIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Kiosko" },
          { label: "Aprobación de dispositivos" },
        ]}
        actions={
          <Button variant="outline" onClick={actualizar} disabled={actualizando} className="gap-2">
            <HugeiconsIcon
              icon={RefreshIcon}
              className={actualizando ? "size-4 animate-spin" : "size-4"}
              aria-hidden="true"
            />
            {actualizando ? "Actualizando…" : "Actualizar"}
          </Button>
        }
      />

      {solicitudes.isLoading ? (
        <p className="text-muted-foreground text-sm">Cargando solicitudes…</p>
      ) : esSinPermiso(solicitudes.error) ? (
        <AccesoNoPermitido detalle={solicitudes.error.message} />
      ) : solicitudes.isError ? (
        <div className="space-y-2" role="alert">
          <p className="text-destructive text-sm">No se pudieron cargar las solicitudes.</p>
          <Button variant="outline" size="sm" onClick={() => void solicitudes.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : filas.length === 0 ? (
        <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
          No hay solicitudes. Abra la pantalla /kiosko en el equipo que quiere aprobar.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filas.map((s) => (
            <TarjetaKiosko
              key={s.id}
              solicitud={s}
              ocupado={resolver.isPending}
              onAprobar={() => abrir(s)}
              onRechazar={() => resolver.mutate({ tipo: "rechazar", id: s.id })}
              onRenombrar={() => {
                setNombre(s.nombre ?? "");
                setPorRenombrar(s);
              }}
              onRevocar={() => setPorRevocar(s)}
            />
          ))}
        </ul>
      )}

      <Dialog
        open={porAprobar !== null}
        onOpenChange={(abierto) => !abierto && setPorAprobar(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Aprobar {porAprobar && nombreDeSolicitud(porAprobar.numero)}</DialogTitle>
            <DialogDescription>
              Código de verificación: {porAprobar?.codigo}. Elija a qué kiosko corresponde. Si no
              está en la lista, regístrelo primero en Equipos autorizados.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="nombre-al-aprobar">Nombre del kiosko (opcional)</Label>
            <Input
              id="nombre-al-aprobar"
              value={nombre}
              maxLength={100}
              placeholder="Ej. PC puerta principal"
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>
          <SelectOption
            value={equipoId}
            onSelect={setEquipoId}
            options={opciones}
            placeholder="Seleccione el kiosko"
          />
          {equipoElegido?.autorizado && (
            <p className="text-warning-text text-xs">
              Este kiosko ya está autorizado. Si aprueba, el navegador anterior dejará de funcionar.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPorAprobar(null)}>
              Cancelar
            </Button>
            <Button onClick={aprobar} disabled={!equipoId || resolver.isPending}>
              {resolver.isPending ? "Aprobando…" : "Aprobar dispositivo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={porRenombrar !== null}
        onOpenChange={(abierto) => !abierto && setPorRenombrar(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nombre del kiosko</DialogTitle>
            <DialogDescription>Código de verificación: {porRenombrar?.codigo}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              guardarNombre();
            }}
          >
            <Input
              aria-label="Nombre del kiosko"
              value={nombre}
              maxLength={100}
              placeholder="Ej. PC puerta principal"
              onChange={(e) => setNombre(e.target.value)}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPorRenombrar(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!nombre.trim() || resolver.isPending}>
                Guardar nombre
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={porRevocar !== null}
        onOpenChange={(abierto) => !abierto && setPorRevocar(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              ¿Revocar {porRevocar && (porRevocar.nombre ?? nombreDeSolicitud(porRevocar.numero))}?
            </DialogTitle>
            <DialogDescription>
              La computadora dejará de funcionar como kiosko de inmediato. Podrá aprobarla de nuevo.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPorRevocar(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={resolver.isPending}
              onClick={() =>
                porRevocar &&
                resolver.mutate(
                  { tipo: "revocar", id: porRevocar.id },
                  { onSuccess: () => setPorRevocar(null) },
                )
              }
            >
              Revocar kiosko
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
