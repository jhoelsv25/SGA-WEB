import * as React from "react";
import { cn } from "@/lib/utils";
import { DOCUMENTO_SESION, HOJA_A4 } from "../../consts";
import { aCaracteres, deCaracteres, leer, PREFIJO_LISTA, textoPlano } from "../../utils/formato";

const COLORES = DOCUMENTO_SESION.colores;

/**
 * Primitivas de la «hoja» que imita el Word exportado (`sesion-docx.util.ts` de la API): página A4
 * blanca, un solo tamaño de letra, filas compactas, borde de 0,5 pt y los colores del modelo.
 * La hoja es papel: se ve blanca también en el tema oscuro, por eso sus colores son fijos y
 * salen del documento, no de los tokens del tema.
 */
const PAPEL: React.CSSProperties & Record<`--${string}`, string> = {
  "--hoja-papel": "#ffffff",
  "--hoja-tinta": "#000000",
  "--hoja-borde": `#${COLORES.borde}`,
  "--hoja-titulo": `#${COLORES.titulo}`,
  "--hoja-encabezado": `#${COLORES.etiqueta}`,
  "--hoja-institucion": `#${COLORES.institucion}`,
  "--hoja-detalle": `#${COLORES.detalle}`,
  "--hoja-tenue": "#6b6b6b",
  "--hoja-campo": "#eef4fb",
  "--hoja-accion": "#1d4ed8",
  "--hoja-ok": "#166534",
  "--hoja-aviso": "#92400e",
  "--hoja-peligro": "#b91c1c",
  "--hoja-falta": "#f3d3dd",
  "--hoja-copiado": "#e9ddfb",
  width: HOJA_A4.ancho,
  minHeight: HOJA_A4.alto,
  padding: HOJA_A4.margen,
  fontFamily: HOJA_A4.fuente,
  fontSize: HOJA_A4.letra,
  lineHeight: 1.2,
  colorScheme: "light",
};

/** Mesa gris con la hoja centrada; en pantallas angostas la hoja se desplaza dentro, no la página. */
export function Hoja({ children, etiqueta }: { children: React.ReactNode; etiqueta: string }) {
  return (
    <div className="bg-muted/60 border-border/70 w-full min-w-0 overflow-x-auto rounded-2xl border p-3 sm:p-6">
      <article
        aria-label={etiqueta}
        style={PAPEL}
        className="mx-auto shrink-0 bg-(--hoja-papel) text-(--hoja-tinta) shadow-[0_1px_3px_rgba(0,0,0,0.18),0_8px_24px_rgba(0,0,0,0.12)]"
      >
        {children}
      </article>
    </div>
  );
}

/** Tabla de ancho completo con el título de la sección, las columnas y anchos del documento. */
export function TablaHoja({
  anchos,
  titulo,
  columnas,
  children,
  etiqueta,
  id,
}: {
  anchos: readonly number[];
  titulo?: React.ReactNode;
  columnas?: readonly React.ReactNode[] | null;
  children: React.ReactNode;
  etiqueta?: string;
  id?: string;
}) {
  const encabezado = "border border-(--hoja-borde) px-[4pt] py-[1pt] align-top font-bold";
  return (
    <table
      id={id}
      aria-label={etiqueta ?? (typeof titulo === "string" ? titulo : undefined)}
      className="mt-[3pt] w-full table-fixed border-collapse scroll-mt-24 border border-(--hoja-borde)"
    >
      <colgroup>
        {anchos.map((a, i) => (
          <col key={i} style={{ width: `${a}%` }} />
        ))}
      </colgroup>
      {(titulo || columnas) && (
        <thead>
          {titulo && (
            <tr>
              <th
                colSpan={anchos.length}
                className={cn(encabezado, "bg-(--hoja-titulo) text-left")}
              >
                {titulo}
              </th>
            </tr>
          )}
          {columnas && (
            <tr>
              {columnas.map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(encabezado, "bg-(--hoja-encabezado) text-center")}
                >
                  {c}
                </th>
              ))}
            </tr>
          )}
        </thead>
      )}
      <tbody>{children}</tbody>
    </table>
  );
}

