import type { VariableSistema } from "../types";

export interface UbicacionPermiso {
  seccion: string;
  opcion: string;
}

/** Orden de las secciones tal como aparecen en la barra lateral (`adminNavigation`). */
export const SECCIONES_PERMISOS_ORDEN: readonly string[] = [
  "Estructura académica",
  "Comunidad y matrícula",
  "Seguimiento docente",
  "Reportes e indicadores",
  "Seguridad y accesos",
  "Kiosko y sesiones",
  "Configuración del sistema",
  "Tablas del sistema",
  "Otras opciones",
];

/**
 * Mapa de cada variable `permiso.*` hacia su sección y opción del menú lateral.
 * Permite organizar los permisos en «Variables y reglas» con la misma estructura del sistema.
 */
export const PERMISO_UBICACION: Record<string, UbicacionPermiso> = {
  // Estructura académica
  "permiso.anio_escolar.administrar": {
    seccion: "Estructura académica",
    opcion: "Año académico",
  },
  "permiso.grados.consultar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },
  "permiso.grados.administrar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },
  "permiso.cursos.consultar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },
  "permiso.cursos.administrar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },
  "permiso.plan_estudios.consultar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },
  "permiso.plan_estudios.administrar": {
    seccion: "Estructura académica",
    opcion: "Grados y cursos",
  },

  // Comunidad y matrícula
  "permiso.personas.administrar": {
    seccion: "Comunidad y matrícula",
    opcion: "Padrón de personas",
  },
  "permiso.importar.datos": {
    seccion: "Comunidad y matrícula",
    opcion: "Padrón de personas",
  },
  "permiso.exportar.padrones": {
    seccion: "Comunidad y matrícula",
    opcion: "Padrón de personas",
  },
  "permiso.docentes.consultar": {
    seccion: "Comunidad y matrícula",
    opcion: "Plana docente",
  },
  "permiso.docentes.administrar": {
    seccion: "Comunidad y matrícula",
    opcion: "Plana docente",
  },
  "permiso.estudiantes.consultar": {
    seccion: "Comunidad y matrícula",
    opcion: "Estudiantes",
  },
  "permiso.estudiantes.editar": {
    seccion: "Comunidad y matrícula",
    opcion: "Estudiantes",
  },
  "permiso.estudiantes.eliminar": {
    seccion: "Comunidad y matrícula",
    opcion: "Estudiantes",
  },
  "permiso.apoderados.consultar": {
    seccion: "Comunidad y matrícula",
    opcion: "Apoderados",
  },
  "permiso.apoderados.editar": {
    seccion: "Comunidad y matrícula",
    opcion: "Apoderados",
  },
  "permiso.apoderados.eliminar": {
    seccion: "Comunidad y matrícula",
    opcion: "Apoderados",
  },
  "permiso.apoderados.de_estudiante": {
    seccion: "Comunidad y matrícula",
    opcion: "Apoderados",
  },
  "permiso.apoderados.mis_estudiantes": {
    seccion: "Comunidad y matrícula",
    opcion: "Apoderados",
  },
  "permiso.matriculas.listar": {
    seccion: "Comunidad y matrícula",
    opcion: "Matrícula y traslados",
  },
  "permiso.matriculas.administrar": {
    seccion: "Comunidad y matrícula",
    opcion: "Matrícula y traslados",
  },
  "permiso.matriculas.constancia": {
    seccion: "Comunidad y matrícula",
    opcion: "Matrícula y traslados",
  },
  "permiso.carnes.imprimir": {
    seccion: "Comunidad y matrícula",
    opcion: "Matrícula y traslados",
  },
  "permiso.exportar.matriculas": {
    seccion: "Comunidad y matrícula",
    opcion: "Matrícula y traslados",
  },

  // Seguimiento docente
  "permiso.sesiones.salida_real": {
    seccion: "Seguimiento docente",
    opcion: "Seguimiento de sesiones",
  },
  "permiso.sesiones.resolver_justificacion": {
    seccion: "Seguimiento docente",
    opcion: "Justificaciones",
  },
  "permiso.observaciones.instrumentos": {
    seccion: "Seguimiento docente",
    opcion: "Observaciones de aula",
  },
  "permiso.sesiones.firmar": {
    seccion: "Seguimiento docente",
    opcion: "Mis sesiones",
  },

  // Reportes e indicadores
  "permiso.exportar.trabajos": {
    seccion: "Reportes e indicadores",
    opcion: "Centro de reportes",
  },
  "permiso.exportar.asistencia": {
    seccion: "Reportes e indicadores",
    opcion: "Centro de reportes",
  },
  "permiso.exportar.libretas": {
    seccion: "Reportes e indicadores",
    opcion: "Centro de reportes",
  },

  // Seguridad y accesos
  "permiso.usuarios.administrar": {
    seccion: "Seguridad y accesos",
    opcion: "Gestión de usuarios",
  },
  "permiso.usuarios.simular": {
    seccion: "Seguridad y accesos",
    opcion: "Gestión de usuarios",
  },
  "permiso.exportar.usuarios": {
    seccion: "Seguridad y accesos",
    opcion: "Gestión de usuarios",
  },
  "permiso.roles.administrar": {
    seccion: "Seguridad y accesos",
    opcion: "Roles y permisos",
  },
  "permiso.menus.administrar": {
    seccion: "Seguridad y accesos",
    opcion: "Roles y permisos",
  },
  "permiso.auditoria.consultar": {
    seccion: "Seguridad y accesos",
    opcion: "Bitácora de auditoría",
  },

  // Kiosko y sesiones
  "permiso.kioskos.administrar": {
    seccion: "Kiosko y sesiones",
    opcion: "Kioskos autorizados",
  },
  "permiso.equipos_acceso.administrar": {
    seccion: "Kiosko y sesiones",
    opcion: "Kioskos autorizados",
  },
  "permiso.kioskos.aprobar": {
    seccion: "Kiosko y sesiones",
    opcion: "Aprobar kioskos",
  },
  "permiso.biometrico.equipos": {
    seccion: "Kiosko y sesiones",
    opcion: "Relojes biométricos",
  },
  "permiso.biometrico.usuarios": {
    seccion: "Kiosko y sesiones",
    opcion: "Relojes biométricos",
  },
  "permiso.biometrico.consultar": {
    seccion: "Kiosko y sesiones",
    opcion: "Horas de sincronización",
  },
  "permiso.biometrico.programar": {
    seccion: "Kiosko y sesiones",
    opcion: "Horas de sincronización",
  },
  "permiso.biometrico.marcas": {
    seccion: "Kiosko y sesiones",
    opcion: "Marcas rechazadas",
  },
  "permiso.accesos.consultar": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },
  "permiso.pin.cambiar": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },
  "permiso.codigos_personal.administrar": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },
  "permiso.carnes.reemitir": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },
  "permiso.biometrico.codigos": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },
  "permiso.usuarios.restablecer_clave": {
    seccion: "Kiosko y sesiones",
    opcion: "Accesos y credenciales",
  },

  // Configuración del sistema
  "permiso.bimestre.autorizar": {
    seccion: "Configuración del sistema",
    opcion: "Bimestres cerrados",
  },
  "permiso.institucion.consultar": {
    seccion: "Configuración del sistema",
    opcion: "Datos institucionales",
  },
  "permiso.institucion.editar": {
    seccion: "Configuración del sistema",
    opcion: "Datos institucionales",
  },
  "permiso.variables.consultar": {
    seccion: "Configuración del sistema",
    opcion: "Variables y reglas",
  },
  "permiso.turnos.consultar": {
    seccion: "Configuración del sistema",
    opcion: "Turnos de jornada",
  },
  "permiso.turnos.administrar": {
    seccion: "Configuración del sistema",
    opcion: "Turnos de jornada",
  },

  // Tablas del sistema
  "permiso.cargos.administrar": {
    seccion: "Tablas del sistema",
    opcion: "Cargos",
  },
};

