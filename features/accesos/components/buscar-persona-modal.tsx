"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Search01Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { PersonaEncontrada } from "../types";
import { useBuscarPersonas } from "../hooks";

const POR_PAGINA = 5;
const MAXIMO = 20;

interface Props {
  onOpenChange: (open: boolean) => void;
  onSeleccionar: (persona: PersonaEncontrada) => void;
}

/**
 * Misma ventana «Buscar persona» del padrón (tabla de 5 en 5), pero con la búsqueda de accesos:
 * Soporte TI no tiene permiso sobre el padrón completo.
 */
export function BuscarPersonaAccesosModal({ onOpenChange, onSeleccionar }: Props) {
  const [termino, setTermino] = React.useState("");
  const [busqueda, setBusqueda] = React.useState("");
  const [pagina, setPagina] = React.useState(0);
  const [elegida, setElegida] = React.useState<PersonaEncontrada | null>(null);
  const { data = [], isFetching, isError, error } = useBuscarPersonas(busqueda);

  const visibles = data.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const aceptar = (persona: PersonaEncontrada) => {
    onSeleccionar(persona);
    onOpenChange(false);
  };
  const mensaje = isError
    ? error.message
    : busqueda.length < 3
      ? "Escriba al menos 3 caracteres y pulse Buscar."
      : "No se encontraron personas en el padrón.";

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title="Buscar en el padrón único"
      description="Busca por DNI, nombres o apellidos y haz clic en una fila y pulsa Aceptar."
      size="4xl"
    >
      <div className="space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setBusqueda(termino.trim());
            setPagina(0);
            setElegida(null);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <HugeiconsIcon
              icon={Search01Icon}
              className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
            />
            <Input
              autoFocus
              aria-label="DNI, nombres o apellidos"
              placeholder="DNI, nombres o apellidos..."
              value={termino}
              maxLength={100}
              onChange={(e) => setTermino(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>
          <Button type="submit" size="sm" className="h-10 rounded-full px-5 text-xs">
            Buscar
          </Button>
        </form>

        <div className="bg-card rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Documento</TableHead>
                <TableHead>Nombre completo</TableHead>
                <TableHead>Grupo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground py-8 text-center text-sm">
                    {isFetching ? <Spinner className="mx-auto size-5" /> : mensaje}
                  </TableCell>
                </TableRow>
              ) : (
                visibles.map((p) => {
                  const seleccionada = elegida?.personaId === p.personaId;
                  return (
                    <TableRow
                      key={p.personaId}
                      tabIndex={0}
                      data-state={seleccionada ? "selected" : undefined}
                      aria-selected={seleccionada}
                      onClick={() => setElegida(p)}
                      onDoubleClick={() => aceptar(p)}
                      onKeyDown={(e) => e.key === "Enter" && aceptar(p)}
                      className={cn(
                        "cursor-pointer",
                        seleccionada && "bg-primary/10 hover:bg-primary/10",
                      )}
                    >
                      <TableCell className="font-mono text-xs">{p.documento}</TableCell>
                      <TableCell className="text-xs font-medium">{p.nombreCompleto}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {p.grupos.join(", ") || "—"}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-xs">
            Página {pagina + 1} · {visibles.length} registros
            {data.length === MAXIMO && " · escriba más para afinar"}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagina === 0}
              onClick={() => setPagina((n) => n - 1)}
              className="h-8 gap-1 text-xs"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={(pagina + 1) * POR_PAGINA >= data.length}
              onClick={() => setPagina((n) => n + 1)}
              className="h-8 gap-1 text-xs"
            >
              Siguiente
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t pt-3">
          <span className="text-muted-foreground truncate text-xs">
            {elegida
              ? `Seleccionada: ${elegida.nombreCompleto}`
              : "Selecciona una persona de la lista."}
          </span>
          <Button
            type="button"
            size="sm"
            disabled={!elegida}
            onClick={() => elegida && aceptar(elegida)}
            className="h-9 gap-1.5 px-5 text-xs"
          >
            <HugeiconsIcon icon={UserCheck01Icon} className="size-3.5" />
            Aceptar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
