"use client";

import * as React from "react";
import { Spinner } from "@/components/common/spinner";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { DOCUMENTO_SESION as M, MOMENTOS, CODIGO_LISTA_COTEJO } from "../../consts";
import { useCompetencias, useDesempenos, useEnfoques } from "../../hooks";
import type { CampoObligatorio } from "../../utils/progreso";
import type {
  Bloque,
  CompetenciaCatalogo,
  ConceptoMapa,
  CabeceraSesion,
  EnfoqueCatalogo,
  EnfoquePlanificado,
  GuardarPlanificacionPayload,
  Momento,
  OpcionCatalogo,
  TransversalPlanificada,
} from "../../types";
import { rangoFechas, sumaMinutos, ofrecidos, sinRepetir } from "../../utils";
import {
  AccionHoja,
  AyudaHoja,
  ListaHoja,
  NumeroHoja,
  QuitarFilaHoja,
  SelectorHoja,
  TextoHoja,
} from "./campos-hoja";
import { TextoRico } from "./texto-rico";
import { CeldaHoja, FirmasHoja, Hoja, TablaHoja, VinetasHoja } from "./hoja";
import { AnexoListaCotejo } from "./anexo-lista-cotejo";

type Payload = GuardarPlanificacionPayload;
type CompetenciaForm = NonNullable<Payload["competencias"]>[number];
type DesempenoForm = CompetenciaForm["desempenos"][number];
type MomentoForm = NonNullable<Payload["momentos"]>[number];

/** Anclas de la hoja para saltar a lo que falta desde la barra de avance. */
export const ANCLAS_HOJA = {
  datos: "hoja-titulo",
  competencias: "hoja-propositos",
  evaluacion: "hoja-evaluacion",
  secuencia: "hoja-momentos",
} as const;

interface Props {
  f: Payload;
  poner: (p: Partial<Payload>) => void;
  bloque: Bloque;
  /** Datos que llena el sistema. */
  cabecera: CabeceraSesion | undefined;
  actualizando: boolean;
  fechaInicio: string;
  fechaFin: string;
  faltantes: ReadonlySet<CampoObligatorio>;
  copiados: { coordinador: boolean; unidad: boolean; acuerdos: boolean };
  docente: string | null;
  /** Otras secciones del docente en el mismo curso y grado. */
  otrasSecciones: { cursoSeccionId: string; nombre: string }[];
  borrador: boolean;
  solo: boolean;
  minutosBloque: number;
  instrumentos: OpcionCatalogo[];
  onUsarDesempenos: () => void;
  onRepartirTiempo: () => void;
}

/**
 * La sesión se escribe sobre una hoja igual al Word exportado: mismas secciones, tablas,
 * columnas y orden (`DOCUMENTO_SESION`). Lo que se escribe en cada celda es lo que saldrá.
 */
