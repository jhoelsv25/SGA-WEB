"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/features/auth";
import { useMiHorarioDocente } from "@/features/mi-horario/hooks/use-mi-horario-query";
import { cn } from "@/lib/utils";
import { MENU_MIS_SESIONES, rutaLlamarLista } from "../consts";
import {
  useFirmarIngresoWeb,
  useFirmarSalidaWeb,
  useMiJornadaHoy,
  useSugerirTemaSesion,
} from "../hooks";
import { evaluarVentanaCliente, horaActualLima, horaDesdeMinutos, minutosDeHora } from "../utils";
import { proximaClase } from "../utils/proxima-clase";
import { EstadoSesionBadge } from "./estado-sesion";

/** Las clases de hoy del docente: iniciar, llamar lista y cerrar. */
export function PanelMiClase() {
  const { data: session } = useSession();
  const enVistaSimulada = Boolean(session?.user.impersonatedBy);

  const [elegidaId, setElegidaId] = React.useState<string | null>(null);
  const [tema, setTema] = React.useState("");
  const [crearEnAulaVirtual, setCrearEnAulaVirtual] = React.useState(false);
  const [sugerenciasIa, setSugerenciasIa] = React.useState<string[]>([]);
  const [reloj, setReloj] = React.useState(horaActualLima);

  React.useEffect(() => {
    const id = setInterval(() => setReloj(horaActualLima()), 30_000);
    return () => clearInterval(id);
  }, []);

  const router = useRouter();
  const { data, isLoading, isError, error } = useMiJornadaHoy(true);
  const horario = useMiHorarioDocente(undefined, true);
  const firmarIngresoMutation = useFirmarIngresoWeb();
  const firmarSalidaMutation = useFirmarSalidaWeb();
  const sugerirTemaMutation = useSugerirTemaSesion();

  const sesiones = data?.sesiones ?? [];
  const minutosAntes = data?.minutosAntes ?? 15;
  const elegida =
    sesiones.find((s) => s.id === elegidaId) ??
    sesiones.find((s) => s.id === data?.destacadaId) ??
    sesiones[0] ??
    null;

  const temasRecientesCurso = elegida
    ? (data?.temasRecientes?.find(
        (t) => t.cursoNombre === elegida.cursoNombre && t.seccionNombre === elegida.seccionNombre,
      )?.temas ?? [])
    : [];
  const chipsSugerencias = sugerenciasIa.length > 0 ? sugerenciasIa : temasRecientesCurso;

  const procesando = firmarIngresoMutation.isPending || firmarSalidaMutation.isPending;

  const handleFirmarIngreso = () => {
    if (!elegida || !tema.trim()) return;
    firmarIngresoMutation.mutate(
      { id: elegida.id, tema: tema.trim(), crearEnAulaVirtual },
      {
        onSuccess: () => {
          setTema("");
          setCrearEnAulaVirtual(false);
          setSugerenciasIa([]);
          // Iniciada la clase, se pasa directo a la lista
          router.push(rutaLlamarLista(elegida.id));
        },
      },
    );
  };

  const handleSugerirTema = () => {
    if (!elegida || sugerirTemaMutation.isPending) return;
    sugerirTemaMutation.mutate(
      { id: elegida.id, borrador: tema.trim() || undefined },
      {
        onSuccess: (res) => {
          setSugerenciasIa(res.sugerencias);
        },
      },
    );
  };

  const handleFirmarSalida = () => {
    if (!elegida) return;
    firmarSalidaMutation.mutate(elegida.id);
  };

  const ventanaElegida = elegida
    ? evaluarVentanaCliente(elegida, reloj.minutos, minutosAntes)
    : "antes";
  const horaApertura = elegida
    ? horaDesdeMinutos(Math.max(0, minutosDeHora(elegida.horaInicio) - minutosAntes))
    : "";

  const quedanHoy = sesiones.some((s) => s.estado === "pendiente" || s.estado === "en_curso");
  const siguiente = quedanHoy ? null : proximaClase(horario.data?.bloques ?? []);
  const tomaLista = elegida && ["en_curso", "cumplida", "parcial"].includes(elegida.estado);

  return (
    <section className="bg-card border-border/70 w-full max-w-2xl overflow-hidden rounded-2xl border shadow-xs">
      <div className="border-border/50 bg-muted/30 flex items-center justify-between border-b px-4 py-3">
        <p className="text-muted-foreground flex items-center gap-1 text-sm">
          <HugeiconsIcon icon={Clock01Icon} size={14} strokeWidth={2} />
          <span>Hora actual: {reloj.hhmm}</span>
        </p>
        <Link
          href={MENU_MIS_SESIONES}
          className="text-primary text-sm font-semibold hover:underline"
        >
          Ver historial
        </Link>
      </div>

      <div className="space-y-3 p-4">
        {siguiente && (
          <div className="border-primary/30 bg-primary/5 rounded-xl border px-3 py-2">
            <p className="text-primary text-xs font-semibold">
              Próxima clase según su horario · {siguiente.dia}
            </p>
            <p className="font-mono text-sm font-semibold">
              {siguiente.horaInicio}–{siguiente.horaFin}
            </p>
            <p className="text-muted-foreground text-sm">
              {siguiente.cursoNombre} · {siguiente.gradoNumero}.° {siguiente.seccionNombre}
            </p>
          </div>
        )}
        {isLoading ? (
          <div className="text-muted-foreground flex items-center justify-center gap-2 py-6 text-sm">
            <Spinner className="size-4" />
            <span>Cargando sesiones de hoy...</span>
          </div>
        ) : isError ? (
          <p className="text-muted-foreground py-5 text-center text-sm">{error.message}</p>
        ) : sesiones.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-5 text-center">
            <span className="bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-full">
              <HugeiconsIcon icon={BookOpen01Icon} className="size-5" />
            </span>
            <p className="text-foreground text-sm font-semibold">
              Sin sesiones programadas para hoy
            </p>
            <p className="text-muted-foreground text-xs">
              Puedes revisar tu historial o justificaciones cuando lo necesites.
            </p>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="mt-1 h-8 rounded-full px-4 text-sm"
            >
              <Link href={MENU_MIS_SESIONES}>Ir a Mis sesiones</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="space-y-1.5">
              {sesiones.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setElegidaId(s.id);
                      setSugerenciasIa([]);
                    }}
                    className={cn(
                      "border-border/70 hover:border-primary/40 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors",
                      s.id === elegida?.id && "border-primary bg-primary/5",
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-semibold">
                        {s.horaInicio}–{s.horaFin}
                      </p>
                      <p className="text-muted-foreground truncate text-sm">
                        {s.cursoNombre} · {s.seccionNombre}
                      </p>
                    </div>
                    <EstadoSesionBadge sesion={s} />
                  </button>
                </li>
              ))}
            </ul>

            {tomaLista && (
              <Button asChild size="sm" className="w-full">
                <Link href={rutaLlamarLista(elegida.id)}>Llamar lista</Link>
              </Button>
            )}

            {enVistaSimulada ? (
              <Badge
                variant="outline"
                className="w-full justify-center border-amber-500/40 bg-amber-500/10 py-1.5 text-center text-xs font-medium whitespace-normal text-amber-700 dark:text-amber-300"
              >
                Firma deshabilitada en vista simulada.
              </Badge>
            ) : data && !data.firmaWebHabilitada ? (
              <p className="text-muted-foreground bg-muted/50 rounded-lg p-2.5 text-center text-sm">
                La firma desde la web está deshabilitada. Use el kiosko autorizado.
              </p>
            ) : elegida?.estado === "pendiente" ? (
              ventanaElegida === "antes" ? (
                <p className="text-muted-foreground bg-muted/50 rounded-lg p-2.5 text-center text-sm">
                  El ingreso se habilita a las <span className="font-semibold">{horaApertura}</span>
                  .
                </p>
              ) : ventanaElegida === "despues" ? (
                <p className="text-destructive bg-destructive/10 rounded-lg p-2.5 text-center text-sm">
                  El bloque ya finalizó. No se puede firmar el ingreso.
                </p>
              ) : (
                <div className="space-y-2.5 border-t pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="header-tema-sesion" className="text-sm font-medium">
                      Tema de la sesión *
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-primary h-6 px-2 text-xs"
                      disabled={procesando || sugerirTemaMutation.isPending}
                      onClick={handleSugerirTema}
                    >
                      {sugerirTemaMutation.isPending && <Spinner className="mr-1 size-3" />}
                      Sugerir con IA
                    </Button>
                  </div>
                  <Input
                    id="header-tema-sesion"
                    value={tema}
                    onChange={(e) => setTema(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && tema.trim() && !procesando) {
                        e.preventDefault();
                        handleFirmarIngreso();
                      }
                    }}
                    placeholder="Ej. Ecuaciones cuadráticas"
                    maxLength={500}
                    disabled={procesando}
                    className="h-9 text-sm"
                  />
                  {chipsSugerencias.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-muted-foreground text-[10px] font-medium">
                        {sugerenciasIa.length > 0
                          ? "Sugerencias generadas:"
                          : "Últimos temas dictados:"}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {chipsSugerencias.map((sugerencia) => (
                          <button
                            key={sugerencia}
                            type="button"
                            disabled={procesando}
                            onClick={() => setTema(sugerencia)}
                            className="bg-muted hover:bg-muted/80 text-foreground max-w-full truncate rounded-full px-2 py-0.5 text-xs transition-colors"
                            title={sugerencia}
                          >
                            {sugerencia}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <label
                    htmlFor="header-crear-aula-virtual"
                    className="text-muted-foreground flex cursor-pointer items-center gap-2 text-xs"
                  >
                    <Checkbox
                      id="header-crear-aula-virtual"
                      checked={crearEnAulaVirtual}
                      onCheckedChange={(checked) => setCrearEnAulaVirtual(checked === true)}
                      disabled={procesando}
                    />
                    <span>Crear borrador en Aula Virtual</span>
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    className="w-full gap-1.5"
                    disabled={procesando || !tema.trim()}
                    onClick={handleFirmarIngreso}
                  >
                    {firmarIngresoMutation.isPending && <Spinner className="size-3.5" />}
                    Iniciar clase y llamar lista
                  </Button>
                </div>
              )
            ) : elegida?.estado === "en_curso" ? (
              <div className="space-y-2 border-t pt-3">
                <div className="text-sm">
                  <p className="text-muted-foreground">
                    Ingreso:{" "}
                    <span className="text-foreground font-medium">{elegida.horaIngreso}</span>
                  </p>
                  <p className="text-muted-foreground line-clamp-2">
                    Tema: <span className="text-foreground font-medium">{elegida.tema}</span>
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full gap-1.5"
                  disabled={procesando}
                  onClick={handleFirmarSalida}
                >
                  {firmarSalidaMutation.isPending && <Spinner className="size-3.5" />}
                  Cerrar clase (firmar salida)
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
