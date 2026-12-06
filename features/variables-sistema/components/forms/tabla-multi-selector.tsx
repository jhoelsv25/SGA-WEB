"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SelectOption, type SelectOptionItem } from "@/components/common/select";
import { Spinner } from "@/components/common/spinner";
import { useCatalogo } from "@/features/catalogos";
import { useRolesQuery } from "@/features/roles/hooks/use-roles-query";
import { separarLista, type DependenciaVariable } from "../../consts";

interface TablaMultiSelectorProps {
  dependencia: DependenciaVariable;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

interface SelectorOpcionesProps {
  options: SelectOptionItem<string>[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  permiteVacio: boolean;
  isLoading?: boolean;
  errorMessage?: string | null;
  disabled?: boolean;
}

function SelectorConChips({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  permiteVacio,
  isLoading = false,
  errorMessage = null,
  disabled = false,
}: SelectorOpcionesProps) {
  const seleccionados = React.useMemo(() => separarLista(value), [value]);

  const opcionesCompletas = React.useMemo(() => {
    const conocidas = new Set(options.map((o) => o.value));
    const faltantes: SelectOptionItem<string>[] = seleccionados
      .filter((item) => !conocidas.has(item))
      .map((item) => ({
        value: item,
        label: item,
        description: "Valor actual no disponible en la lista activa",
      }));
    return [...options, ...faltantes];
  }, [options, seleccionados]);

  const etiquetaDe = React.useCallback(
    (val: string) => opcionesCompletas.find((o) => o.value === val)?.label ?? val,
    [opcionesCompletas],
  );

  const actualizar = (siguientes: string[]) => {
    const unicos = Array.from(new Set(siguientes));
    onChange(unicos.join(","));
  };

  const quitar = (item: string) => {
    actualizar(seleccionados.filter((x) => x !== item));
  };

  if (isLoading) {
    return (
      <div className="border-border/70 bg-muted/20 text-muted-foreground flex h-11 items-center gap-2 rounded-full border px-4 text-xs">
        <Spinner className="size-3.5" />
        <span>Cargando opciones disponibles...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {errorMessage && <p className="text-destructive text-xs font-medium">{errorMessage}</p>}

      <SelectOption
        multi
        options={opcionesCompletas}
        values={seleccionados}
        onValuesChange={actualizar}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        emptyMessage={emptyMessage}
        clearable={permiteVacio}
        disabled={disabled}
      />

      {seleccionados.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {seleccionados.map((item) => (
            <Badge
              key={item}
              variant="secondary"
              className="h-6 gap-1 rounded-full pr-1 pl-2.5 text-xs font-medium"
            >
              <span>{etiquetaDe(item)}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => quitar(item)}
                  aria-label={`Quitar ${etiquetaDe(item)}`}
                  className="hover:bg-foreground/10 text-muted-foreground hover:text-foreground inline-flex size-4 items-center justify-center rounded-full transition-colors"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
                </button>
              )}
            </Badge>
          ))}

          {permiteVacio && !disabled && seleccionados.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => actualizar([])}
              className="text-muted-foreground hover:text-foreground h-6 px-2 text-xs"
            >
              Quitar todos
            </Button>
          )}
        </div>
      ) : (
        <p className="text-muted-foreground text-xs italic">
          {permiteVacio
            ? "Sin elementos seleccionados (esta regla quedará desactivada)."
            : "Ningún elemento seleccionado."}
        </p>
      )}
    </div>
  );
}

function RolesMultiSelector({ dependencia, value, onChange, disabled }: TablaMultiSelectorProps) {
  const { data: roles = [], isLoading, isError } = useRolesQuery(true);

  const options = React.useMemo<SelectOptionItem<string>[]>(
    () =>
      roles.map((rol) => ({
        value: rol.nombre,
        label: rol.nombre,
        description: rol.descripcion ?? undefined,
      })),
    [roles],
  );

  return (
    <SelectorConChips
      options={options}
      value={value}
      onChange={onChange}
      placeholder={dependencia.placeholder}
      searchPlaceholder={dependencia.searchPlaceholder}
      emptyMessage={dependencia.emptyMessage}
      permiteVacio={dependencia.permiteVacio}
      isLoading={isLoading}
      errorMessage={isError ? "No se pudieron cargar los roles del sistema." : null}
      disabled={disabled}
    />
  );
}

function CatalogoMultiSelector({
  dependencia,
  value,
  onChange,
  disabled,
}: TablaMultiSelectorProps) {
  const { valores, cargando } = useCatalogo("motivo_justificacion");

  const options = React.useMemo<SelectOptionItem<string>[]>(
    () =>
      valores
        .filter((v) => v.disponible || separarLista(value).includes(v.codigo))
        .map((v) => ({
          value: v.codigo,
          label: v.nombre,
          description: v.codigo,
        })),
    [valores, value],
  );

  return (
    <SelectorConChips
      options={options}
      value={value}
      onChange={onChange}
      placeholder={dependencia.placeholder}
      searchPlaceholder={dependencia.searchPlaceholder}
      emptyMessage={dependencia.emptyMessage}
      permiteVacio={dependencia.permiteVacio}
      isLoading={cargando}
      disabled={disabled}
    />
  );
}

/** Selector múltiple con chips para variables que dependen de una tabla del sistema. */
export function TablaMultiSelector(props: TablaMultiSelectorProps) {
  if (props.dependencia.tabla === "roles") {
    return <RolesMultiSelector {...props} />;
  }
  return <CatalogoMultiSelector {...props} />;
}
