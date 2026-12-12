"use client";

import * as React from "react";
import { FileImportIcon } from "@hugeicons/core-free-icons";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FileDropzone } from "@/components/common/file-dropzone";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { GrillaMes } from "./components/grilla-mes";
import { ModalEditarDia } from "./components/modal-editar-dia";
import { ModalVincular } from "./components/modal-vincular";
import {
  useCerrarMes,
  useCierreDisponible,
  useConfirmar,
  useDescartar,
  useDetalleImportacion,
  useIgnorarSinVincular,
  useImportaciones,
  useSubirExcel,
} from "./hooks";
import type { DiaImportado, EmpleadoImportado, EstadoImportacion } from "./types";

const ETIQUETA_ESTADO: Record<EstadoImportacion, string> = {
  borrador: "Borrador",
  confirmada: "Confirmada",
  cerrada: "Cerrada",
  reemplazada: "Reemplazada",
};

/** Un color por estado: verde vigente, ámbar sin confirmar, rojo cerrada y gris la que ya no rige. */
const COLOR_ESTADO: Record<EstadoImportacion, string> = {
  confirmada: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  borrador: "bg-amber-500/20 text-amber-800 dark:text-amber-200",
  cerrada: "bg-red-500/15 text-red-800 dark:text-red-200",
  reemplazada: "bg-muted text-muted-foreground",
};

/** «2026-10» → «Octubre 2026». */
function nombreDelMes(mes: string): string {
  const nombre = new Date(`${mes}-01T12:00:00`).toLocaleDateString("es-PE", {
    month: "long",
    year: "numeric",
  });
  return (nombre.charAt(0).toUpperCase() + nombre.slice(1)).replace(" de ", " ");
}

const mesActual = () => new Date().toISOString().slice(0, 7);

function Leyenda() {
  const item = (clase: string, texto: string) => (
    <span className="flex items-center gap-1.5">
      <span className={`inline-block size-3 rounded ${clase}`} />
      {texto}
    </span>
  );
  return (
    <div className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-xs">
      {item("bg-red-500/40", "Tardanza (desde 1 minuto)")}
      {item("bg-emerald-500/40", "Puntual o antes de la hora")}
      {item("bg-amber-500/40", "Sin marca de entrada")}
      {item("bg-muted ring-1 ring-border", "Sin clases ese día: no se mide")}
      <span>Entrada arriba · salida abajo</span>
    </div>
  );
}