export function HojaSesionEditable({
  f,
  poner,
  bloque,
  cabecera,
  actualizando,
  fechaInicio,
  fechaFin,
  faltantes,
  copiados,
  docente,
  otrasSecciones,
  borrador,
  solo,
  minutosBloque,
  instrumentos,
  onUsarDesempenos,
  onRepartirTiempo,
}: Props) {
  const { data: competencias = [] } = useCompetencias();
  const { data: enfoques = [] } = useEnfoques();
  const F = M.datosInformativos.filas;
  const filasCompetencia = f.competencias ?? [];
  const instrumento = instrumentos.find((o) => o.codigo === f.instrumentoCodigo);
  const total = sumaMinutos(f.momentos ?? []);

  const delArea = React.useMemo(() => {
    const area = bloque.areaCurricular.toLowerCase();
    const coinciden = competencias.filter(
      (c) => c.tipo === "area" && (c.areaCodigo ?? "").toLowerCase() === area,
    );
    return coinciden.length > 0 ? coinciden : competencias.filter((c) => c.tipo === "area");
  }, [competencias, bloque.areaCurricular]);

  const ponerCompetencia = (i: number, parche: Partial<CompetenciaForm>) =>
    poner({ competencias: filasCompetencia.map((c, k) => (k === i ? { ...c, ...parche } : c)) });

  const adicionales = f.seccionesAdicionales ?? [];
  const nombresSecciones = [
    bloque.seccionNombre,
    ...otrasSecciones.filter((x) => adicionales.includes(x.cursoSeccionId)).map((x) => x.nombre),
  ].sort((a, b) => a.localeCompare(b));
  const sinDato = actualizando ? <AyudaHoja>Cargando…</AyudaHoja> : "—";
  // Cada criterio viaja con su descripción: al quitar uno no se desordenan las demás
  const criterios = (f.criterios ?? []).map((criterio, i) => ({
    criterio,
    descripcion: f.criteriosDescripcion?.[i] ?? "",
  }));
  const ponerCriterios = (lista: typeof criterios) =>
    poner({
      criterios: lista.map((c) => c.criterio),
      criteriosDescripcion: lista.map((c) => c.descripcion),
    });
  // Lo escrito con el formato anterior se muestra junto en la lista de recursos
  const recursos = [
    ...(f.materiales?.impresos ?? []),
    ...(f.materiales?.manipulativos ?? []),
    ...(f.materiales?.digitales ?? []),
    ...(f.materiales?.recursos ?? []),
  ];
  const comunidad = f.materiales?.comunidad ?? [];
  const listaTextos = (
    items: string[],
    etiqueta: string,
    placeholder: string,
    onCambio: (items: string[]) => void,
  ) => (
    <ListaHoja
      items={items}
      texto={(t) => t}
      conTexto={(_, t) => t}
      nuevo={(t) => t}
      etiqueta={etiqueta}
      placeholder={placeholder}
      disabled={solo}
      onCambio={onCambio}
    />
  );

  return (
    <Hoja etiqueta="Hoja de la sesión de aprendizaje">
      {borrador && <p className="font-bold">{M.borrador}</p>}
      <div id={ANCLAS_HOJA.datos} className="scroll-mt-24 text-center font-bold">
        {cabecera?.lema && <p>&quot;{cabecera.lema}&quot;</p>}
        <p className="text-(--hoja-institucion) underline">{cabecera?.institucion ?? sinDato}</p>
        <p className="flex items-baseline justify-center gap-[4pt]">
          <span>&quot;{M.encabezado}</span>
          <NumeroHoja
            etiqueta="Número de sesión"
            placeholder={M.vacio}
            className="w-[2.4em]"
            disabled={solo}
            valor={f.numero}
            onCambio={(numero) => poner({ numero })}
          />
          <span>&quot;</span>
        </p>
      </div>

      <TablaHoja anchos={M.datosInformativos.anchos} titulo={M.datosInformativos.titulo}>
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {F.docente}
          </CeldaHoja>
          <CeldaHoja>{docente ?? sinDato}</CeldaHoja>
          <CeldaHoja etiqueta>{F.area}</CeldaHoja>
          <CeldaHoja>{bloque.cursoNombre}</CeldaHoja>
        </tr>
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {F.coordinador}
          </CeldaHoja>
          <CeldaHoja copiado={copiados.coordinador}>
            <TextoHoja
              etiqueta="Coordinador o coordinadora"
              placeholder="Nombre y apellidos"
              unaLinea
              disabled={solo}
              valor={f.coordinador ?? ""}
              onCambio={(coordinador) => poner({ coordinador })}
            />
          </CeldaHoja>
          <CeldaHoja etiqueta>{F.bimestre}</CeldaHoja>
          <CeldaHoja copiado={copiados.unidad}>
            <p>{cabecera?.bimestre?.toUpperCase() ?? sinDato}</p>
            <TextoHoja
              etiqueta="Unidad"
              placeholder="Ej.: Unidad 04"
              unaLinea
              disabled={solo}
              valor={f.unidad ?? ""}
              onCambio={(unidad) => poner({ unidad })}
            />
          </CeldaHoja>
        </tr>
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {F.nivelGrado}
          </CeldaHoja>
          <CeldaHoja>
            {`Secundaria - ${bloque.gradoNombre.replace(/\s*de secundaria$/i, "")}`}
          </CeldaHoja>
          <CeldaHoja etiqueta>{F.fecha}</CeldaHoja>
          <CeldaHoja>
            {actualizando ? (
              <span role="status" className="inline-flex items-center gap-1.5">
                <Spinner size="sm" />
                <AyudaHoja>Actualizando la fecha…</AyudaHoja>
              </span>
            ) : (
              rangoFechas(fechaInicio, fechaFin)
            )}
          </CeldaHoja>
        </tr>
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {F.secciones}
          </CeldaHoja>
          <CeldaHoja>
            <SelectorHoja
              multiple
              etiqueta="Otras secciones que usan esta sesión"
              opciones={otrasSecciones.map((x) => ({
                valor: x.cursoSeccionId,
                texto: x.nombre,
              }))}
              seleccion={adicionales}
              disabled={solo || otrasSecciones.length === 0}
              onCambio={(seccionesAdicionales) => poner({ seccionesAdicionales })}
            >
              {nombresSecciones.join(", ")}
            </SelectorHoja>
          </CeldaHoja>
          <CeldaHoja etiqueta>{F.duracion}</CeldaHoja>
          <CeldaHoja>{minutosBloque} minutos</CeldaHoja>
        </tr>
      </TablaHoja>

      <TablaHoja anchos={M.tituloSesion.anchos} etiqueta={M.tituloSesion.titulo}>
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {M.tituloSesion.titulo}
          </CeldaHoja>
          <CeldaHoja falta={faltantes.has("titulo")}>
            <TextoHoja
              etiqueta="Título de la sesión (obligatorio)"
              placeholder="Escriba aquí el título de la sesión"
              unaLinea
              disabled={solo}
              valor={f.titulo}
              onCambio={(titulo) => poner({ titulo })}
            />
          </CeldaHoja>
        </tr>
      </TablaHoja>

      <TablaHoja
        id={ANCLAS_HOJA.competencias}
        anchos={M.propositos.anchos}
        titulo={M.propositos.titulo}
        columnas={M.propositos.columnas}
      >
        {filasCompetencia.map((c, i) => (
          <FilaCompetencia
            key={i}
            indice={i}
            valor={c}
            grado={bloque.gradoNumero}
            opciones={delArea}
            todas={competencias}
            solo={solo}
            faltaCompetencia={faltantes.has("competencia")}
            faltaDesempenos={faltantes.has("desempenos") && c.desempenos.length === 0}
            onCambio={(p) => ponerCompetencia(i, p)}
            onQuitar={() => poner({ competencias: filasCompetencia.filter((_, k) => k !== i) })}
          />
        ))}
      </TablaHoja>
      {!solo && (
        <AccionHoja
          icono={PlusSignIcon}
          onClick={() =>
            poner({
              competencias: [
                ...filasCompetencia,
                { competenciaId: "", capacidades: [], desempenos: [] },
              ],
            })
          }
        >
          Agregar competencia
        </AccionHoja>
      )}

      <TablaEnfoques
        valor={f.enfoques ?? []}
        catalogo={enfoques}
        solo={solo}
        onCambio={(e) => poner({ enfoques: e })}
      />

      <TablaTransversales
        valor={f.competenciasTransversales ?? []}
        catalogo={competencias.filter((c) => c.tipo === "transversal")}
        solo={solo}
        onCambio={(competenciasTransversales) => poner({ competenciasTransversales })}
      />

      <TablaMomentos
        valor={f.momentos ?? []}
        solo={solo}
        onCambio={(momentos) => poner({ momentos })}
        proposito={f.proposito ?? ""}
        onProposito={(proposito) => poner({ proposito })}
        mapa={f.mapaVisual ?? []}
        onMapa={(mapaVisual) => poner({ mapaVisual })}
        tituloMapa={f.mapaVisualTitulo ?? ""}
        onTituloMapa={(mapaVisualTitulo) => poner({ mapaVisualTitulo })}
        faltantes={faltantes}
      />
      {!solo && (
        <p
          role="status"
          className="mt-[2pt] flex flex-wrap items-center gap-x-3 font-sans text-[8pt] print:hidden"
        >
          <span
            className={
              total === minutosBloque ? "text-(--hoja-ok)" : "font-medium text-(--hoja-aviso)"
            }
          >
            {total} de {minutosBloque} minutos del bloque
            {total === minutosBloque ? "" : " · para publicarla deben sumar el bloque"}
          </span>
          <AccionHoja onClick={onRepartirTiempo} className="mt-0">
            Repartir el tiempo por mí
          </AccionHoja>
        </p>
      )}

      <TablaHoja
        id={ANCLAS_HOJA.evaluacion}
        anchos={M.evaluacion.anchos}
        titulo={M.evaluacion.titulo}
        columnas={M.evaluacion.columnas}
      >
        <tr>
          <CeldaHoja falta={faltantes.has("criterios")}>
            <ListaHoja
              items={criterios}
              texto={(c) => c.criterio}
              conTexto={(c, criterio) => ({ ...c, criterio })}
              nuevo={(criterio) => ({ criterio, descripcion: "" })}
              etiqueta="Criterio de evaluación"
              placeholder="Escriba un criterio"
              textoAgregar="Agregar criterio"
              disabled={solo}
              onCambio={ponerCriterios}
            />
            {!solo && (
              <AccionHoja onClick={onUsarDesempenos}>Usar mis desempeños como criterios</AccionHoja>
            )}
          </CeldaHoja>
          <CeldaHoja falta={faltantes.has("evidencia")}>
            <TextoRico
              etiqueta="Evidencias de aprendizaje (una por línea)"
              placeholder="Una evidencia por línea"
              disabled={solo}
              valor={f.evidencia ?? ""}
              onCambio={(evidencia) => poner({ evidencia })}
            />
          </CeldaHoja>
          <CeldaHoja>
            <TextoRico
              etiqueta="Producto"
              placeholder="Ej.: Informe escrito grupal"
              disabled={solo}
              valor={f.producto ?? ""}
              onCambio={(producto) => poner({ producto })}
            />
          </CeldaHoja>
          <CeldaHoja falta={faltantes.has("instrumento")}>
            <SelectorHoja
              etiqueta="Instrumento de evaluación"
              opciones={instrumentos
                .filter((o) => o.disponible || o.codigo === f.instrumentoCodigo)
                .map((o) => ({ valor: o.codigo, texto: o.nombre }))}
              seleccion={f.instrumentoCodigo ? [f.instrumentoCodigo] : []}
              disabled={solo}
              onCambio={([v]) => poner({ instrumentoCodigo: v })}
            >
              {instrumento?.nombre ?? f.instrumentoCodigo ?? (
                <AyudaHoja>Elegir instrumento</AyudaHoja>
              )}
            </SelectorHoja>
          </CeldaHoja>
        </tr>
      </TablaHoja>

      <TablaHoja anchos={M.acuerdos.anchos} titulo={M.acuerdos.titulo}>
        <tr>
          <CeldaHoja copiado={copiados.acuerdos}>
            {listaTextos(
              f.acuerdos ?? [],
              "Acuerdo de convivencia",
              "Ej.: Levantar la mano para participar",
              (acuerdos) => poner({ acuerdos }),
            )}
          </CeldaHoja>
        </tr>
      </TablaHoja>

      <TablaHoja
        anchos={M.materiales.anchos}
        titulo={M.materiales.titulo}
        columnas={M.materiales.columnas}
      >
        <tr>
          <CeldaHoja>
            {listaTextos(
              recursos,
              "Material o recurso",
              "Ej.: Cuaderno de trabajo, páginas 10-12",
              (lista) => poner({ materiales: { recursos: lista, comunidad } }),
            )}
          </CeldaHoja>
          <CeldaHoja>
            {listaTextos(
              comunidad,
              "Espacio de interacción",
              "Ej.: Entrevista a una persona mayor",
              (lista) => poner({ materiales: { ...f.materiales, comunidad: lista } }),
            )}
          </CeldaHoja>
        </tr>
      </TablaHoja>

      <FirmasHoja
        linea={M.firmas.linea}
        roles={M.firmas.roles}
        nombres={[docente, f.coordinador]}
      />
      {f.instrumentoCodigo === CODIGO_LISTA_COTEJO && (
        <AnexoListaCotejo
          finalidad={f.finalidad ?? ""}
          criterios={criterios}
          solo={solo}
          horarioId={f.horarioId}
          seccionesAdicionales={adicionales}
          onFinalidad={(finalidad) => poner({ finalidad })}
          onCriterios={ponerCriterios}
        />
      )}
    </Hoja>
  );
}

