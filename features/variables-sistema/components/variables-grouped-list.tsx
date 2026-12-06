"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ChevronRightIcon,
  Clock01Icon,
  Edit02Icon,
  SlidersHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { useCatalogo } from "@/features/catalogos";
import { cn } from "@/lib/utils";
import {
  agruparPermisosPorSeccion,
  ETIQUETA_TIPO_VARIABLE,
  MODULO_CONFIG,
  obtenerDependenciaTabla,
  separarLista,
} from "../consts";
import { cleanDescription } from "../utils";
import type { VariableSistema } from "../types";

interface VariablesGroupedListProps {
  variables: VariableSistema[];
  onEdit: (variable: VariableSistema) => void;
  onHistorial: (variable: VariableSistema) => void;
  autoExpandPermisos?: boolean;
}

interface VariableFilaProps {
  variable: VariableSistema;
  onEdit: (variable: VariableSistema) => void;
  onHistorial: (variable: VariableSistema) => void;
  etiquetaMotivo: (codigo: string) => string;
}

function ValorVariable({
  variable,
  etiquetaMotivo,
}: {
  variable: VariableSistema;
  etiquetaMotivo: (codigo: string) => string;
}) {
  const dependencia = obtenerDependenciaTabla(variable);

  if (variable.tipo === "booleano") {
    const activo = variable.valor === "true" || variable.valor === "1";
    return (
      <StatusBadge tone={activo ? "success" : "neutral"} dot size="sm">
        {activo ? "Activado" : "Desactivado"}
      </StatusBadge>
    );
  }

  if (variable.tipo === "lista") {
    const items = separarLista(variable.valor);
    if (items.length === 0) {
      return (
        <span className="text-muted-foreground text-xs italic">Sin valores (desactivado)</span>
      );
    }
    return (
      <div className="flex max-w-sm flex-wrap gap-1.5 md:justify-end">
        {items.map((item) => (
          <Badge key={item} variant="secondary" className="font-medium">
            {dependencia?.tabla === "motivo_justificacion" ? etiquetaMotivo(item) : item}
          </Badge>
        ))}
      </div>
    );
  }

  return (
    <div className="text-left md:text-right">
      <div className="flex items-baseline gap-1.5 md:justify-end">
        {variable.valor.trim() === "" ? (
          <span className="text-muted-foreground text-xs italic">Sin definir</span>
        ) : (
          <span className="text-foreground font-mono text-xl font-bold tracking-tight">
            {variable.valor}
          </span>
        )}
        {variable.unidad && (
          <span className="text-muted-foreground text-xs font-medium">{variable.unidad}</span>
        )}
      </div>
      {variable.valorMinimo !== null && variable.valorMaximo !== null && (
        <p className="text-muted-foreground text-xs">
          Rango: {variable.valorMinimo} a {variable.valorMaximo} {variable.unidad || ""}
        </p>
      )}
    </div>
  );
}

