"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { File02Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { toast } from "@/lib/toast";
import { descargarDocx, descargarPdf } from "../api";
import { BarraSesion, HojaSesionEditable, ModalAsistenteIa } from "../components";
import { BarraFormato } from "../components/barra-formato";
import { ANCLAS_HOJA } from "../components/hoja/hoja-sesion-editable";
import { MENU_PLANIFICACION_SESIONES } from "../consts";
import {
  useCabecera,
  useEstadoIaPlanificacion,
  useGuardarPlanificacion,
  useMarcarLista,
  useOpciones,
  usePlanificacion,
  usePredeterminados,
  useSemana,
} from "../hooks";
import { useDeshacer } from "../hooks/use-deshacer";
import { useMenuPlegado } from "../hooks/use-menu-plegado";
import type {
  Bloque,
  GuardarPlanificacionPayload,
  ModoAplicacionIa,
  Planificacion,
  Predeterminados,
  SugerenciaPlanificacionIa,
} from "../types";
import {
  aPayload,
  camposQueFaltan,
  desplazarDias,
  estadoSecciones,
  guardarArchivo,
  limpiarPayload,
  lunesDeFecha,
  minutosDeBloque,
  recortarHora,
} from "../utils";
import { textoPlano } from "../utils/formato";
import { normalizarListas } from "../utils/vinetas";

interface Props {
  /** Planificación existente, o bien horarioId + fecha del bloque a planificar. */
  id?: string;
  horarioId?: string;
  fecha?: string;
}

const AUTOGUARDADO_MS = 10_000;

/** La sesión termina a la hora de fin de su bloque; desde entonces el docente ya no edita. */
function sesionTerminada(fecha: string, horaFin?: string): boolean {
  if (!fecha || !horaFin) return false;
  const ahora = new Date();
  const dos = (n: number) => String(n).padStart(2, "0");
  const hoy = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
  const hora = `${dos(ahora.getHours())}:${dos(ahora.getMinutes())}`;
  return fecha < hoy || (fecha === hoy && hora > horaFin.slice(0, 5));
}

export function EditorSesionPage({ id, horarioId, fecha }: Props) {
  useMenuPlegado(); // la hoja necesita todo el ancho (RF-024 V3)
  const existente = usePlanificacion(id);
  const semana = useSemana(id ? undefined : fecha);
  const opciones = useOpciones();
  const predeterminados = usePredeterminados(!id, horarioId);
  const bloqueNuevo = semana.data?.bloques.find(
    (b) => b.bloque.horarioId === horarioId && b.fecha === fecha,
  )?.bloque;
  return (
    <div className="animate-in fade-in-50 mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-2 duration-300">
      <PageHeader
        title="Planificar mi sesión"
        description="Llene la hoja tal como saldrá en Word. Publíquela para que la dirección haga el seguimiento."
        icon={File02Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Planificación de sesiones", href: MENU_PLANIFICACION_SESIONES },
          { label: "Sesión" },
        ]}
      />
      <PageState
        isLoading={
          (id ? existente.isLoading : semana.isLoading || predeterminados.isLoading) ||
          opciones.isLoading
        }
        isError={id ? existente.isError : semana.isError}
        error={id ? existente.error : semana.error}
        onRetry={() => void (id ? existente.refetch() : semana.refetch())}
      >
        {id && existente.data ? (
          <Formulario inicial={existente.data} />
        ) : horarioId && fecha && bloqueNuevo ? (
          <Formulario
            nuevo={{ horarioId, fecha, bloque: bloqueNuevo }}
            predeterminados={predeterminados.data}
          />
        ) : null}
      </PageState>
    </div>
  );
}

/** Sin competencia se deja una fila por elegir: ahí se pinta lo que falta. */
const conFilaDeCompetencia = (f: GuardarPlanificacionPayload): GuardarPlanificacionPayload =>
  f.competencias?.length
    ? f
    : { ...f, competencias: [{ competenciaId: "", capacidades: [], desempenos: [] }] };