function FilaCompetencia({
  indice,
  valor,
  grado,
  opciones,
  todas,
  solo,
  faltaCompetencia,
  faltaDesempenos,
  onCambio,
  onQuitar,
}: {
  indice: number;
  valor: CompetenciaForm;
  grado: number;
  opciones: CompetenciaCatalogo[];
  todas: CompetenciaCatalogo[];
  solo: boolean;
  onCambio: (p: Partial<CompetenciaForm>) => void;
  onQuitar: () => void;
  faltaCompetencia: boolean;
  faltaDesempenos: boolean;
}) {
  const competencia = todas.find((x) => x.id === valor.competenciaId);
  const { data: desempenos = [] } = useDesempenos(valor.competenciaId || undefined, grado);
  const n = indice + 1;
  const marcados = desempenos
    .filter((d) => valor.desempenos.some((x) => x.desempenoId === d.id))
    .map((d) => d.id);

  return (
    <tr>
      <CeldaHoja falta={faltaCompetencia && !valor.competenciaId}>
        <SelectorHoja
          etiqueta={`Competencia ${n}`}
          opciones={ofrecidos(opciones, (o) => o.id === valor.competenciaId).map((o) => ({
            valor: o.id,
            texto: o.nombre,
          }))}
          seleccion={valor.competenciaId ? [valor.competenciaId] : []}
          disabled={solo}
          className="pr-5"
          onCambio={([id]) =>
            onCambio({ competenciaId: id ?? "", capacidades: [], desempenos: [] })
          }
        >
          {competencia?.nombre ?? <AyudaHoja>Elegir competencia</AyudaHoja>}
        </SelectorHoja>
        {!solo && <QuitarFilaHoja etiqueta={`Quitar competencia ${n}`} onClick={onQuitar} />}
      </CeldaHoja>
      <CeldaHoja>
        <SelectorHoja
          multiple
          etiqueta={`Capacidades de la competencia ${n}`}
          opciones={sinRepetir(competencia?.capacidades ?? [], valor.capacidades).map((c) => ({
            valor: c,
            texto: c,
          }))}
          seleccion={valor.capacidades}
          disabled={solo || !competencia}
          vacioLista="Primero elija la competencia."
          onCambio={(capacidades) => onCambio({ capacidades })}
        >
          {valor.capacidades.length > 0 ? (
            <VinetasHoja items={valor.capacidades} />
          ) : (
            <AyudaHoja>{competencia ? "Elegir capacidades" : M.vacio}</AyudaHoja>
          )}
        </SelectorHoja>
      </CeldaHoja>
      <CeldaHoja falta={faltaDesempenos}>
        <ListaHoja<DesempenoForm>
          items={valor.desempenos}
          texto={(d) => d.texto}
          conTexto={(d, texto) => ({ ...d, texto })}
          nuevo={(texto) => ({ texto })}
          etiqueta={`Desempeño precisado de la competencia ${n}`}
          placeholder={competencia ? "Elija del catálogo o escriba el suyo" : M.vacio}
          textoAgregar="Escribir uno propio"
          disabled={solo}
          onCambio={(d) => onCambio({ desempenos: d })}
        />
        {!solo && competencia && (
          <SelectorHoja
            multiple
            etiqueta={`Desempeños de ${grado}.° (catálogo)`}
            opciones={desempenos.map((d) => ({ valor: d.id, texto: d.texto }))}
            seleccion={marcados}
            vacioLista="No hay desempeños cargados para este grado; escriba el suyo."
            className="mt-[2pt] w-auto"
            onCambio={(ids) =>
              onCambio({
                desempenos: [
                  ...valor.desempenos.filter((x) => !x.desempenoId || ids.includes(x.desempenoId)),
                  ...desempenos
                    .filter((d) => ids.includes(d.id) && !marcados.includes(d.id))
                    .map((d) => ({ desempenoId: d.id, texto: d.texto })),
                ],
              })
            }
          >
            <span className="font-sans text-[8pt] font-medium text-(--hoja-accion)">
              Elegir del catálogo
            </span>
          </SelectorHoja>
        )}
      </CeldaHoja>
      <CeldaHoja>
        <TextoRico
          etiqueta={`Campo temático de la competencia ${n}`}
          placeholder="Campo temático"
          disabled={solo}
          valor={valor.campoTematico ?? ""}
          onCambio={(campoTematico) => onCambio({ campoTematico })}
        />
      </CeldaHoja>
    </tr>
  );
}