function VariableFila({ variable: v, onEdit, onHistorial, etiquetaMotivo }: VariableFilaProps) {
  const title = cleanDescription(v.descripcion);
  const dependencia = obtenerDependenciaTabla(v);
  const etiquetaTipo = dependencia?.etiqueta ?? ETIQUETA_TIPO_VARIABLE[v.tipo];

  return (
    <div className="hover:bg-muted/15 flex flex-col justify-between gap-4 p-5 transition-colors md:flex-row md:items-center">
      {/* Información principal de la variable */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-foreground text-sm font-semibold">{title}</h4>
          <Badge variant="outline" className="text-muted-foreground text-[11px] font-medium">
            {etiquetaTipo}
          </Badge>
          {!v.editable && (
            <StatusBadge tone="neutral" size="sm">
              Solo lectura
            </StatusBadge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground bg-muted/60 border-border/50 rounded border px-1.5 py-0.5 font-mono text-xs">
            {v.codigo}
          </span>
          {v.motivoCambio && (
            <>
              <span className="text-muted-foreground/60">•</span>
              <span className="text-muted-foreground max-w-xs truncate text-xs italic">
                Motivo: {v.motivoCambio}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Valor actual y acciones */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 md:justify-end">
        <ValorVariable variable={v} etiquetaMotivo={etiquetaMotivo} />

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onHistorial(v)}
            aria-label={`Consultar historial de cambios de ${title}`}
            className="text-muted-foreground hover:text-foreground h-9 px-3 text-xs"
          >
            <HugeiconsIcon icon={Clock01Icon} className="mr-1.5 size-3.5" />
            Historial
          </Button>
          {v.editable && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(v)}
              aria-label={`Editar variable ${title}`}
              className="h-9 gap-1.5 px-3 text-xs font-medium"
            >
              <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
              Editar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PermisosOrganizadosProps {
  items: VariableSistema[];
  autoExpand: boolean;
  onEdit: (variable: VariableSistema) => void;
  onHistorial: (variable: VariableSistema) => void;
  etiquetaMotivo: (codigo: string) => string;
}

function PermisosOrganizados({
  items,
  autoExpand,
  onEdit,
  onHistorial,
  etiquetaMotivo,
}: PermisosOrganizadosProps) {
  const secciones = React.useMemo(() => agruparPermisosPorSeccion(items), [items]);
  const [alternados, setAlternados] = React.useState<Record<string, boolean>>({});
  const expandirPorDefecto = autoExpand || secciones.length <= 2;

  const estaAbierta = (seccion: string) => alternados[seccion] ?? expandirPorDefecto;

  const toggleSeccion = (seccion: string) => {
    setAlternados((prev) => ({
      ...prev,
      [seccion]: !(prev[seccion] ?? expandirPorDefecto),
    }));
  };

  const todasAbiertas = secciones.every((s) => estaAbierta(s.seccion));
  const toggleTodas = () => {
    const siguiente = !todasAbiertas;
    setAlternados(Object.fromEntries(secciones.map((s) => [s.seccion, siguiente])));
  };

  const config = MODULO_CONFIG.permisos;
  const ModuleIcon = config.icon;

  return (
    <div className="bg-card overflow-hidden rounded-xl border shadow-2xs transition-all">
      {/* Header del grupo de permisos */}
      <div className="bg-muted/30 border-border/60 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="border-primary/20 bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl border shadow-2xs">
            <HugeiconsIcon icon={ModuleIcon} className="size-4.5" />
          </div>
          <div>
            <h3 className="text-foreground text-sm font-semibold">{config.label}</h3>
            <p className="text-muted-foreground text-xs">
              {items.length} {items.length === 1 ? "permiso" : "permisos"} en {secciones.length}{" "}
              {secciones.length === 1 ? "sección" : "secciones"}
            </p>
          </div>
        </div>

        {secciones.length > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleTodas}
            className="text-muted-foreground hover:text-foreground h-8 px-2.5 text-xs"
          >
            {todasAbiertas ? "Contraer secciones" : "Expandir secciones"}
          </Button>
        )}
      </div>

      {/* Secciones del menú -> Opciones -> Permisos */}
      <div className="divide-border/60 divide-y">
        {secciones.map((sec) => {
          const abierta = estaAbierta(sec.seccion);
          return (
            <div key={sec.seccion}>
              <button
                type="button"
                onClick={() => toggleSeccion(sec.seccion)}
                aria-expanded={abierta}
                className="hover:bg-muted/30 flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <HugeiconsIcon
                    icon={ChevronRightIcon}
                    className={cn(
                      "text-muted-foreground size-4 shrink-0 transition-transform",
                      abierta && "rotate-90",
                    )}
                  />
                  <span className="text-foreground text-sm font-semibold">{sec.seccion}</span>
                </div>
                <span className="text-muted-foreground text-xs">
                  {sec.opciones.length} {sec.opciones.length === 1 ? "opción" : "opciones"} ·{" "}
                  {sec.total} {sec.total === 1 ? "permiso" : "permisos"}
                </span>
              </button>

              {abierta && (
                <div className="border-border/50 bg-muted/10 border-t">
                  {sec.opciones.map((op) => (
                    <div key={op.opcion} className="border-border/50 border-t first:border-t-0">
                      <div className="bg-muted/30 border-border/40 flex items-center justify-between border-b px-5 py-2 pl-11">
                        <span className="text-foreground/90 text-xs font-semibold tracking-wide uppercase">
                          {op.opcion}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {op.items.length} {op.items.length === 1 ? "permiso" : "permisos"}
                        </span>
                      </div>
                      <div className="bg-card divide-border/60 divide-y">
                        {op.items.map((v) => (
                          <VariableFila
                            key={v.id}
                            variable={v}
                            onEdit={onEdit}
                            onHistorial={onHistorial}
                            etiquetaMotivo={etiquetaMotivo}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VariablesGroupedList({
  variables,
  onEdit,
  onHistorial,
  autoExpandPermisos = false,
}: VariablesGroupedListProps) {
  const tieneMotivos = React.useMemo(
    () => variables.some((v) => v.codigo === "sesion.justificacion_motivos_con_documento"),
    [variables],
  );
  const { etiqueta } = useCatalogo("motivo_justificacion");
  const etiquetaMotivo = React.useCallback(
    (codigo: string) => (tieneMotivos ? etiqueta(codigo) : codigo),
    [tieneMotivos, etiqueta],
  );

  const grouped = React.useMemo(() => {
    const map = new Map<string, VariableSistema[]>();
    for (const v of variables) {
      const list = map.get(v.modulo) || [];
      list.push(v);
      map.set(v.modulo, list);
    }
    return map;
  }, [variables]);

  if (variables.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([modulo, items]) => {
        if (modulo === "permisos") {
          return (
            <PermisosOrganizados
              key={modulo}
              items={items}
              autoExpand={autoExpandPermisos}
              onEdit={onEdit}
              onHistorial={onHistorial}
              etiquetaMotivo={etiquetaMotivo}
            />
          );
        }

        const config = MODULO_CONFIG[modulo] || {
          label: modulo.charAt(0).toUpperCase() + modulo.slice(1),
          icon: SlidersHorizontalIcon,
        };
        const ModuleIcon = config.icon;

        return (
          <div
            key={modulo}
            className="bg-card overflow-hidden rounded-xl border shadow-2xs transition-all"
          >
            {/* Header del grupo de variables */}
            <div className="bg-muted/30 border-border/60 flex items-center justify-between border-b px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="border-primary/20 bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl border shadow-2xs">
                  <HugeiconsIcon icon={ModuleIcon} className="size-4.5" />
                </div>
                <div>
                  <h3 className="text-foreground text-sm font-semibold">{config.label}</h3>
                  <p className="text-muted-foreground text-xs">
                    {items.length} {items.length === 1 ? "parámetro" : "parámetros"}
                  </p>
                </div>
              </div>
            </div>

            {/* Listado de variables dentro del grupo */}
            <div className="divide-border/60 divide-y">
              {items.map((v) => (
                <VariableFila
                  key={v.id}
                  variable={v}
                  onEdit={onEdit}
                  onHistorial={onHistorial}
                  etiquetaMotivo={etiquetaMotivo}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