export function ubicacionDePermiso(codigo: string): UbicacionPermiso {
  return (
    PERMISO_UBICACION[codigo] ?? {
      seccion: "Otras opciones",
      opcion: "General",
    }
  );
}

export interface GrupoOpcionPermiso {
  opcion: string;
  items: VariableSistema[];
}

export interface GrupoSeccionPermiso {
  seccion: string;
  opciones: GrupoOpcionPermiso[];
  total: number;
}

/** Agrupa las variables de permisos en Sección → Opción conservando el orden del menú. */
export function agruparPermisosPorSeccion(items: VariableSistema[]): GrupoSeccionPermiso[] {
  const mapaSecciones = new Map<string, Map<string, VariableSistema[]>>();

  for (const item of items) {
    const { seccion, opcion } = ubicacionDePermiso(item.codigo);
    let mapaOpciones = mapaSecciones.get(seccion);
    if (!mapaOpciones) {
      mapaOpciones = new Map();
      mapaSecciones.set(seccion, mapaOpciones);
    }
    const lista = mapaOpciones.get(opcion) ?? [];
    lista.push(item);
    mapaOpciones.set(opcion, lista);
  }

  const ordenSecciones = new Map(SECCIONES_PERMISOS_ORDEN.map((nombre, idx) => [nombre, idx]));

  return Array.from(mapaSecciones.entries())
    .sort(([a], [b]) => (ordenSecciones.get(a) ?? 999) - (ordenSecciones.get(b) ?? 999))
    .map(([seccion, mapaOpciones]) => {
      const opciones = Array.from(mapaOpciones.entries()).map(([opcion, lista]) => ({
        opcion,
        items: lista,
      }));
      const total = opciones.reduce((acc, o) => acc + o.items.length, 0);
      return { seccion, opciones, total };
    });
}