function TablaTransversales({
  valor,
  catalogo,
  solo,
  onCambio,
}: {
  valor: TransversalPlanificada[];
  catalogo: CompetenciaCatalogo[];
  solo: boolean;
  onCambio: (v: TransversalPlanificada[]) => void;
}) {
  const poner = (id: string, p: Partial<TransversalPlanificada>) =>
    onCambio(valor.map((t) => (t.competenciaId === id ? { ...t, ...p } : t)));
  return (
    <>
      <TablaHoja
        anchos={M.transversales.anchos}
        titulo={M.transversales.titulo}
        columnas={M.transversales.columnas}
      >
        {valor.map((t) => {
          const c = catalogo.find((x) => x.id === t.competenciaId);
          const nombre = c?.nombre ?? M.vacio;
          return (
            <tr key={t.competenciaId}>
              <CeldaHoja className="pr-6">
                {nombre}
                {!solo && (
                  <QuitarFilaHoja
                    etiqueta={`Quitar ${nombre}`}
                    onClick={() =>
                      onCambio(valor.filter((x) => x.competenciaId !== t.competenciaId))
                    }
                  />
                )}
              </CeldaHoja>
              <CeldaHoja>
                <SelectorHoja
                  multiple
                  etiqueta={`Capacidades de ${nombre}`}
                  opciones={sinRepetir(c?.capacidades ?? [], t.capacidades).map((x) => ({
                    valor: x,
                    texto: x,
                  }))}
                  seleccion={t.capacidades}
                  disabled={solo}
                  onCambio={(capacidades) => poner(t.competenciaId, { capacidades })}
                >
                  {t.capacidades.length > 0 ? (
                    <VinetasHoja items={t.capacidades} />
                  ) : (
                    <AyudaHoja>{solo ? M.vacio : "Elegir capacidades"}</AyudaHoja>
                  )}
                </SelectorHoja>
              </CeldaHoja>
              <CeldaHoja>
                <TextoRico
                  etiqueta={`Actividad que desarrolla de ${nombre}`}
                  placeholder="Actividad que desarrolla (opcional)"
                  disabled={solo}
                  valor={t.desempeno ?? ""}
                  onCambio={(desempeno) => poner(t.competenciaId, { desempeno })}
                />
              </CeldaHoja>
            </tr>
          );
        })}
      </TablaHoja>
      {!solo && (
        <SelectorHoja
          multiple
          etiqueta="Competencias transversales que trabaja (opcional)"
          opciones={ofrecidos(catalogo, (c) => valor.some((t) => t.competenciaId === c.id)).map(
            (c) => ({ valor: c.id, texto: c.nombre }),
          )}
          seleccion={valor.map((t) => t.competenciaId)}
          className="mt-[2pt] w-auto"
          onCambio={(ids) =>
            onCambio([
              ...valor.filter((t) => ids.includes(t.competenciaId)),
              ...ids
                .filter((id) => !valor.some((t) => t.competenciaId === id))
                .map((id) => ({ competenciaId: id, capacidades: [] })),
            ])
          }
        >
          <TextoAccion>Agregar competencia transversal (opcional)</TextoAccion>
        </SelectorHoja>
      )}
    </>
  );
}