export function ImportarAsistenciaPage() {
  const [mes, setMes] = React.useState(mesActual());
  const [archivo, setArchivo] = React.useState<File | null>(null);
  const [importacionId, setImportacionId] = React.useState<string | null>(null);
  const [editando, setEditando] = React.useState<{
    empleado: EmpleadoImportado;
    dia: DiaImportado;
  } | null>(null);
  const [vinculando, setVinculando] = React.useState<EmpleadoImportado | null>(null);
  const [pidiendoReemplazo, setPidiendoReemplazo] = React.useState(false);
  const [pidiendoCierre, setPidiendoCierre] = React.useState(false);
  const [pidiendoIgnorar, setPidiendoIgnorar] = React.useState(false);

  const lista = useImportaciones();
  const detalle = useDetalleImportacion(importacionId);
  const puedeCerrar = useCierreDisponible();
  const subir = useSubirExcel((d) => {
    setImportacionId(d.id);
    setArchivo(null);
  });
  const confirmar = useConfirmar(importacionId);
  const cerrar = useCerrarMes(importacionId);
  const ignorar = useIgnorarSinVincular(importacionId);
  const descartar = useDescartar(importacionId, () => setImportacionId(null));

  const datos = detalle.data;
  const esBorrador = datos?.estado === "borrador";
  const hayConfirmada = Boolean(datos?.confirmadaAnterior);

  const alConfirmar = () => {
    if (hayConfirmada) setPidiendoReemplazo(true);
    else confirmar.mutate(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Importar asistencia del personal"
        description="Suba el Excel mensual del reloj. Revise las tardanzas del mes, corrija lo necesario y confirme."
        icon={FileImportIcon}
      />

      <section className="border-border/70 bg-card space-y-4 rounded-2xl border p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
          <div className="space-y-1.5">
            <Label htmlFor="mes-asistencia">Mes de la asistencia</Label>
            <Input
              id="mes-asistencia"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
            />
          </div>
          <FileDropzone
            file={archivo}
            onFileSelect={setArchivo}
            accept=".xls,.xlsx"
            acceptedFormats={["XLS", "XLSX"]}
            title="Haga clic o arrastre el Excel del reloj"
            description="Se lee solo la hoja de asistencia configurada en el sistema."
            maxSizeBytes={10 * 1024 * 1024}
          />
        </div>
        <div className="flex justify-end">
          <Button
            disabled={!archivo || !mes || subir.isPending}
            onClick={() => archivo && subir.mutate({ mes, archivo })}
          >
            {subir.isPending && <Spinner className="size-4" />}
            Leer archivo
          </Button>
        </div>
      </section>

      {(lista.data?.length ?? 0) > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-sm">Importaciones:</span>
          {lista.data?.map((i) => (
            <button
              key={i.id}
              type="button"
              title={`${i.codigo} · ${i.nombreArchivo}`}
              onClick={() => setImportacionId(i.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-semibold transition",
                COLOR_ESTADO[i.estado],
                i.id === importacionId
                  ? "ring-foreground/60 ring-2 ring-offset-2"
                  : "opacity-80 hover:opacity-100",
              )}
            >
              {nombreDelMes(i.mes)} · {ETIQUETA_ESTADO[i.estado]}
              <span className="ml-2 text-xs font-normal opacity-70">{i.codigo.slice(-3)}</span>
            </button>
          ))}
        </section>
      )}

      {importacionId && (
        <PageState
          isLoading={detalle.isLoading}
          isError={detalle.isError}
          error={detalle.error}
          onRetry={() => void detalle.refetch()}
        >
          {datos && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{datos.codigo}</h2>
                    <Badge variant={datos.estado === "cerrada" ? "secondary" : "outline"}>
                      {ETIQUETA_ESTADO[datos.estado]}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {datos.nombreArchivo} · hoja «{datos.hoja}» · {datos.resumen.vinculados}{" "}
                    vinculados, {datos.resumen.sinVincular} sin vincular, {datos.resumen.ignorados}{" "}
                    ignorados · {datos.resumen.conTardanza} con tardanza · cada{" "}
                    {datos.tardanzasParaDescuento} tardanzas = 1 día de descuento
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {esBorrador && (
                    <>
                      <Button
                        variant="outline"
                        disabled={descartar.isPending}
                        onClick={() => descartar.mutate()}
                      >
                        Descartar
                      </Button>
                      <Button
                        disabled={confirmar.isPending || datos.resumen.sinVincular > 0}
                        onClick={alConfirmar}
                      >
                        {confirmar.isPending && <Spinner className="size-4" />}
                        Confirmar importación
                      </Button>
                    </>
                  )}
                  {datos.estado === "confirmada" && puedeCerrar && (
                    <Button variant="destructive" onClick={() => setPidiendoCierre(true)}>
                      Cerrar asistencia de este mes
                    </Button>
                  )}
                </div>
              </div>

              {datos.advertencias.map((a) => (
                <p
                  key={a}
                  className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200"
                >
                  {a}
                </p>
              ))}
              {esBorrador && datos.resumen.sinVincular > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                  <p>
                    Hay {datos.resumen.sinVincular} código(s) sin vincular. Haga clic en el nombre
                    en amarillo para elegir a la persona (o ignorarlo) antes de confirmar.
                  </p>
                  <Button size="sm" variant="outline" onClick={() => setPidiendoIgnorar(true)}>
                    Ignorar los que quedan sin vincular
                  </Button>
                </div>
              )}

              <Leyenda />
              <GrillaMes
                detalle={datos}
                editable={esBorrador}
                onEditarDia={(empleado, dia) => setEditando({ empleado, dia })}
                onVincular={setVinculando}
              />
            </div>
          )}
        </PageState>
      )}

      {editando && importacionId && (
        <ModalEditarDia
          importacionId={importacionId}
          empleado={editando.empleado}
          dia={editando.dia}
          onOpenChange={(abierto) => !abierto && setEditando(null)}
        />
      )}
      {vinculando && importacionId && (
        <ModalVincular
          importacionId={importacionId}
          empleado={vinculando}
          onOpenChange={(abierto) => !abierto && setVinculando(null)}
        />
      )}

      <ConfirmDialog
        open={pidiendoReemplazo}
        onOpenChange={setPidiendoReemplazo}
        variant="warning"
        title="Este mes ya tiene una importación confirmada"
        description={`Al confirmar, ${datos?.confirmadaAnterior?.codigo ?? "la anterior"} se reemplaza por ${datos?.codigo}. Las justificaciones ya hechas se conservan.`}
        confirmText="Reemplazar"
        isLoading={confirmar.isPending}
        onConfirm={() => confirmar.mutate(true, { onSuccess: () => setPidiendoReemplazo(false) })}
      />
      <ConfirmDialog
        open={pidiendoIgnorar}
        onOpenChange={setPidiendoIgnorar}
        variant="warning"
        title="¿Ignorar los códigos sin vincular?"
        description={`Las ${datos?.resumen.sinVincular ?? 0} personas sin vincular no tendrán asistencia en este mes. Podrá vincular alguna después, antes de confirmar.`}
        confirmText="Ignorarlos"
        isLoading={ignorar.isPending}
        onConfirm={() => ignorar.mutate(undefined, { onSuccess: () => setPidiendoIgnorar(false) })}
      />
      <ConfirmDialog
        open={pidiendoCierre}
        onOpenChange={setPidiendoCierre}
        variant="danger"
        title="¿Cerrar la asistencia de este mes?"
        description="Después ya no se podrá importar ni cambiar la asistencia de este mes."
        confirmText="Cerrar asistencia"
        isLoading={cerrar.isPending}
        onConfirm={() => cerrar.mutate(undefined, { onSuccess: () => setPidiendoCierre(false) })}
      />
    </div>
  );
}
