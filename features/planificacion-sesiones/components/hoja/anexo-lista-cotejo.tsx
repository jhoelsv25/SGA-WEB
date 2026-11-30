import { Spinner } from "@/components/common/spinner";
import { DOCUMENTO_SESION as M } from "../../consts";
import { useEstudiantes } from "../../hooks";
import { TextoRico } from "./texto-rico";
import { CeldaHoja, Formato, TablaHoja } from "./hoja";

interface Indicador {
  criterio: string;
  descripcion: string;
}

/**
 * Lo que el docente escribe de la lista de cotejo (RF-024 V3): la finalidad y la descripción de
 * cada indicador. El resto del anexo (datos y estudiantes) lo pone el sistema al exportar.
 */
export function AnexoListaCotejo({
  finalidad,
  criterios,
  solo,
  horarioId,
  seccionesAdicionales,
  onFinalidad,
  onCriterios,
}: {
  finalidad: string;
  criterios: Indicador[];
  solo: boolean;
  horarioId: string;
  seccionesAdicionales: string[];
  onFinalidad: (t: string) => void;
  onCriterios: (lista: Indicador[]) => void;
}) {
  const secciones = useEstudiantes(horarioId, seccionesAdicionales);
  return (
    <section className="mt-[24pt]">
      <TablaHoja
        anchos={[M.listaCotejo.anchos[0], 100 - M.listaCotejo.anchos[0]]}
        titulo={`${M.listaCotejo.anexo}: ${M.listaCotejo.titulo}`}
      >
        <tr>
          <CeldaHoja encabezadoFila etiqueta>
            {M.listaCotejo.filas.finalidad}
          </CeldaHoja>
          <CeldaHoja>
            <TextoRico
              etiqueta="Finalidad de la lista de cotejo"
              placeholder="Escriba para qué se aplica esta lista de cotejo"
              disabled={solo}
              valor={finalidad}
              onCambio={onFinalidad}
            />
          </CeldaHoja>
        </tr>
      </TablaHoja>
      <TablaHoja
        anchos={[38, 62]}
        columnas={["INDICADOR", "DESCRIPCIÓN"]}
        etiqueta="Indicadores de la lista de cotejo"
      >
        {criterios.map((c, i) => (
          <tr key={i}>
            <CeldaHoja negrita>
              <Formato texto={c.criterio || M.vacio} />
            </CeldaHoja>
            <CeldaHoja>
              <TextoRico
                etiqueta={`Descripción del indicador ${i + 1}`}
                placeholder="Cómo se reconoce que lo cumple"
                disabled={solo}
                valor={c.descripcion}
                onCambio={(descripcion) =>
                  onCriterios(criterios.map((x, k) => (k === i ? { ...x, descripcion } : x)))
                }
              />
            </CeldaHoja>
          </tr>
        ))}
      </TablaHoja>
      {criterios.length === 0 && (
        <p className="mt-[3pt] font-sans text-[8pt] text-(--hoja-tenue) print:hidden">
          Los indicadores son los criterios que escriba en la sección VII.
        </p>
      )}
      {secciones.isLoading && <Spinner className="mx-auto mt-[6pt] size-5" />}
      {secciones.isError && (
        <p className="mt-[3pt] text-(--hoja-peligro)">{secciones.error.message}</p>
      )}
      {secciones.data?.map((s) => (
        <TablaHoja
          key={s.seccion}
          anchos={[8, 92]}
          titulo={`Sección ${s.seccion}`}
          columnas={["N°", "Apellidos y Nombres"]}
        >
          {s.estudiantes.map((nombre, i) => (
            <tr key={i}>
              <CeldaHoja centrada>{i + 1}</CeldaHoja>
              <CeldaHoja>{nombre}</CeldaHoja>
            </tr>
          ))}
          {s.estudiantes.length === 0 && (
            <tr>
              <CeldaHoja>—</CeldaHoja>
              <CeldaHoja>Sin estudiantes matriculados</CeldaHoja>
            </tr>
          )}
        </TablaHoja>
      ))}
    </section>
  );
}