function TablaEnfoques({
  valor,
  catalogo,
  solo,
  onCambio,
}: {
  valor: EnfoquePlanificado[];
  catalogo: EnfoqueCatalogo[];
  solo: boolean;
  onCambio: (v: EnfoquePlanificado[]) => void;
}) {
  const poner = (id: string, p: Partial<EnfoquePlanificado>) =>
    onCambio(valor.map((e) => (e.enfoqueId === id ? { ...e, ...p } : e)));
  return (
    <>
      <TablaHoja
        anchos={M.enfoques.anchos}
        titulo={M.enfoques.titulo}
        columnas={M.enfoques.columnas}
      >
        {valor.map((e) => {
          const c = catalogo.find((x) => x.id === e.enfoqueId);
          const nombre = c?.nombre ?? M.vacio;
          const acciones = (c?.valores ?? [])
            .filter((v) => e.valores.includes(v.nombre))
            .flatMap((v) => v.acciones);
          return (
            <tr key={e.enfoqueId}>
              <CeldaHoja className="pr-6">
                {nombre}
                {!solo && (
                  <QuitarFilaHoja
                    etiqueta={`Quitar ${nombre}`}
                    onClick={() => onCambio(valor.filter((x) => x.enfoqueId !== e.enfoqueId))}
                  />
                )}
              </CeldaHoja>
              <CeldaHoja>
                <SelectorHoja
                  multiple
                  etiqueta={`Valores de ${nombre}`}
                  opciones={ofrecidos(c?.valores ?? [], (v) => e.valores.includes(v.nombre)).map(
                    (v) => ({ valor: v.nombre, texto: v.nombre }),
                  )}
                  seleccion={e.valores}
                  disabled={solo}
                  onCambio={(valores) => {
                    // Al quitar un valor se quitan sus acciones del catálogo, no las escritas.
                    const retiradas = new Set(
                      (c?.valores ?? [])
                        .filter((v) => !valores.includes(v.nombre))
                        .flatMap((v) => v.acciones),
                    );
                    poner(e.enfoqueId, {
                      valores,
                      acciones: e.acciones.filter((a) => !retiradas.has(a)),
                    });
                  }}
                >
                  {e.valores.length > 0 ? (
                    <VinetasHoja items={e.valores} />
                  ) : (
                    <AyudaHoja>{solo ? M.vacio : "Elegir valores"}</AyudaHoja>
                  )}
                </SelectorHoja>
              </CeldaHoja>
              <CeldaHoja>
                <ListaHoja
                  items={e.acciones}
                  texto={(t) => t}
                  conTexto={(_, t) => t}
                  nuevo={(t) => t}
                  etiqueta={`Actividad de ${nombre}`}
                  placeholder="¿Qué actividad desarrolla?"
                  textoAgregar="Escribir una actividad"
                  disabled={solo}
                  onCambio={(a) => poner(e.enfoqueId, { acciones: a })}
                />
                {!solo && acciones.length > 0 && (
                  <SelectorHoja
                    multiple
                    etiqueta={`Actividades sugeridas de ${nombre}`}
                    opciones={acciones.map((a) => ({ valor: a, texto: a }))}
                    seleccion={e.acciones}
                    className="mt-[2pt] w-auto"
                    onCambio={(a) => poner(e.enfoqueId, { acciones: a })}
                  >
                    <span className="font-sans text-[8pt] font-medium text-(--hoja-accion)">
                      Elegir del catálogo
                    </span>
                  </SelectorHoja>
                )}
              </CeldaHoja>
            </tr>
          );
        })}
      </TablaHoja>
      {!solo && (
        <SelectorHoja
          multiple
          etiqueta="Enfoques transversales que trabaja (opcional)"
          opciones={ofrecidos(catalogo, (c) => valor.some((e) => e.enfoqueId === c.id)).map(
            (e) => ({ valor: e.id, texto: e.nombre }),
          )}
          seleccion={valor.map((e) => e.enfoqueId)}
          className="mt-[2pt] w-auto"
          onCambio={(ids) =>
            onCambio([
              ...valor.filter((e) => ids.includes(e.enfoqueId)),
              ...ids
                .filter((id) => !valor.some((e) => e.enfoqueId === id))
                .map((id) => ({ enfoqueId: id, valores: [], acciones: [] })),
            ])
          }
        >
          <TextoAccion>Agregar enfoque transversal (opcional)</TextoAccion>
        </SelectorHoja>
      )}
    </>
  );
}

