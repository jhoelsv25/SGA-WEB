/**
 * Formato básico del texto de la sesión (negrita, cursiva y subrayado). Se guarda como texto con
 * las marcas `[b]`, `[i]` y `[u]`, que se cierran en la misma línea; nunca se guarda HTML.
 * La API lee el mismo formato para el PDF y el Word (`formato.util.ts`).
 */
export interface Tramo {
  t: string;
  b: boolean;
  i: boolean;
  u: boolean;
}

export type Linea = Tramo[];

export type TipoLista = "vinetas" | "numeros";

const MARCAS = ["b", "i", "u"] as const;
const ETIQUETA = /\[(\/?)([biu])\]/g;

/** Línea de lista: viñeta o número al empezar. */
export const PREFIJO_LISTA = /^(?:• |\d{1,3}\. )/;

const SIN_MARCAS = { b: false, i: false, u: false };

function leerLinea(linea: string): Linea {
  const etiquetas = [...linea.matchAll(ETIQUETA)];
  // Solo cuentan las que abren y cierran: un «[i]» suelto es texto
  const validas = new Set<number>();
  const abiertas: number[] = [];
  etiquetas.forEach((x, n) => {
    if (!x[1]) {
      abiertas.push(n);
      return;
    }
    for (let k = abiertas.length - 1; k >= 0; k--) {
      if (etiquetas[abiertas[k]][2] === x[2]) {
        validas.add(abiertas[k]).add(n);
        abiertas.splice(k, 1);
        return;
      }
    }
  });

  const tramos: Linea = [];
  const activas = { b: 0, i: 0, u: 0 };
  let desde = 0;
  const agregar = (hasta: number) => {
    if (hasta > desde) {
      tramos.push({
        t: linea.slice(desde, hasta),
        b: activas.b > 0,
        i: activas.i > 0,
        u: activas.u > 0,
      });
    }
  };
  etiquetas.forEach((x, n) => {
    if (!validas.has(n)) return;
    agregar(x.index);
    activas[x[2] as (typeof MARCAS)[number]] += x[1] ? -1 : 1;
    desde = x.index + x[0].length;
  });
  agregar(linea.length);
  return tramos;
}

export const leer = (texto: string): Linea[] => texto.replace(/\r/g, "").split("\n").map(leerLinea);

function unir(linea: Linea): Linea {
  const salida: Linea = [];
  for (const tramo of linea) {
    const previo = salida.at(-1);
    if (previo && MARCAS.every((m) => previo[m] === tramo[m])) previo.t += tramo.t;
    else salida.push({ ...tramo });
  }
  return salida;
}

export function escribir(lineas: Linea[]): string {
  return lineas
    .map((linea) =>
      unir(linea)
        .map((x) =>
          x.t.trim() ? MARCAS.reduceRight((s, m) => (x[m] ? `[${m}]${s}[/${m}]` : s), x.t) : x.t,
        )
        .join(""),
    )
    .join("\n");
}

const planoDeLinea = (linea: Linea) => linea.map((x) => x.t).join("");

/** El texto sin las marcas. */
export const textoPlano = (texto: string) => leer(texto).map(planoDeLinea).join("\n");

/** Un elemento por carácter, con «\n» entre líneas: así se corta y pega sin romper las marcas. */
export const aCaracteres = (lineas: Linea[]): Tramo[] =>
  lineas.flatMap((linea, n) => [
    ...(n > 0 ? [{ t: "\n", ...SIN_MARCAS }] : []),
    ...linea.flatMap((x) => x.t.split("").map((t) => ({ ...x, t }))),
  ]);

export function deCaracteres(caracteres: Tramo[]): Linea[] {
  const lineas: Linea[] = [[]];
  for (const c of caracteres) {
    if (c.t === "\n") lineas.push([]);
    else lineas[lineas.length - 1].push(c);
  }
  return lineas.map(unir);
}

export const sinFormato = (t: string): Tramo[] => t.split("").map((c) => ({ t: c, ...SIN_MARCAS }));

function recortar(caracteres: Tramo[]): Tramo[] {
  let desde = 0;
  let hasta = caracteres.length;
  while (desde < hasta && !caracteres[desde].t.trim()) desde++;
  while (hasta > desde && !caracteres[hasta - 1].t.trim()) hasta--;
  return caracteres.slice(desde, hasta);
}

/** Separa los elementos que llegaron seguidos en un mismo texto («uno • dos»). */
export function separarVinetas(texto: string): string[] {
  return leer(texto).flatMap((linea) => {
    const partes: Tramo[][] = [[]];
    for (const c of aCaracteres([linea])) {
      if (c.t === "•") partes.push([]);
      else partes[partes.length - 1].push(c);
    }
    return partes
      .map(recortar)
      .filter((p) => p.length > 0)
      .map((p) => escribir(deCaracteres(p)));
  });
}

/** Las viñetas seguidas pasan a una por línea; las líneas que ya están bien no se tocan. */
export const unaPorLinea = (texto: string): string =>
  texto
    .split("\n")
    .flatMap((linea) => {
      const partes = separarVinetas(linea);
      return partes.length > 1 ? partes.map((p) => `• ${p}`) : [linea];
    })
    .join("\n");

/** Pone o quita viñetas o números en las líneas `desde`…`hasta`. */
export function alternarLista(
  lineas: Linea[],
  desde: number,
  hasta: number,
  tipo: TipoLista,
): Linea[] {
  const patron = tipo === "vinetas" ? /^• / : /^\d{1,3}\. /;
  const tocadas = lineas.slice(desde, hasta + 1);
  const quitar = tocadas.every((l) => patron.test(planoDeLinea(l)));
  let numero = 0;
  const nuevas = tocadas.map((linea) => {
    const previo = PREFIJO_LISTA.exec(planoDeLinea(linea))?.[0].length ?? 0;
    const resto = aCaracteres([linea]).slice(previo);
    if (quitar) return deCaracteres(resto)[0];
    // Las líneas en blanco entre elementos no llevan marca
    if (resto.length === 0 && tocadas.length > 1) return linea;
    const prefijo = tipo === "vinetas" ? "• " : `${++numero}. `;
    return deCaracteres([...sinFormato(prefijo), ...resto])[0];
  });
  return [...lineas.slice(0, desde), ...nuevas, ...lineas.slice(hasta + 1)];
}
