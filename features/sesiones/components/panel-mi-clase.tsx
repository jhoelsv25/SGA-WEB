"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  SignatureIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/common/spinner";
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

/** Las clases de hoy del docente: estado de firma, avisos de kiosko, llamado de lista y cierre. */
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

  if (isLoading) {
    return (
      <section className="bg-card border-border/70 flex items-center justify-center gap-2 rounded-2xl border py-12 text-sm shadow-xs">
        <Spinner className="size-4" />
        <span className="text-muted-foreground">Cargando sesiones de hoy...</span>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="bg-card border-border/70 rounded-2xl border p-6 text-center text-sm shadow-xs">
        <p className="text-destructive font-medium">{error.message}</p>
      </section>
    );
  }

  if (sesiones.length === 0) {
    return (
      <section className="bg-card border-border/70 space-y-4 rounded-2xl border p-6 shadow-xs">
        {siguiente && (
          <div className="border-primary/30 bg-primary/5 rounded-xl border px-4 py-3">
            <p className="text-primary text-xs font-semibold">
              Próxima clase según su horario · {siguiente.dia}
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold">
              {siguiente.horaInicio}–{siguiente.horaFin}
            </p>
            <p className="text-muted-foreground text-sm">
              {siguiente.cursoNombre} · {siguiente.gradoNumero}.° {siguiente.seccionNombre}
            </p>
          </div>
        )}
        <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
          <span className="bg-muted text-muted-foreground flex size-11 items-center justify-center rounded-full">
            <HugeiconsIcon icon={BookOpen01Icon} className="size-5" />
          </span>
          <p className="text-foreground text-sm font-semibold">Sin sesiones programadas para hoy</p>
          <p className="text-muted-foreground max-w-sm text-xs">
            Puede revisar su historial de sesiones o gestionar justificaciones cuando lo necesite.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-1 h-8 rounded-full px-4">
            <Link href={MENU_MIS_SESIONES}>Ir a Mis sesiones</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      {/* Columna izquierda: lista de sesiones de hoy */}
      <section className="bg-card border-border/70 overflow-hidden rounded-2xl border shadow-xs lg:col-span-5">
        <div className="border-border/50 bg-muted/30 flex items-center justify-between gap-2 border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium">
              <HugeiconsIcon icon={Clock01Icon} size={14} strokeWidth={2} />
              <span>Hora actual:</span>
              <span className="text-foreground font-mono font-semibold">{reloj.hhmm}</span>
            </span>
            <span className="text-muted-foreground/50">·</span>
            <span className="text-muted-foreground text-xs">
              {sesiones.length} {sesiones.length === 1 ? "sesión" : "sesiones"}
            </span>
          </div>
          <Link
            href={MENU_MIS_SESIONES}
            className="text-primary inline-flex items-center gap-1 text-xs font-semibold hover:underline"
          >
            <span>Ver historial</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={13} strokeWidth={2} />
          </Link>
        </div>

        <div className="space-y-2.5 p-4">
          {siguiente && (
            <div className="border-primary/30 bg-primary/5 rounded-xl border px-3 py-2.5">
              <p className="text-primary text-xs font-semibold">
                Próxima clase según su horario · {siguiente.dia}
              </p>
              <p className="font-mono text-sm font-semibold">
                {siguiente.horaInicio}–{siguiente.horaFin}
              </p>
              <p className="text-muted-foreground text-xs">
                {siguiente.cursoNombre} · {siguiente.gradoNumero}.° {siguiente.seccionNombre}
              </p>
            </div>
          )}

          <p className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
            Seleccione una sesión para ver el detalle
          </p>

          <ul className="space-y-2">
            {sesiones.map((s) => {
              const ventana = evaluarVentanaCliente(s, reloj.minutos, minutosAntes);
              const seleccionada = s.id === elegida?.id;
              const apertura = horaDesdeMinutos(
                Math.max(0, minutosDeHora(s.horaInicio) - minutosAntes),
              );

              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setElegidaId(s.id);
                      setSugerenciasIa([]);
                    }}
                    className={cn(
                      "border-border/70 hover:border-primary/40 flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-all",
                      seleccionada && "border-primary bg-primary/5 ring-primary/15 ring-2",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold">
                          {s.horaInicio}–{s.horaFin}
                        </p>
                        <p className="text-foreground truncate text-sm font-medium">
                          {s.cursoNombre}
                        </p>
                        <p className="text-muted-foreground text-xs">{s.seccionNombre}</p>
                      </div>
                      <EstadoSesionBadge sesion={s} />
                    </div>

                    {s.estado === "pendiente" && (
                      <p
                        className={cn(
                          "text-[11px] font-medium",
                          ventana === "despues"
                            ? "text-rose-600 dark:text-rose-400"
                            : ventana === "ok"
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-muted-foreground",
                        )}
                      >
                        {ventana === "despues"
                          ? "Bloque finalizado sin firma de ingreso"
                          : ventana === "ok"
                            ? "En horario · requiere firma de ingreso"
                            : `Firma habilitada desde las ${apertura}`}
                      </p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Columna derecha: detalle de la sesión elegida y acciones / aviso de kiosko */}
      {elegida && (
        <section className="bg-card border-border/70 overflow-hidden rounded-2xl border shadow-xs lg:col-span-7">
          <div className="border-border/50 bg-muted/30 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
            <div className="min-w-0">
              <p className="text-foreground text-base font-bold">
                {elegida.cursoNombre} · {elegida.seccionNombre}
              </p>
              <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 font-mono text-xs">
                <HugeiconsIcon icon={Clock01Icon} size={13} strokeWidth={2} />
                <span>
                  Bloque horario: {elegida.horaInicio}–{elegida.horaFin}
                </span>
              </p>
            </div>
            <EstadoSesionBadge sesion={elegida} />
          </div>

          <div className="space-y-4 p-5">
            {/* Resumen de tema y horas si ya fue firmada */}
            {(elegida.horaIngreso || elegida.tema) && (
              <div className="border-border/60 bg-muted/30 grid grid-cols-1 gap-3 rounded-xl border p-3.5 text-xs sm:grid-cols-2">
                {elegida.horaIngreso && (
                  <div>
                    <p className="text-muted-foreground font-medium">Horas firmadas</p>
                    <p className="text-foreground mt-0.5 font-mono text-sm font-semibold">
                      {elegida.horaIngreso} – {elegida.horaSalida ?? "En curso"}
                    </p>
                  </div>
                )}
                {elegida.tema && (
                  <div>
                    <p className="text-muted-foreground font-medium">Tema registrado</p>
                    <p className="text-foreground mt-0.5 text-sm font-medium">{elegida.tema}</p>
                  </div>
                )}
              </div>
            )}

            {tomaLista && (
              <Button asChild className="w-full gap-2">
                <Link href={rutaLlamarLista(elegida.id)}>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} strokeWidth={2} />
                  <span>Llamar lista de estudiantes</span>
                </Link>
              </Button>
            )}

            {enVistaSimulada ? (
              <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200">
                <HugeiconsIcon
                  icon={AlertCircleIcon}
                  className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400"
                />
                <div className="space-y-1 text-xs">
                  <p className="text-sm font-semibold">Firma deshabilitada en vista simulada</p>
                  <p className="leading-relaxed opacity-90">
                    No puede iniciar ni cerrar sesiones mientras visualiza el portal como otro
                    usuario.
                  </p>
                </div>
              </div>
            ) : data && !data.firmaWebHabilitada ? (
              <div className="space-y-3">
                {/* Alerta clara cuando el bloque seleccionado ya venció */}
                {elegida.estado === "pendiente" && ventanaElegida === "despues" && (
                  <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900 dark:text-rose-200">
                    <HugeiconsIcon
                      icon={AlertCircleIcon}
                      className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-400"
                    />
                    <div className="flex-1 space-y-1.5 text-xs">
                      <p className="text-sm font-semibold">
                        Este bloque ({elegida.horaInicio}–{elegida.horaFin}) ya finalizó sin firma
                      </p>
                      <p className="leading-relaxed opacity-90">
                        Al haber vencido el horario, ya no es posible firmar el ingreso en el
                        kiosko. El sistema la actualizará automáticamente a{" "}
                        <span className="font-semibold">No cumplida</span> en la próxima revisión y
                        podrá solicitar su justificación desde «Mis sesiones».
                      </p>
                      <div className="pt-1">
                        <Button asChild size="sm" variant="outline" className="h-7 text-xs">
                          <Link href={MENU_MIS_SESIONES}>Ir a Mis sesiones</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Banner principal explicando firma obligatoria por kiosko */}
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-950 dark:text-amber-100">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300">
                      <HugeiconsIcon icon={SignatureIcon} size={18} strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                          No se puede iniciar ni cerrar la sesión desde la web
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                          Por disposición institucional, la firma de ingreso y salida de clases solo
                          se realiza desde un{" "}
                          <span className="font-semibold">kiosko autorizado</span>.
                        </p>
                      </div>

                      <div className="bg-background/70 space-y-1.5 rounded-lg border border-amber-500/25 p-3 text-xs">
                        <p className="text-foreground font-semibold">¿Cómo registrar su clase?</p>
                        <ol className="text-muted-foreground list-decimal space-y-1 pl-4 leading-relaxed">
                          <li>
                            Acérquese al{" "}
                            <span className="text-foreground font-medium">kiosko de sesiones</span>{" "}
                            autorizado.
                          </li>
                          <li>
                            Autentíquese con su{" "}
                            <span className="text-foreground font-medium">
                              código de docente y PIN
                            </span>
                            .
                          </li>
                          <li>
                            Firme el <span className="text-foreground font-medium">ingreso</span>{" "}
                            (indicando el tema) y la{" "}
                            <span className="text-foreground font-medium">salida</span> al finalizar
                            el bloque.
                          </li>
                        </ol>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="font-semibold text-amber-950 dark:text-amber-100">
                          ¿Qué implica no firmar en el kiosko?
                        </p>
                        <ul className="list-disc space-y-1 pl-4 leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                          <li>
                            La sesión permanece en <span className="font-semibold">Pendiente</span>{" "}
                            y{" "}
                            <span className="font-semibold">
                              no se habilita el llamado de lista
                            </span>{" "}
                            desde este panel.
                          </li>
                          <li>
                            Al terminar el horario sin firma de ingreso, pasará automáticamente a{" "}
                            <span className="font-semibold">No cumplida</span> con minutos perdidos
                            y requerirá justificación.
                          </li>
                        </ul>
                      </div>

                      {elegida.estado === "pendiente" && ventanaElegida !== "despues" && (
                        <p className="border-t border-amber-500/25 pt-2.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                          {ventanaElegida === "ok"
                            ? "Esta sesión está dentro de su horario: puede acercarse ahora al kiosko para autenticarse y firmar el ingreso."
                            : `Podrá autenticarse y firmar el ingreso en el kiosko a partir de las ${horaApertura}.`}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : elegida.estado === "pendiente" ? (
              ventanaElegida === "antes" ? (
                <div className="bg-muted/50 text-muted-foreground flex items-center gap-2.5 rounded-xl border p-4 text-sm">
                  <HugeiconsIcon icon={Clock01Icon} size={18} strokeWidth={2} />
                  <span>
                    El ingreso se habilita a las{" "}
                    <span className="text-foreground font-semibold">{horaApertura}</span>.
                  </span>
                </div>
              ) : ventanaElegida === "despues" ? (
                <div className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-4 text-sm">
                  <HugeiconsIcon
                    icon={AlertCircleIcon}
                    size={18}
                    strokeWidth={2}
                    className="mt-0.5 shrink-0"
                  />
                  <span>
                    El bloque ya finalizó. No se puede firmar el ingreso; la sesión pasará a{" "}
                    <span className="font-semibold">No cumplida</span>.
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="header-tema-sesion" className="text-sm font-medium">
                      Tema de la sesión *
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-primary h-7 px-2 text-xs"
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
                    <div className="space-y-1.5">
                      <p className="text-muted-foreground text-[11px] font-medium">
                        {sugerenciasIa.length > 0
                          ? "Sugerencias generadas:"
                          : "Últimos temas dictados:"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {chipsSugerencias.map((sugerencia) => (
                          <button
                            key={sugerencia}
                            type="button"
                            disabled={procesando}
                            onClick={() => setTema(sugerencia)}
                            className="bg-muted hover:bg-muted/80 text-foreground max-w-full truncate rounded-full px-2.5 py-1 text-xs transition-colors"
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
                    className="w-full gap-1.5"
                    disabled={procesando || !tema.trim()}
                    onClick={handleFirmarIngreso}
                  >
                    {firmarIngresoMutation.isPending && <Spinner className="size-3.5" />}
                    Iniciar clase y llamar lista
                  </Button>
                </div>
              )
            ) : elegida.estado === "en_curso" ? (
              <Button
                type="button"
                variant="outline"
                className="w-full gap-1.5"
                disabled={procesando}
                onClick={handleFirmarSalida}
              >
                {firmarSalidaMutation.isPending && <Spinner className="size-3.5" />}
                Cerrar clase (firmar salida)
              </Button>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
