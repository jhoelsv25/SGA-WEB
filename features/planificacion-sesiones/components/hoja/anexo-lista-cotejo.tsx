import { DOCUMENTO_SESION as M } from "../../consts";
import { TextoHoja } from "./campos-hoja";
import { CeldaHoja, TablaHoja } from "./hoja";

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
  onFinalidad,
  onCriterios,
}: {
  finalidad: string;
  criterios: Indicador[];
  solo: boolean;
  onFinalidad: (t: string) => void;
  onCriterios: (lista: Indicador[]) => void;
}) {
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
            <TextoHoja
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
            <CeldaHoja negrita>{c.criterio || M.vacio}</CeldaHoja>
            <CeldaHoja>
              <TextoHoja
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
      <p className="mt-[3pt] font-sans text-[8pt] text-(--hoja-tenue) print:hidden">
        {criterios.length === 0
          ? "Los indicadores son los criterios que escriba en la sección VII."
          : "El Word y el PDF agregan este anexo con los estudiantes matriculados de cada sección."}
      </p>
    </section>
  );
}
