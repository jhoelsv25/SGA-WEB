import { ListViewIcon } from "@hugeicons/core-free-icons";
import type { NavItem, NavSection } from "./types";
import { adminNavigation } from "./admin";
import { RUTA_TABLAS_SISTEMA, RUTAS_TABLAS, seccionTablasSistema } from "./tablas-sistema";

/** Ruta de inicio del panel; todo rol la ve. */
export const RUTA_INICIO = "/admin/dashboard";
/** Calendario escolar (feriados y suspensiones): visible en modo lectura para todo rol. */
export const RUTA_CALENDARIO = "/admin/calendario";

/**
 * Rutas que ya tienen página en `app/`. Una opción del menú sin página se oculta
 * para no llevar a un 404. Al crear una página nueva, agrega aquí su ruta.
 */
export const RUTAS_CON_PAGINA: ReadonlySet<string> = new Set([
  RUTA_INICIO,
  "/admin/users",
  "/admin/roles",
  "/admin/cargos",
  "/admin/audit",
  "/admin/curriculum",
  "/admin/secciones",
  "/admin/horarios",
  "/admin/personas",
  "/admin/docentes",
  "/admin/estudiantes",
  "/admin/apoderados",
  "/admin/enrollment",
  "/admin/comunicados",
  "/admin/notificaciones",
  "/admin/institucion",
  "/admin/accesos-credenciales",
  "/admin/pendientes-proyecto",
  "/admin/autorizaciones-bimestre",
  "/admin/configuracion",
  "/admin/turnos",
  "/admin/equipos",
  "/admin/variables",
  // Deshabilitado: integración directa con reloj biométrico ZKTeco.
  // "/admin/biometrico",
  // "/admin/biometrico/sincronizaciones",
  // "/admin/biometrico/equipos",
  // "/admin/biometrico/marcas-rechazadas",
  // "/admin/biometrico/usuarios-reloj",
  "/admin/aprobacion-dispositivos",
  "/admin/academic-years",
  "/admin/calendario",
  "/admin/mi-horario",
  "/admin/conducta",
  "/admin/libretas",
  "/admin/mis-libretas",
  "/admin/marcaciones-hoy",
  "/admin/marcacion-manual",
  "/admin/conciliacion-marcaciones",
  "/admin/importar-asistencia",
  "/admin/asistencia",
  "/admin/asistencia-seccion",
  "/admin/mi-asistencia",
  "/admin/mi-carne",
  "/admin/sesiones-hoy",
  "/admin/sesiones-hoy/planificaciones",
  "/admin/mis-sesiones",
  "/admin/mi-clase",
  "/admin/planificacion-sesiones",
  "/admin/catalogo-curricular",
  "/admin/justificaciones-sesion",
  "/admin/aula-virtual",
  "/admin/mis-estudiantes",
  "/admin/mis-calificaciones",
  "/admin/solicitudes-cambio-fecha",
  "/admin/materiales-bimestre",
  "/admin/ausencias-docentes",
  "/admin/mis-ausencias",
  "/admin/consolidados-docentes",
  "/admin/pendientes-seguimiento",
  "/admin/informe-horas-efectivas",
  "/admin/mi-seguimiento",
  "/admin/observaciones-aula",
  "/admin/mis-observaciones",
  "/admin/indicadores",
  "/admin/mis-indicadores",
  "/admin/reportes",
  RUTA_TABLAS_SISTEMA,
  ...RUTAS_TABLAS,
]);

interface OpcionesMenu {
  /** El Administrador ve todas las opciones con página. */
  esAdministrador: boolean;
  /** Rutas asignadas al rol activo en Roles-Menú (`user.menuRoutes`). */
  menuRoutes?: readonly string[];
}

/** La portada hereda el acceso de los catálogos existentes. */
export function tablasDelUsuario(opciones: OpcionesMenu) {
  return seccionTablasSistema.items.filter(({ link }) => puedeAbrirRuta(link, opciones));
}

function filtrarItems(
  items: NavItem[],
  esVisible: (item: NavItem) => boolean,
  resolverEnlace: (item: NavItem) => NavItem,
): NavItem[] {
  return items.flatMap((item) => {
    if (item.items?.length) {
      const hijos = filtrarItems(item.items, esVisible, resolverEnlace);
      // Grupo solo para pestañas: el menú conserva sus opciones como siempre.
      if (item.aplanarEnMenu) return hijos;
      // Un grupo con una sola opción visible la muestra directamente, sin un clic de más.
      if (hijos.length <= 1) return hijos;
      // El grupo enlaza a su primera opción visible, para no llevar a una ruta no asignada.
      return [{ ...item, link: hijos[0].link, items: hijos }];
    }
    return esVisible(item) ? [resolverEnlace(item)] : [];
  });
}

/** Pantallas que la API abre a cualquier sesión: no dependen de Roles-Menú y aparecen en el menú de todo rol. */
const RUTAS_LIBRES = [
  RUTA_INICIO,
  RUTA_CALENDARIO,
  "/admin/notificaciones",
  "/admin/comunicados",
  "/admin/conducta",
] as const;

const RUTAS_LIBRES_SET: ReadonlySet<string> = new Set(RUTAS_LIBRES);

/**
 * Menú del rol activo: catálogo único filtrado por las páginas que existen y, salvo para
 * el Administrador y las rutas libres, por las rutas asignadas en Roles-Menú.
 */