function Formulario({
  inicial,
  nuevo,
  predeterminados,
}: {
  predeterminados?: Predeterminados;
  inicial?: Planificacion;
  nuevo?: { horarioId: string; fecha: string; bloque: Bloque };
}) {
  const router = useRouter();
  const [plan, setPlan] = React.useState<Planificacion | undefined>(inicial);
  const [f, setF, historial] = useDeshacer<GuardarPlanificacionPayload>(() =>
    inicial
      ? conFilaDeCompetencia(normalizarListas(aPayload(inicial)))
      : conFilaDeCompetencia({
          horarioId: nuevo?.horarioId ?? "",
          fecha: nuevo?.fecha ?? "",
          titulo: "",
          criterios: [],
          numero: predeterminados?.numero ?? undefined,
          unidad: predeterminados?.unidad ?? undefined,
          coordinador: predeterminados?.coordinador ?? undefined,
          acuerdos: predeterminados?.acuerdos ?? [],
          momentos: [],
        }),
  );
  // Lo traído de la sesión anterior se marca hasta que el docente lo cambie
  const [copiado] = React.useState(() => (inicial ? undefined : predeterminados));
  const copiados = {
    coordinador: Boolean(copiado?.coordinador) && f.coordinador === copiado?.coordinador,
    unidad: Boolean(copiado?.unidad) && f.unidad === copiado?.unidad,
    acuerdos:
      Boolean(copiado?.acuerdos.length) &&
      JSON.stringify(f.acuerdos) === JSON.stringify(copiado?.acuerdos),
  };
  const guardar = useGuardarPlanificacion();
  const autoguardar = useGuardarPlanificacion(true);
  const lista = useMarcarLista();
  const { data: opciones = [] } = useOpciones();
  const [ultimoGuardado, setUltimoGuardado] = React.useState(() => JSON.stringify(f));
  const [modalIaAbierto, setModalIaAbierto] = React.useState(false);
  const [guardadoEn, setGuardadoEn] = React.useState<Date | null>(null);
  const { data: estadoIa } = useEstadoIaPlanificacion();

  const bloque = plan?.bloque ?? nuevo?.bloque;
  // La hoja se edita, aunque ya esté publicada o firmada, hasta que termina la sesión (la API deja rastro).
  const solo = sesionTerminada(f.fecha, bloque?.horaFin);
  const minutos = bloque ? minutosDeBloque(bloque.horaInicio, bloque.horaFin) : 0;
  const poner = (p: Partial<GuardarPlanificacionPayload>) => setF((a) => ({ ...a, ...p }));

  // Datos que llena el sistema (lema, institución, docente, bimestre)
  const cabecera = useCabecera(f.fecha);
  // Otras secciones del docente en el mismo curso y grado, según su horario
  const semana = useSemana(f.fecha || undefined);
  const actualizando = semana.isFetching || cabecera.isFetching;
  const otrasSecciones = [
    ...new Map(
      (semana.data?.bloques ?? [])
        .map((b) => b.bloque)
        .filter(
          (b) =>
            b.cursoNombre === bloque?.cursoNombre &&
            b.gradoNumero === bloque?.gradoNumero &&
            b.cursoSeccionId !== bloque?.cursoSeccionId,
        )
        .map((b) => [b.cursoSeccionId, b.seccionNombre]),
    ),
  ].map(([cursoSeccionId, nombre]) => ({ cursoSeccionId, nombre }));

  // Cada sección tiene su día de clase: el rango se recalcula al elegirlas
  const fechas = [
    f.fecha,
    ...(semana.data?.bloques ?? [])
      .map((b) => b.bloque)
      .filter(
        (b) =>
          f.seccionesAdicionales?.includes(b.cursoSeccionId) &&
          b.cursoNombre === bloque?.cursoNombre &&
          b.gradoNumero === bloque?.gradoNumero,
      )
      .map((b) => desplazarDias(lunesDeFecha(f.fecha), b.diaSemana - 1)),
  ].sort();

  const instrumentos = opciones.filter((o) => o.tipo === "instrumento_evaluacion");

  const secciones = estadoSecciones(f, minutos);
  const hechas = secciones.filter((s) => s.listo).length;
  const faltan = secciones.filter((s) => !s.listo);

  /** Tras el primer guardado la dirección pasa a la de la sesión creada. */
  const alGuardar = (guardada: Planificacion, enviado: string) => {
    setUltimoGuardado(enviado);
    setGuardadoEn(new Date());
    setPlan(guardada);
    if (!plan) router.replace(`${MENU_PLANIFICACION_SESIONES}/editor?id=${guardada.id}`);
  };

  // Autoguardado cada 10 s: si está activo, hay título y la sesión es nueva o sigue en borrador
  const autoguardarSiCambio = React.useEffectEvent(() => {
    if (f.autoguardado === false || (plan && plan.estado !== "borrador") || !f.titulo.trim())
      return;
    const actual = JSON.stringify(f);
    if (actual === ultimoGuardado || autoguardar.isPending || guardar.isPending) return;
    autoguardar.mutate(limpiarPayload(f), {
      onSuccess: (r) => alGuardar(r.planificacion, actual),
    });
  });
  React.useEffect(() => {
    const t = setInterval(() => autoguardarSiCambio(), AUTOGUARDADO_MS);
    return () => clearInterval(t);
  }, []);

  /** El interruptor es de esta sesión: se guarda con ella. */
  const cambiarAutoguardado = (autoguardado: boolean) => {
    const nuevo = { ...f, autoguardado };
    setF(nuevo);
    if (plan?.estado !== "borrador" || !nuevo.titulo.trim()) return;
    autoguardar.mutate(limpiarPayload(nuevo), {
      onSuccess: (r) => {
        alGuardar(r.planificacion, JSON.stringify(nuevo));
      },
    });
  };

  /** Al publicar se guarda en silencio: el único aviso es el de la publicación. */
  async function onGuardar(alPublicar = false) {
    if (!f.titulo.trim()) {
      toast.error("Escriba el título de la sesión.");
      return undefined;
    }
    const r = await (alPublicar ? autoguardar : guardar)
      .mutateAsync(limpiarPayload(f))
      .catch((e: Error) => {
        // El guardado con aviso ya muestra su error; el silencioso no
        if (alPublicar) toast.error(e.message);
        return undefined;
      });
    if (!r) return undefined;
    alGuardar(r.planificacion, JSON.stringify(f));
    return r.planificacion;
  }

  async function onPublicar() {
    if (faltan.length > 0) {
      toast.error(
        `Para publicar complete lo pintado: ${faltan.map((x) => x.etiqueta).join("; ")}.`,
      );
      document.getElementById(ANCLAS_HOJA[faltan[0].clave])?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const guardada = await onGuardar(true);
    if (guardada) {
      const r = await lista.mutateAsync(guardada.id).catch(() => undefined);
      if (r) setPlan(r.planificacion);
    }
  }

  async function bajar(tipo: "pdf" | "docx") {
    if (!plan) return;
    const a = tipo === "pdf" ? await descargarPdf(plan.id) : await descargarDocx(plan.id);
    guardarArchivo(a.blob, a.nombre);
  }

  const publicada = plan?.estado === "lista" || plan?.estado === "ejecutada";
  const hayCambios = JSON.stringify(f) !== ultimoGuardado;

  const usarDesempenosComoCriterios = () => {
    const textos = (f.competencias ?? []).flatMap((c) => c.desempenos.map((d) => d.texto));
    if (textos.length === 0) {
      toast.error("Primero elija los desempeños en la sección III.");
      return;
    }
    poner({ criterios: textos });
  };

  const repartirTiempo = () => {
    const inicio = Math.round(minutos * 0.17);
    const cierre = Math.round(minutos * 0.11);
    const reparto = { inicio, desarrollo: minutos - inicio - cierre, cierre };
    poner({
      momentos: (["inicio", "desarrollo", "cierre"] as const).map((m) => ({
        momento: m,
        actividades: f.momentos?.find((x) => x.momento === m)?.actividades,
        minutos: reparto[m],
      })),
    });
  };

  const tieneContenidoPrevio = Boolean(
    f.titulo.trim() ||
    f.proposito?.trim() ||
    f.evidencia?.trim() ||
    (f.momentos ?? []).some((m) => m.actividades?.trim()),
  );

  const aplicarSugerenciaIa = (
    sugerencia: SugerenciaPlanificacionIa,
    modo: ModoAplicacionIa,
    seccionesAdicionales: string[],
  ) => {
    setF((actual) => {
      const vacio = (texto?: string | null) => !texto || !texto.trim();
      const reemplazar = modo === "reemplazar";
      const elegirTexto = (previo: string | undefined, nuevo: string) =>
        reemplazar || vacio(previo) ? nuevo : previo;

      const competenciasActuales = (actual.competencias ?? []).filter((c) => c.competenciaId);
      const competencias =
        reemplazar || competenciasActuales.length === 0
          ? sugerencia.competencias
          : actual.competencias;

      const enfoques =
        reemplazar || (actual.enfoques ?? []).length === 0 ? sugerencia.enfoques : actual.enfoques;

      const competenciasTransversales =
        reemplazar || (actual.competenciasTransversales ?? []).length === 0
          ? sugerencia.competenciasTransversales
          : actual.competenciasTransversales;

      const momentos = (["inicio", "desarrollo", "cierre"] as const).map((codigo) => {
        const previo = actual.momentos?.find((m) => m.momento === codigo);
        const sugerido = sugerencia.momentos.find((m) => m.momento === codigo);
        return {
          momento: codigo,
          actividades:
            reemplazar || vacio(previo?.actividades)
              ? (sugerido?.actividades ?? previo?.actividades)
              : previo?.actividades,
          minutos:
            reemplazar || !previo?.minutos
              ? (sugerido?.minutos ?? previo?.minutos)
              : previo?.minutos,
        };
      });

      const mapaVisual =
        reemplazar || (actual.mapaVisual ?? []).length === 0
          ? sugerencia.mapaVisual
          : actual.mapaVisual;

      const sinCriterios = (actual.criterios ?? []).filter((c) => c.trim()).length === 0;
      const criterios = reemplazar || sinCriterios ? sugerencia.criterios : actual.criterios;
      const criteriosDescripcion =
        reemplazar || sinCriterios ? sugerencia.criteriosDescripcion : actual.criteriosDescripcion;

      const acuerdos =
        reemplazar || (actual.acuerdos ?? []).length === 0 ? sugerencia.acuerdos : actual.acuerdos;

      const recursosPrevios = [
        ...(actual.materiales?.impresos ?? []),
        ...(actual.materiales?.manipulativos ?? []),
        ...(actual.materiales?.digitales ?? []),
        ...(actual.materiales?.recursos ?? []),
      ].filter((x) => x.trim());
      const comunidadPrevia = (actual.materiales?.comunidad ?? []).filter((x) => x.trim());

      return normalizarListas({
        ...actual,
        titulo: elegirTexto(actual.titulo, sugerencia.titulo) ?? sugerencia.titulo,
        proposito: elegirTexto(actual.proposito, sugerencia.proposito),
        competencias,
        enfoques,
        competenciasTransversales,
        momentos,
        mapaVisual,
        criterios,
        criteriosDescripcion,
        finalidad: elegirTexto(actual.finalidad, sugerencia.finalidad),
        evidencia: elegirTexto(actual.evidencia, sugerencia.evidencia),
        producto: elegirTexto(actual.producto, sugerencia.producto),
        instrumentoCodigo:
          reemplazar || !actual.instrumentoCodigo
            ? sugerencia.instrumentoCodigo
            : actual.instrumentoCodigo,
        acuerdos,
        seccionesAdicionales,
        materiales: {
          recursos:
            reemplazar || recursosPrevios.length === 0
              ? sugerencia.materiales.recursos
              : recursosPrevios,
          comunidad:
            reemplazar || comunidadPrevia.length === 0
              ? sugerencia.materiales.comunidad
              : comunidadPrevia,
        },
      });
    });
  };

  return (
    <div className="space-y-3">
      <BarraSesion
        estado={plan?.estado ?? "borrador"}
        hechas={hechas}
        total={secciones.length}
        falta={publicada ? undefined : faltan[0]}
        guardadoEn={guardadoEn}
        sinPublicar={publicada && hayCambios}
        ocupada={guardar.isPending || autoguardar.isPending || lista.isPending}
        cargandoDatos={actualizando}
        herramientas={solo ? undefined : <BarraFormato historial={historial} />}
        autoguardado={f.autoguardado !== false}
        onAutoguardado={solo || publicada ? undefined : cambiarAutoguardado}
        onAsistirIa={!solo && estadoIa?.habilitada ? () => setModalIaAbierto(true) : undefined}
        onGuardar={solo || publicada ? undefined : () => void onGuardar()}
        onPublicar={solo ? undefined : () => void onPublicar()}
        onDescargar={publicada ? (tipo) => void bajar(tipo) : undefined}
      />
      {bloque && (
        <ModalAsistenteIa
          open={modalIaAbierto}
          onOpenChange={setModalIaAbierto}
          bloque={bloque}
          minutosBloque={minutos}
          otrasSecciones={otrasSecciones}
          seccionesSeleccionadasIniciales={f.seccionesAdicionales ?? []}
          temaInicial={
            textoPlano(f.competencias?.[0]?.campoTematico ?? "") || f.titulo || undefined
          }
          competenciaInicialId={f.competencias?.[0]?.competenciaId || undefined}
          tieneContenidoPrevio={tieneContenidoPrevio}
          onAplicar={aplicarSugerenciaIa}
        />
      )}
      {plan && plan.comentarios.length > 0 && (
        <section className="border-warning/40 bg-warning/10 rounded-2xl border p-4 text-sm">
          <h2 className="font-semibold">Comentarios de la subdirección</h2>
          <ul className="mt-2 space-y-1">
            {plan.comentarios.map((c) => (
              <li key={c.id}>
                <span className="font-medium">{c.autor}:</span> {c.texto}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-muted-foreground text-sm">
        {solo
          ? "La sesión ya terminó: la hoja queda de solo lectura."
          : publicada
            ? "Esta sesión ya está publicada: puede corregirla hasta que termine y cada cambio queda registrado en la auditoría."
            : "Escriba directamente en la hoja: así quedará el Word. Haga clic en una celda para elegir del catálogo; lo que está en azul no sale en el documento."}
        {bloque && (
          <span className="block sm:inline">
            {" "}
            Bloque de {recortarHora(bloque.horaInicio)} a {recortarHora(bloque.horaFin)} ({minutos}{" "}
            min).
          </span>
        )}
      </p>

      {Object.values(copiados).some(Boolean) && (
        <p
          role="status"
          className="rounded-xl border border-violet-400/50 bg-violet-500/10 p-3 text-sm"
        >
          Lo pintado de morado se copió de su sesión anterior. Puede editarlo.
        </p>
      )}

      {bloque && (
        <HojaSesionEditable
          faltantes={solo ? new Set() : camposQueFaltan(f, minutos)}
          copiados={copiados}
          f={f}
          poner={poner}
          bloque={bloque}
          cabecera={cabecera.data}
          actualizando={actualizando}
          fechaInicio={fechas[0]}
          fechaFin={fechas[fechas.length - 1]}
          otrasSecciones={otrasSecciones}
          docente={cabecera.data?.docente ?? plan?.docenteNombre ?? null}
          borrador={!plan || plan.estado === "borrador"}
          solo={solo}
          minutosBloque={minutos}
          instrumentos={instrumentos}
          onUsarDesempenos={usarDesempenosComoCriterios}
          onRepartirTiempo={repartirTiempo}
        />
      )}
    </div>
  );
}