function TablaMomentos({
  valor,
  solo,
  onCambio,
  proposito,
  onProposito,
  mapa,
  onMapa,
  tituloMapa,
  onTituloMapa,
  faltantes,
}: {
  valor: MomentoForm[];
  solo: boolean;
  onCambio: (v: MomentoForm[]) => void;
  proposito: string;
  onProposito: (v: string) => void;
  mapa: ConceptoMapa[];
  onMapa: (v: ConceptoMapa[]) => void;
  tituloMapa: string;
  onTituloMapa: (v: string) => void;
  faltantes: ReadonlySet<CampoObligatorio>;
}) {
  const de = (m: Momento): MomentoForm => valor.find((x) => x.momento === m) ?? { momento: m };
  const poner = (m: Momento, p: Partial<MomentoForm>) =>
    onCambio([...valor.filter((x) => x.momento !== m), { ...de(m), ...p }]);
  return (
    <TablaHoja
      id={ANCLAS_HOJA.secuencia}
      anchos={M.momentos.anchos}
      titulo={M.momentos.titulo}
      columnas={M.momentos.columnas}
    >
      {M.momentos.orden.map((m) => {
        const guia = MOMENTOS.find((x) => x.codigo === m);
        const x = de(m);
        return (
          <tr key={m}>
            <CeldaHoja negrita>{M.momentos.nombres[m]}</CeldaHoja>
            <CeldaHoja falta={faltantes.has(m) || (m === "inicio" && faltantes.has("proposito"))}>
              <TextoRico
                etiqueta={`Actividades estratégicas de ${guia?.nombre ?? m}`}
                placeholder={guia?.ejemplo}
                disabled={solo}
                className="min-h-[4.5em]"
                valor={x.actividades ?? ""}
                onCambio={(actividades) => poner(m, { actividades })}
              />
              {m === "inicio" && (
                <div className="flex items-start">
                  <span className="shrink-0 font-bold whitespace-pre">
                    {M.momentos.etiquetaProposito}
                  </span>
                  <TextoRico
                    etiqueta="Propósito de la sesión"
                    placeholder="¿Qué van a aprender hoy los estudiantes?"
                    disabled={solo}
                    valor={proposito}
                    onCambio={onProposito}
                  />
                </div>
              )}
              {m === "desarrollo" && (
                <MapaVisual
                  valor={mapa}
                  solo={solo}
                  onCambio={onMapa}
                  titulo={tituloMapa}
                  onTitulo={onTituloMapa}
                />
              )}
            </CeldaHoja>
            <CeldaHoja centrada falta={faltantes.has("minutos")}>
              <span className="inline-flex items-baseline justify-center gap-[2pt]">
                <NumeroHoja
                  etiqueta={`Minutos de ${guia?.nombre ?? m}`}
                  placeholder="0"
                  className="w-[3em] text-right"
                  disabled={solo}
                  valor={x.minutos}
                  onCambio={(minutos) => poner(m, { minutos })}
                />
                <span>min</span>
              </span>
            </CeldaHoja>
          </tr>
        );
      })}
    </TablaHoja>
  );
}

