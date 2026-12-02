"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable, DataTablePagination } from "@/components/common/data-table";
import { DataTableColumnHeader } from "@/components/common/data-table/data-table-column-header";
import { SelectOption } from "@/components/common/select";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePermisos } from "@/features/permisos/use-permisos";
import { BuscarPersonaModal } from "@/features/personas/components/modals/buscar-persona-modal";
import type { Persona } from "@/features/personas/types/personas.types";
import { formatDateTime } from "@/lib/formatters";
import { CodigoBiometricoModal } from "../components/codigo-biometrico-modal";
import { FRAGMENTO_MOTIVO_SIN_PERSONA } from "../consts";
import {
  useDescartarMarcas,
  useMarcasRechazadas,
  useReprocesarMarcas,
  useResumenMarcasRechazadas,
} from "../hooks";
import type { MarcaRechazada } from "../types";

const LIMITE = 25;
const esSinPersona = (marca: MarcaRechazada) =>
  Boolean(marca.motivo?.toLowerCase().includes(FRAGMENTO_MOTIVO_SIN_PERSONA));

/** Marcas del reloj que no se convirtieron en asistencia: verlas, asignar el código y reprocesar, o descartarlas. */
export function MarcasRechazadasView() {
  const tienePermiso = usePermisos();
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [motivo, setMotivo] = React.useState<string | undefined>();
  const [codigoTexto, setCodigoTexto] = React.useState("");
  const [codigo, setCodigo] = React.useState("");
  const [pagina, setPagina] = React.useState(1);
  const [seleccion, setSeleccion] = React.useState<Set<string>>(new Set());

  // Espera a que se deje de escribir antes de consultar
  React.useEffect(() => {
    const t = setTimeout(() => {
      setCodigo(codigoTexto.trim());
      setPagina(1);
    }, 400);
    return () => clearTimeout(t);
  }, [codigoTexto]);

  const rango = React.useMemo(
    () => ({ desde: desde || undefined, hasta: hasta || undefined }),
    [desde, hasta],
  );
  const resumen = useResumenMarcasRechazadas(rango);
  const marcas = useMarcasRechazadas({
    ...rango,
    motivo,
    codigo: codigo || undefined,
    pagina,
    limite: LIMITE,
  });
  const reprocesar = useReprocesarMarcas();
  const descartar = useDescartarMarcas();

  const [porAsignar, setPorAsignar] = React.useState<MarcaRechazada | null>(null);
  const [personaElegida, setPersonaElegida] = React.useState<Persona | null>(null);
  const [porDescartar, setPorDescartar] = React.useState<string[] | null>(null);
  const [motivoDescarte, setMotivoDescarte] = React.useState("");

  const datos = React.useMemo(() => marcas.data?.datos ?? [], [marcas.data]);

  const alternar = React.useCallback((id: string, marcada: boolean) => {
    setSeleccion((previa) => {
      const siguiente = new Set(previa);
      if (marcada) siguiente.add(id);
      else siguiente.delete(id);
      return siguiente;
    });
  }, []);

  const columns = React.useMemo<ColumnDef<MarcaRechazada>[]>(
    () => [
      {
        id: "seleccion",
        header: () => (
          <Checkbox
            aria-label="Seleccionar las marcas de esta página"
            checked={datos.length > 0 && datos.every((m) => seleccion.has(m.id))}
            onCheckedChange={(valor) =>
              setSeleccion((previa) => {
                const siguiente = new Set(previa);
                for (const m of datos) {
                  if (valor === true) siguiente.add(m.id);
                  else siguiente.delete(m.id);
                }
                return siguiente;
              })
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Seleccionar la marca ${row.original.codigoUsuario}`}
            checked={seleccion.has(row.original.id)}
            onCheckedChange={(valor) => alternar(row.original.id, valor === true)}
          />
        ),
      },
      {
        accessorKey: "fechaHora",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha y hora" />,
        cell: ({ row }) => (
          <span className="text-xs">
            {formatDateTime(row.original.fechaHora, "dd/MM/yyyy HH:mm:ss")}
          </span>
        ),
      },
      {
        accessorKey: "codigoUsuario",
        header: "Código",
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">{row.original.codigoUsuario}</span>
        ),
      },
      {
        accessorKey: "motivo",
        header: "Motivo",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs">{row.original.motivo ?? "-"}</span>
        ),
      },
      {
        accessorKey: "relojSerie",
        header: "Reloj",
        cell: ({ row }) => (
          <div className="text-xs">
            <div className="font-medium">{row.original.relojSerie}</div>
            <div className="text-muted-foreground">{row.original.equipo ?? "-"}</div>
          </div>
        ),
      },
      {
        id: "acciones",
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            {esSinPersona(row.original) && (
              <Button size="sm" onClick={() => setPorAsignar(row.original)}>
                Asignar a una persona
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setMotivoDescarte("");
                setPorDescartar([row.original.id]);
              }}
            >
              Descartar
            </Button>
          </div>
        ),
      },
    ],
    [datos, seleccion, alternar],
  );

  if (!tienePermiso("permiso.biometrico.marcas")) {
    return (
      <p className="text-muted-foreground text-sm">
        No tienes permiso para ver las marcas rechazadas del reloj.
      </p>
    );
  }

  const opcionesMotivo = (resumen.data?.porMotivo ?? [])
    .filter((m) => m.motivo)
    .map((m) => ({ value: m.motivo as string, label: `${m.motivo} (${m.total})` }));
  const hayFiltros = Boolean(desde || hasta || motivo || codigo);

  return (
    <div className="space-y-6">
      <Card className="border-border/60 bg-card rounded-2xl shadow-xs">
        <CardHeader className="border-border/40 border-b pb-4">
          <CardTitle className="text-base font-bold">Resumen de rechazos</CardTitle>
          <CardDescription className="text-xs">
            {resumen.data
              ? `Del ${formatDateTime(resumen.data.desde, "dd/MM/yyyy")} al ${formatDateTime(resumen.data.hasta, "dd/MM/yyyy")}: ${resumen.data.total} marca(s) rechazada(s). Por defecto, los últimos 7 días.`
              : "Cargando…"}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 pt-4 lg:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Por motivo</p>
            {resumen.data?.porMotivo.length === 0 && (
              <p className="text-muted-foreground text-xs">No hay marcas rechazadas.</p>
            )}
            <ul className="grid gap-2 sm:grid-cols-2">
              {resumen.data?.porMotivo.map((m) => (
                <li key={m.motivo ?? "sin-motivo"}>
                  <button
                    type="button"
                    disabled={!m.motivo}
                    onClick={() => {
                      setMotivo(motivo === m.motivo ? undefined : (m.motivo ?? undefined));
                      setPagina(1);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                      motivo && motivo === m.motivo
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <span className="block text-2xl font-bold">{m.total}</span>
                    <span className="text-muted-foreground">{m.motivo ?? "Sin motivo"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">Códigos con más rechazos</p>
            {resumen.data?.porCodigo.length === 0 && (
              <p className="text-muted-foreground text-xs">No hay códigos con rechazos.</p>
            )}
            <ul className="divide-border/40 divide-y rounded-xl border">
              {resumen.data?.porCodigo.slice(0, 8).map((c) => (
                <li
                  key={c.codigoUsuario}
                  className="flex items-center justify-between gap-2 p-2.5 text-xs"
                >
                  <button
                    type="button"
                    className="font-mono font-semibold underline-offset-2 hover:underline"
                    onClick={() => setCodigoTexto(c.codigoUsuario)}
                  >
                    {c.codigoUsuario}
                  </button>
                  <span className="flex items-center gap-2">
                    {c.sinPersona > 0 && (
                      <StatusBadge tone="warning" size="sm">
                        {c.sinPersona} sin persona
                      </StatusBadge>
                    )}
                    <strong>{c.total}</strong>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card rounded-2xl shadow-xs">
        <CardHeader className="border-border/40 border-b pb-4">
          <CardTitle className="text-base font-bold">Marcas rechazadas</CardTitle>
          <CardDescription className="text-xs">
            Un código «sin persona» se corrige asignándolo a una persona: sus marcas se procesan de
            nuevo con su hora original. Las de prueba se descartan sin borrarse.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="mr-desde" className="text-xs">
                Desde
              </Label>
              <Input
                id="mr-desde"
                type="date"
                value={desde}
                onChange={(e) => {
                  setDesde(e.target.value);
                  setPagina(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="mr-hasta" className="text-xs">
                Hasta
              </Label>
              <Input
                id="mr-hasta"
                type="date"
                value={hasta}
                onChange={(e) => {
                  setHasta(e.target.value);
                  setPagina(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Motivo</Label>
              <SelectOption
                options={opcionesMotivo}
                value={motivo}
                onSelect={(valor) => {
                  setMotivo(valor || undefined);
                  setPagina(1);
                }}
                placeholder="Todos los motivos"
                clearable
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="mr-codigo" className="text-xs">
                Código
              </Label>
              <Input
                id="mr-codigo"
                value={codigoTexto}
                onChange={(e) => setCodigoTexto(e.target.value)}
                placeholder="Ej. 1024"
              />
            </div>
          </div>

          {seleccion.size > 0 && (
            <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-xs">
              <span>
                <strong>{seleccion.size}</strong> marca(s) seleccionada(s)
              </span>
              <span className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSeleccion(new Set())}>
                  Quitar selección
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMotivoDescarte("");
                    setPorDescartar([...seleccion]);
                  }}
                >
                  Descartar seleccionadas
                </Button>
              </span>
            </div>
          )}

          <DataTable
            columns={columns}
            data={datos}
            isLoading={marcas.isLoading}
            isError={marcas.isError}
            error={marcas.error}
            onRetry={() => void marcas.refetch()}
            pagination={false}
            hasActiveFilters={hayFiltros}
            caption="Marcas del reloj rechazadas"
            emptyState={{
              title: "No hay marcas rechazadas",
              description:
                "Con estos filtros, todas las marcas del reloj se convirtieron en asistencia.",
            }}
          />
          <DataTablePagination
            page={marcas.data?.pagina ?? 1}
            totalPages={marcas.data?.totalPaginas ?? 1}
            total={marcas.data?.total ?? 0}
            onFirstPage={() => setPagina(1)}
            onPreviousPage={() => setPagina((p) => Math.max(1, p - 1))}
            onNextPage={() => setPagina((p) => p + 1)}
            onLastPage={() => setPagina(marcas.data?.totalPaginas ?? 1)}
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
          onSeleccionar={setPersonaElegida}
        />
      )}

      <CodigoBiometricoModal
        personaId={personaElegida?.id ?? null}
        nombreCompleto={personaElegida?.nombreCompleto ?? ""}
        codigoInicial={porAsignar?.codigoUsuario}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setPersonaElegida(null);
            setPorAsignar(null);
          }
        }}
        onAsignado={(codigoAsignado) => reprocesar.mutate({ codigoUsuario: codigoAsignado })}
      />

      <ConfirmDialog
        open={porDescartar !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setPorDescartar(null);
        }}
        title="Descartar marcas"
        description={`Se descartarán ${porDescartar?.length ?? 0} marca(s): saldrán de esta lista pero no se borran. Úsalo para las marcas de prueba.`}
        confirmText="Sí, descartar"
        variant="danger"
        isLoading={descartar.isPending}
        onConfirm={() => {
          if (!porDescartar || !motivoDescarte.trim()) return;
          descartar.mutate(
            { ids: porDescartar, motivo: motivoDescarte.trim() },
            {
              onSuccess: () => {
                setSeleccion(new Set());
                setPorDescartar(null);
              },
            },
          );
        }}
      >
        <Textarea
          value={motivoDescarte}
          onChange={(e) => setMotivoDescarte(e.target.value)}
          maxLength={255}
          placeholder="Motivo (obligatorio), por ejemplo: marcas de prueba SIM-###"
          aria-label="Motivo del descarte"
        />
      </ConfirmDialog>
    </div>
  );
}
