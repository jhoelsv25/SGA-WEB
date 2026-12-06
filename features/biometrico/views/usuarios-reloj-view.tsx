"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable, DataTablePagination } from "@/components/common/data-table";
import { SelectOption } from "@/components/common/select";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePermisos } from "@/features/permisos/use-permisos";
import { BuscarPersonaModal } from "@/features/personas/components/modals/buscar-persona-modal";
import type { Persona } from "@/features/personas/types/personas.types";
import { formatDateTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { PersonasSinCodigoModal } from "../components/personas-sin-codigo-modal";
import { ESTADOS_USUARIO_RELOJ, OPCIONES_FILTRO_ESTADO_USUARIO } from "../consts";
import {
  useAsignarCodigoBiometrico,
  useResumenUsuariosReloj,
  useSincronizacionesReloj,
  useUsuariosReloj,
} from "../hooks";
import type { FiltroEstadoUsuarioReloj, UsuarioReloj } from "../types";

const LIMITE = 25;

const porcentaje = (p: number | null) => (p === null ? "-" : `${Math.round(p * 100)} %`);

interface TarjetaProps {
  titulo: string;
  valor: number | undefined;
  detalle: string;
  tono: "warning" | "danger" | "neutral" | "info";
  activa?: boolean;
  onClick: () => void;
}

const BORDE_TONO: Record<TarjetaProps["tono"], string> = {
  warning: "border-warning/40",
  danger: "border-destructive/40",
  neutral: "border-border/60",
  info: "border-info/40",
};

function Tarjeta({ titulo, valor, detalle, tono, activa, onClick }: TarjetaProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        "bg-card hover:bg-muted/40 rounded-2xl border p-4 text-left shadow-xs transition-colors",
        BORDE_TONO[tono],
        activa && "ring-primary/40 ring-2",
      )}
    >
      <span className="text-muted-foreground block text-xs font-medium">{titulo}</span>
      <span className="block text-3xl font-bold tabular-nums">{valor ?? "–"}</span>
      <span className="text-muted-foreground block text-xs">{detalle}</span>
    </button>
  );
}

