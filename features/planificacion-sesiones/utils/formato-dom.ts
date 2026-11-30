/** Paso entre el campo editable (DOM) y el texto con marcas de `formato.ts`. */
import {
  aCaracteres,
  alternarLista,
  deCaracteres,
  escribir,
  leer,
  PREFIJO_LISTA,
  sinFormato,
  textoPlano,
  type Linea,
  type TipoLista,
  type Tramo,
} from "./formato";

const BLOQUES = new Set(["DIV", "P", "LI", "TR", "UL", "OL", "TABLE", "H1", "H2", "H3", "H4"]);
const OMITIR = new Set(["SCRIPT", "STYLE", "HEAD", "TITLE", "META"]);

type Marcas = Omit<Tramo, "t">;

function marcasDe(el: HTMLElement, heredadas: Marcas): Marcas {
  const etiqueta = el.tagName;
  const { fontWeight, fontStyle, textDecoration, textDecorationLine } = el.style;
  let { b, i, u } = heredadas;
  if (etiqueta === "B" || etiqueta === "STRONG") b = true;
  if (etiqueta === "I" || etiqueta === "EM") i = true;
  if (etiqueta === "U" || etiqueta === "INS") u = true;
  // El estilo manda: Google Docs envuelve todo en un <b> con peso normal
  if (fontWeight) b = fontWeight === "bold" || fontWeight === "bolder" || Number(fontWeight) >= 600;
  if (fontStyle) i = fontStyle === "italic";
  if (`${textDecoration} ${textDecorationLine}`.includes("underline")) u = true;
  return { b, i, u };
}

/** Líneas con formato de un nodo. `externo`: viene del portapapeles, con espacios de HTML. */
function leerNodo(raiz: Node, externo = false): Linea[] {
  const lineas: Linea[] = [[]];
  const actual = () => lineas[lineas.length - 1];
  const visitar = (nodo: Node, marcas: Marcas) => {
    if (nodo.nodeType === Node.TEXT_NODE) {
      let texto = nodo.textContent ?? "";
      if (externo) texto = texto.replace(/[ \t\r\n]+/g, " ");
      texto
        .replace(/\u00a0/g, " ")
        .split("\n")
        .forEach((parte, k) => {
          if (k > 0) lineas.push([]);
          if (parte) actual().push({ t: parte, ...marcas });
        });
      return;
    }
    let propias = marcas;
    let bloque = false;
    if (nodo.nodeType === Node.ELEMENT_NODE) {
      const el = nodo as HTMLElement;
      if (OMITIR.has(el.tagName)) return;
      if (el.tagName === "BR") {
        lineas.push([]);
        return;
      }
      propias = marcasDe(el, marcas);
      bloque = BLOQUES.has(el.tagName);
    }
    if (bloque && actual().length > 0) lineas.push([]);
    nodo.childNodes.forEach((hijo) => visitar(hijo, propias));
    if (bloque && actual().length > 0) lineas.push([]);
  };
  // La raíz es el campo mismo: no cuenta como párrafo
  raiz.childNodes.forEach((hijo) => visitar(hijo, { b: false, i: false, u: false }));
  return lineas;
}

function terminaEnSalto(nodo: Node): boolean {
  let ultimo = nodo.lastChild;
  while (ultimo?.nodeType === Node.TEXT_NODE && !ultimo.textContent) {
    ultimo = ultimo.previousSibling;
  }
  if (!ultimo) return false;
  return ultimo.nodeName === "BR" || terminaEnSalto(ultimo);
}

/** Lo escrito en el campo. */
export function leerCampo(el: HTMLElement): string {
  const lineas = leerNodo(el);
  // El navegador deja un salto de más al final para poder escribir en la línea vacía
  if (lineas.length > 1 && lineas[lineas.length - 1].length === 0 && terminaEnSalto(el)) {
    lineas.pop();
  }
  return escribir(lineas);
}

/** Lo copiado de Word u otra página, solo con negrita, cursiva y subrayado. */
export function leerPortapapeles(datos: DataTransfer): Linea[] {
  const html = datos.getData("text/html");
  const delHtml = html
    ? leerNodo(new DOMParser().parseFromString(html, "text/html").body, true)
    : [];
  const conFormato = delHtml.some((l) => l.some((x) => x.b || x.i || x.u));
  const lineas = conFormato ? delHtml : leer(datos.getData("text/plain"));
  // Word separa la viñeta con tabuladores o varios espacios
  const limpias = lineas.map((linea) => {
    const plano = linea.map((x) => x.t).join("");
    const vineta = /^\s*(?:[•·▪◦]|o(?=\s{2}|\t))\s*/.exec(plano);
    if (!vineta) return linea;
    return deCaracteres([...sinFormato("• "), ...aCaracteres([linea]).slice(vineta[0].length)])[0];
  });
  if (!conFormato || limpias.length < 2) return limpias;
  return limpias.filter((l) => l.some((x) => x.t.trim()));
}