export function menuDelUsuario({ esAdministrador, menuRoutes = [] }: OpcionesMenu): NavSection[] {
  const asignadas = new Set(menuRoutes);

  const esVisible = (item: NavItem) => {
    if (!RUTAS_CON_PAGINA.has(item.link)) return false;
    if (item.ocultarAlAdministrador && esAdministrador) return false;
    if (RUTAS_LIBRES_SET.has(item.link) || esAdministrador) return true;
    if (asignadas.has(item.rutaPermiso ?? item.link)) return true;
    return Boolean(
      item.rutasIncluidas?.some((ruta) => RUTAS_CON_PAGINA.has(ruta) && asignadas.has(ruta)),
    );
  };

  const resolverEnlace = (item: NavItem): NavItem => {
    if (
      esAdministrador ||
      RUTAS_LIBRES_SET.has(item.link) ||
      asignadas.has(item.rutaPermiso ?? item.link)
    ) {
      return item;
    }
    const alternativa = item.rutasIncluidas?.find(
      (ruta) => RUTAS_CON_PAGINA.has(ruta) && asignadas.has(ruta),
    );
    return alternativa ? { ...item, link: alternativa } : item;
  };

  return adminNavigation
    .filter((seccion) => !esAdministrador || !seccion.ocultarAlAdministrador)
    .map((seccion): NavSection => {
      if (seccion === seccionTablasSistema) {
        const tablas = tablasDelUsuario({ esAdministrador, menuRoutes });
        return {
          items:
            tablas.length > 0
              ? [
                  {
                    id: "admin-tablas-sistema",
                    label: "Tablas del sistema",
                    link: RUTA_TABLAS_SISTEMA,
                    icon: ListViewIcon,
                    rutasIncluidas: tablas.map(({ link }) => link),
                    terminosBusqueda: tablas.map(({ label }) => label),
                  },
                ]
              : [],
        };
      }

      const items = filtrarItems(seccion.items, esVisible, resolverEnlace);
      const [primero] = items;
      const aplanar = items.length === 1 && primero.mostrarHijosSiEsUnico && primero.items;
      return { ...seccion, items: aplanar || items };
    })
    .filter((seccion) => seccion.items.length > 0);
}

const dentroDe = (pathname: string, ruta: string) =>
  pathname === ruta || pathname.startsWith(`${ruta}/`);

const hojas = (items: NavItem[]): NavItem[] =>
  items.flatMap((item) => (item.items?.length ? hojas(item.items) : [item]));

/**
 * Indica si el rol activo puede abrir una dirección del panel, aunque la escriba a mano. Manda la
 * opción del menú más específica que la contiene; lo que no está en el menú no se restringe aquí
 * (la API sigue aplicando sus permisos).
 */
export function puedeAbrirRuta(
  pathname: string,
  { esAdministrador, menuRoutes = [] }: OpcionesMenu,
): boolean {
  if (pathname === RUTA_TABLAS_SISTEMA || pathname === `${RUTA_TABLAS_SISTEMA}/`) {
    return tablasDelUsuario({ esAdministrador, menuRoutes }).length > 0;
  }
  if (RUTAS_LIBRES.some((ruta) => dentroDe(pathname, ruta))) return true;

  const coincidencias = hojas(adminNavigation.flatMap((seccion) => seccion.items)).flatMap((item) =>
    [item.link, ...(item.rutasIncluidas ?? [])]
      .filter((ruta) => dentroDe(pathname, ruta))
      .map((ruta) => ({ ruta, item })),
  );
  if (coincidencias.length === 0) return true;

  const largo = Math.max(...coincidencias.map((c) => c.ruta.length));
  return coincidencias
    .filter((c) => c.ruta.length === largo)
    .some(({ ruta, item }) => {
      if (esAdministrador) return !item.ocultarAlAdministrador;
      return [ruta, item.rutaPermiso ?? item.link].some((r) => menuRoutes.includes(r));
    });
}

/** Pestañas de la pantalla en la que está el usuario, si pertenece a un grupo de una sola entrada. */
export function pestanasDelModulo(
  pathname: string,
  { esAdministrador, menuRoutes = [] }: OpcionesMenu,
): NavItem[] {
  const asignadas = new Set(menuRoutes);
  const grupos = adminNavigation
    .flatMap((seccion) => seccion.items)
    .filter((item) => item.unaSolaEntrada && item.items?.length);
  const rutasDe = (hijo: NavItem) => [hijo.link, ...(hijo.rutasIncluidas ?? [])];
  // El grupo cuya opción contiene la ruta con mayor precisión (Planificaciones cuelga de Seguimiento).
  const candidatos = grupos.flatMap((grupo) =>
    (grupo.items ?? []).flatMap((hijo) =>
      rutasDe(hijo)
        .filter((ruta) => dentroDe(pathname, ruta))
        .map((ruta) => ({ grupo, largo: ruta.length })),
    ),
  );
  if (candidatos.length === 0) return [];
  const { grupo } = candidatos.sort((x, y) => y.largo - x.largo)[0];
  return (grupo.items ?? []).filter((hijo) => {
    if (!RUTAS_CON_PAGINA.has(hijo.link)) return false;
    if (hijo.ocultarAlAdministrador && esAdministrador) return false;
    if (esAdministrador) return true;
    return asignadas.has(hijo.rutaPermiso ?? hijo.link);
  });
}