/** Celda con el borde y los márgenes internos del Word (20/80 twips). */
export function CeldaHoja({
  children,
  className,
  negrita,
  centrada,
  encabezadoFila,
  etiqueta,
  falta,
  copiado,
}: {
  children?: React.ReactNode;
  className?: string;
  negrita?: boolean;
  centrada?: boolean;
  /** Primera columna de los datos informativos: es la etiqueta de la fila. */
  encabezadoFila?: boolean;
  /** Etiqueta sombreada y en negrita, como en el modelo. */
  etiqueta?: boolean;
  /** Obligatorio sin llenar: se pinta de guindo. */
  falta?: boolean;
  /** Copiado de la sesión anterior: se pinta de morado. */
  copiado?: boolean;
}) {
  const clases = cn(
    "group/celda relative border border-(--hoja-borde) px-[4pt] py-[1pt] text-left align-top break-words",
    (negrita || etiqueta) && "font-bold",
    etiqueta && "bg-(--hoja-encabezado)",
    centrada && "text-center",
    copiado && "bg-(--hoja-copiado) print:bg-transparent",
    falta && "bg-(--hoja-falta) ring-1 ring-[#7a1f3d] ring-inset print:bg-transparent",
    className,
  );
  return encabezadoFila ? (
    <th scope="row" className={clases}>
      {children}
    </th>
  ) : (
    <td className={clases}>{children}</td>
  );
}

/** Texto con su negrita, cursiva, subrayado y saltos de línea. */
export function Formato({ texto, sinPrimeros = 0 }: { texto: string; sinPrimeros?: number }) {
  const lineas = sinPrimeros
    ? deCaracteres(aCaracteres(leer(texto)).slice(sinPrimeros))
    : leer(texto);
  return (
    <span className="whitespace-pre-wrap">
      {lineas.map((linea, n) => (
        <React.Fragment key={n}>
          {n > 0 && "\n"}
          {linea.map((x, k) => (
            <span key={k} className={cn(x.b && "font-bold", x.i && "italic", x.u && "underline")}>
              {x.t}
            </span>
          ))}
        </React.Fragment>
      ))}
    </span>
  );
}

/** Lista con viñetas como las del Word; si no hay elementos, el documento pone «—». */
export function VinetasHoja({ items, vacio = "—" }: { items: readonly string[]; vacio?: string }) {
  const llenos = items.filter((i) => i.trim());
  if (llenos.length === 0) return <p>{vacio}</p>;
  return (
    <ul className="list-disc pl-[12pt]">
      {llenos.map((item, k) => {
        const plano = textoPlano(item);
        // Lo que ya trae viñeta o número no lleva una segunda
        const vineta = plano.startsWith("• ");
        return (
          <li
            key={`${k}-${item}`}
            className={cn(!vineta && PREFIJO_LISTA.test(plano) && "list-none")}
          >
            <Formato texto={item} sinPrimeros={vineta ? 2 : 0} />
          </li>
        );
      })}
    </ul>
  );
}

/** Texto con saltos de línea; vacío se ve «—» como en el Word. */
export function LineasHoja({ texto, vacio = "—" }: { texto: string | null; vacio?: string }) {
  return <p className="whitespace-pre-wrap">{texto?.trim() ? <Formato texto={texto} /> : vacio}</p>;
}

/** Espacio de firmas al pie, sin bordes, con el nombre de quien firma. */
export function FirmasHoja({
  linea,
  roles,
  nombres,
}: {
  linea: string;
  roles: readonly string[];
  nombres: readonly (string | null | undefined)[];
}) {
  return (
    <div className="mt-[32pt] grid grid-cols-2 text-center">
      {roles.map((r, i) => (
        <div key={r}>
          <p>{linea}</p>
          {nombres[i] && <p>{nombres[i]}</p>}
          <p className="font-bold">{r}</p>
        </div>
      ))}
    </div>
  );
}