const escapar = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function pintar(el: HTMLElement, texto: string) {
  const lineas = leer(texto);
  let html = lineas
    .map((linea) =>
      linea
        .map((x) =>
          (["u", "i", "b"] as const).reduce(
            (s, m) => (x[m] ? `<${m}>${s}</${m}>` : s),
            escapar(x.t),
          ),
        )
        .join(""),
    )
    .join("<br>");
  if (lineas.length > 1 && lineas[lineas.length - 1].length === 0) html += "<br>";
  el.innerHTML = html;
}

/** Posición en el texto sin marcas; cada salto de línea cuenta uno. */
function posicion(raiz: HTMLElement, nodo: Node, desplazamiento: number): number {
  const rango = document.createRange();
  rango.setStart(raiz, 0);
  rango.setEnd(nodo, desplazamiento);
  return textoPlano(escribir(leerNodo(rango.cloneContents()))).length;
}

export function seleccionDe(el: HTMLElement): [number, number] {
  const seleccion = window.getSelection();
  if (seleccion?.rangeCount) {
    const r = seleccion.getRangeAt(0);
    if (el.contains(r.startContainer) && el.contains(r.endContainer)) {
      return [
        posicion(el, r.startContainer, r.startOffset),
        posicion(el, r.endContainer, r.endOffset),
      ];
    }
  }
  const final = textoPlano(leerCampo(el)).length;
  return [final, final];
}

/** Punto del DOM de una posición; solo para campos recién pintados. */
function punto(el: HTMLElement, destino: number): [Node, number] {
  const recorrido = document.createTreeWalker(el, NodeFilter.SHOW_ALL);
  let contados = 0;
  let final: [Node, number] = [el, 0];
  for (let nodo = recorrido.nextNode(); nodo; nodo = recorrido.nextNode()) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      const largo = nodo.textContent?.length ?? 0;
      if (destino <= contados + largo) return [nodo, destino - contados];
      contados += largo;
      final = [nodo, largo];
    } else if (nodo.nodeName === "BR" && nodo.parentNode) {
      const indice = Array.prototype.indexOf.call(nodo.parentNode.childNodes, nodo) as number;
      if (destino <= contados) return [nodo.parentNode, indice];
      contados += 1;
      final = [nodo.parentNode, indice + 1];
    }
  }
  return final;
}

export function ponerCursor(el: HTMLElement, desde = Number.MAX_SAFE_INTEGER, hasta = desde) {
  const rango = document.createRange();
  rango.setStart(...punto(el, desde));
  rango.setEnd(...punto(el, hasta));
  const seleccion = window.getSelection();
  seleccion?.removeAllRanges();
  seleccion?.addRange(rango);
}

/** Cambia la selección por las líneas dadas y deja el cursor al final de lo insertado. */
export function insertar(el: HTMLElement, lineas: Linea[]) {
  const [desde, hasta] = seleccionDe(el);
  const actual = aCaracteres(leer(leerCampo(el)));
  const nuevos = aCaracteres(lineas);
  const resultado = [...actual.slice(0, desde), ...nuevos, ...actual.slice(hasta)];
  pintar(el, escribir(deCaracteres(resultado)));
  ponerCursor(el, desde + nuevos.length);
}

/** Enter: nueva línea; en una lista sigue la numeración y un elemento vacío la termina. */
export function saltoDeLinea(el: HTMLElement) {
  const [desde] = seleccionDe(el);
  const plano = textoPlano(leerCampo(el));
  const inicio = plano.lastIndexOf("\n", desde - 1) + 1;
  const linea = plano.slice(inicio).split("\n")[0];
  const prefijo = PREFIJO_LISTA.exec(linea)?.[0];
  if (prefijo && linea === prefijo) {
    ponerCursor(el, inicio, inicio + prefijo.length);
    insertar(el, [[]]);
    return;
  }
  const numero = prefijo ? Number.parseInt(prefijo, 10) : Number.NaN;
  const siguiente = !prefijo ? "" : Number.isNaN(numero) ? "• " : `${numero + 1}. `;
  insertar(el, [[], siguiente ? [{ t: siguiente, b: false, i: false, u: false }] : []]);
}

/** Viñetas o números en las líneas seleccionadas; avisa como si se hubiera escrito. */
export function listaEnCampo(el: HTMLElement, tipo: TipoLista) {
  const [desde, hasta] = seleccionDe(el);
  const texto = leerCampo(el);
  const antes = textoPlano(texto);
  const lineaDe = (p: number) => antes.slice(0, p).split("\n").length - 1;
  const primera = lineaDe(desde);
  const ultima = lineaDe(hasta);
  const nuevas = alternarLista(leer(texto), primera, ultima, tipo);
  pintar(el, escribir(nuevas));
  const finales = nuevas.slice(0, ultima + 1);
  ponerCursor(el, textoPlano(escribir(finales)).length);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