const MAXIMO_CONCEPTOS = 6;

function MapaVisual({
  valor,
  solo,
  onCambio,
  titulo,
  onTitulo,
}: {
  valor: ConceptoMapa[];
  solo: boolean;
  onCambio: (v: ConceptoMapa[]) => void;
  titulo: string;
  onTitulo: (v: string) => void;
}) {
  const poner = (i: number, p: Partial<ConceptoMapa>) =>
    onCambio(valor.map((c, k) => (k === i ? { ...c, ...p } : c)));
  return (
    <>
      {valor.length > 0 && (
        <TablaHoja
          anchos={valor.map(() => 100 / valor.length)}
          etiqueta="Mapa visual"
          titulo={
            <span className="flex items-start">
              <span className="shrink-0 whitespace-pre">{M.momentos.mapaVisual}</span>
              <TextoHoja
                etiqueta="Título del mapa visual"
                placeholder={M.momentos.mapaVisualTitulo}
                unaLinea
                maxLength={150}
                className="font-bold"
                disabled={solo}
                valor={titulo}
                onCambio={onTitulo}
              />
            </span>
          }
        >
          <tr>
            {valor.map((c, i) => (
              <CeldaHoja key={i} centrada>
                <TextoHoja
                  etiqueta={`Concepto ${i + 1}`}
                  placeholder="Concepto"
                  unaLinea
                  className="text-center font-bold"
                  disabled={solo}
                  valor={c.concepto}
                  onCambio={(concepto) => poner(i, { concepto })}
                />
                <TextoRico
                  etiqueta={`Definición ${i + 1}`}
                  placeholder="Definición"
                  className="text-center"
                  disabled={solo}
                  valor={c.definicion}
                  onCambio={(definicion) => poner(i, { definicion })}
                />
                {!solo && (
                  <QuitarFilaHoja
                    etiqueta={`Quitar concepto ${i + 1}`}
                    onClick={() => onCambio(valor.filter((_, k) => k !== i))}
                  />
                )}
              </CeldaHoja>
            ))}
          </tr>
        </TablaHoja>
      )}
      {!solo && valor.length < MAXIMO_CONCEPTOS && (
        <AccionHoja
          icono={PlusSignIcon}
          onClick={() => onCambio([...valor, { concepto: "", definicion: "" }])}
        >
          Agregar concepto al mapa visual (opcional)
        </AccionHoja>
      )}
    </>
  );
}

function TextoAccion({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 font-sans text-[8pt] font-medium text-(--hoja-accion)">
      + {children}
    </span>
  );
}