/** Usuarios que tiene el reloj frente a las personas del SGA: asignar códigos y revisar los que no coinciden. */
export function UsuariosRelojView() {
  const tienePermiso = usePermisos();
  const puede = tienePermiso("permiso.biometrico.usuarios");
  const puedeAsignar = tienePermiso("permiso.biometrico.codigos");

  const [relojSerie, setRelojSerie] = React.useState<string | undefined>();
  const [estado, setEstado] = React.useState<FiltroEstadoUsuarioReloj>("todos");
  const [texto, setTexto] = React.useState("");
  const [busqueda, setBusqueda] = React.useState("");
  const [pagina, setPagina] = React.useState(1);
  const [verSinCodigo, setVerSinCodigo] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setBusqueda(texto.trim());
      setPagina(1);
    }, 400);
    return () => clearTimeout(t);
  }, [texto]);

  const relojes = useSincronizacionesReloj();
  const resumen = useResumenUsuariosReloj(relojSerie, puede);
  const usuarios = useUsuariosReloj(
    { relojSerie, estado, busqueda: busqueda || undefined, pagina, limite: LIMITE },
    puede,
  );
  const asignar = useAsignarCodigoBiometrico();

  const [porAsignar, setPorAsignar] = React.useState<UsuarioReloj | null>(null);
  const [personaElegida, setPersonaElegida] = React.useState<Persona | null>(null);

  const elegirEstado = (siguiente: FiltroEstadoUsuarioReloj) => {
    setEstado((actual) => (actual === siguiente ? "todos" : siguiente));
    setPagina(1);
  };

  const columns = React.useMemo<ColumnDef<UsuarioReloj>[]>(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => (
          <div>
            <span className="font-mono text-sm font-semibold">{row.original.codigo}</span>
            {row.original.relojSerie && (
              <div className="text-muted-foreground text-xs">{row.original.relojSerie}</div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "nombreReloj",
        header: "Nombre en el reloj",
        cell: ({ row }) => (
          <div className="text-sm">
            {row.original.nombreReloj ?? <span className="text-muted-foreground">-</span>}
            {row.original.privilegio === 3 && (
              <StatusBadge tone="brand" size="sm" className="ml-2">
                Administrador del reloj
              </StatusBadge>
            )}
          </div>
        ),
      },
      {
        id: "persona",
        header: "Persona en el SGA",
        cell: ({ row }) => {
          const { persona, estado: est, nombreReloj } = row.original;
          if (!persona) return <span className="text-muted-foreground text-xs">Sin persona</span>;
          const tipo =
            persona.tipo === "docente"
              ? "Docente"
              : persona.tipo === "administrativo"
                ? "Administrativo"
                : "Otra persona";
          if (est === "no_coincide") {
            // Ambos nombres lado a lado para revisarlos
            return (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block">En el reloj</span>
                  <span className="font-medium">{nombreReloj ?? "-"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">En el SGA ({tipo})</span>
                  <span className="font-medium">{persona.nombreCompleto}</span>
                </div>
              </div>
            );
          }
          return (
            <div className="text-sm">
              <span className="font-medium">{persona.nombreCompleto}</span>
              <span className="text-muted-foreground block text-xs">{tipo}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "estado",
        header: "Estado",
        cell: ({ row }) => {
          const e = ESTADOS_USUARIO_RELOJ[row.original.estado];
          return (
            <StatusBadge tone={e.tono} dot size="sm">
              {e.etiqueta}
            </StatusBadge>
          );
        },
      },
      {
        accessorKey: "puntajeNombre",
        header: "Coincidencia",
        cell: ({ row }) => (
          <span className="text-xs tabular-nums">{porcentaje(row.original.puntajeNombre)}</span>
        ),
      },
      {
        id: "acciones",
        cell: ({ row }) =>
          puedeAsignar && row.original.estado === "sin_persona" ? (
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setPorAsignar(row.original)}>
                Asignar a una persona
              </Button>
            </div>
          ) : null,
      },
    ],
    [puedeAsignar],
  );

  if (!puede) {
    return (
      <p className="text-muted-foreground text-sm">
        No tienes permiso para ver los usuarios del reloj.
      </p>
    );
  }

  const opcionesReloj = (relojes.data ?? []).map((r) => ({
    value: r.relojSerie,
    label: r.equipo ? `${r.relojSerie} (${r.equipo})` : r.relojSerie,
  }));
  const r = resumen.data;
  const hayFiltros = Boolean(relojSerie || busqueda || estado !== "todos");
  const sinFoto = r !== undefined && r.totalUsuarios === 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta
          titulo="Sin persona"
          valor={r?.sinPersona}
          detalle="Usuarios del reloj sin persona en el SGA"
          tono="warning"
          activa={estado === "sin_persona"}
          onClick={() => elegirEstado("sin_persona")}
        />
        <Tarjeta
          titulo="No coinciden"
          valor={r?.noCoinciden}
          detalle="El nombre del reloj no se parece al de la persona"
          tono="danger"
          activa={estado === "no_coincide"}
          onClick={() => elegirEstado("no_coincide")}
        />
        <Tarjeta
          titulo="Fuera del reloj"
          valor={r?.fueraDelReloj}
          detalle="Estaban y ya no vinieron en la última lectura"
          tono="neutral"
          activa={estado === "fuera_del_reloj"}
          onClick={() => elegirEstado("fuera_del_reloj")}
        />
        <Tarjeta
          titulo="Personal sin código"
          valor={r?.personasSinCodigo}
          detalle="Nunca van a marcar: ver quiénes son"
          tono="info"
          onClick={() => setVerSinCodigo(true)}
        />
      </div>

      <Card className="border-border/60 bg-card rounded-2xl shadow-xs">
        <CardHeader className="border-border/40 border-b pb-4">
          <CardTitle className="text-base font-bold">Usuarios del reloj</CardTitle>
          <CardDescription className="text-xs">
            {r?.ultimaLectura
              ? `Última lectura: ${formatDateTime(r.ultimaLectura, "dd/MM/yyyy HH:mm")}. ${r.totalUsuarios} usuario(s), ${r.coinciden} coinciden con su persona${r.personasSinReloj > 0 ? ` y ${r.personasSinReloj} persona(s) con código no están en el reloj` : ""}.`
              : "El programa del reloj solo lee: las altas y bajas se hacen en el propio reloj."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {opcionesReloj.length > 1 && (
              <div className="space-y-1">
                <Label className="text-xs">Reloj</Label>
                <SelectOption
                  options={opcionesReloj}
                  value={relojSerie}
                  onSelect={(valor) => {
                    setRelojSerie(valor || undefined);
                    setPagina(1);
                  }}
                  placeholder="Todos los relojes"
                  clearable
                />
              </div>
            )}
            <div className="space-y-1">
              <Label className="text-xs">Estado</Label>
              <SelectOption
                options={[...OPCIONES_FILTRO_ESTADO_USUARIO]}
                value={estado}
                onSelect={(valor) => {
                  setEstado((valor || "todos") as FiltroEstadoUsuarioReloj);
                  setPagina(1);
                }}
                placeholder="Todos"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ur-busqueda" className="text-xs">
                Buscar
              </Label>
              <Input
                id="ur-busqueda"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Código, nombre o documento"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={usuarios.data?.datos ?? []}
            isLoading={usuarios.isLoading}
            isError={usuarios.isError}
            error={usuarios.error}
            onRetry={() => void usuarios.refetch()}
            pagination={false}
            hasActiveFilters={hayFiltros}
            caption="Usuarios del reloj"
            emptyState={{
              title: sinFoto
                ? "El reloj aún no envió sus usuarios"
                : "No hay usuarios con estos filtros",
              description: sinFoto
                ? "Cuando el programa del reloj sincronice, aquí aparecerán sus usuarios."
                : "Prueba con otro estado o con otra búsqueda.",
            }}
          />
          <DataTablePagination
            page={usuarios.data?.pagina ?? 1}
            totalPages={usuarios.data?.totalPaginas ?? 1}
            total={usuarios.data?.total ?? 0}
            onFirstPage={() => setPagina(1)}
            onPreviousPage={() => setPagina((p) => Math.max(1, p - 1))}
            onNextPage={() => setPagina((p) => p + 1)}
            onLastPage={() => setPagina(usuarios.data?.totalPaginas ?? 1)}
          />
        </CardContent>
      </Card>

      {porAsignar && !personaElegida && (
        <BuscarPersonaModal
          open
          onOpenChange={(abierto) => {
            if (!abierto) setPorAsignar(null);
          }}
          destino="cualquiera"
          terminoInicial={porAsignar.nombreReloj ?? ""}
          onSeleccionar={setPersonaElegida}
        />
      )}

      <ConfirmDialog
        open={Boolean(porAsignar && personaElegida)}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setPersonaElegida(null);
            setPorAsignar(null);
          }
        }}
        title="Asignar el código"
        description={
          porAsignar && personaElegida
            ? `El código ${porAsignar.codigo} del reloj (${porAsignar.nombreReloj ?? "sin nombre"}) quedará como código biométrico de ${personaElegida.nombreCompleto}.`
            : ""
        }
        confirmText="Sí, asignar"
        isLoading={asignar.isPending}
        onConfirm={() => {
          if (!porAsignar || !personaElegida) return;
          asignar.mutate(
            { personaId: personaElegida.id, codigo: porAsignar.codigo },
            {
              onSuccess: () => {
                setPersonaElegida(null);
                setPorAsignar(null);
              },
            },
          );
        }}
      />

      <PersonasSinCodigoModal open={verSinCodigo} onOpenChange={setVerSinCodigo} />
    </div>
  );
}
