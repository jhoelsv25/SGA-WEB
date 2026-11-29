import {
  Calendar03Icon,
  FingerPrintIcon,
  StudentsIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { parseUsuariosPermitidos } from "@/features/equipos/utils";
import type { PropositoEquipo, UsuarioPermitido } from "@/features/equipos/types";

interface EquipoDeKiosko {
  proposito: PropositoEquipo;
  usuariosPermitidos: UsuarioPermitido[] | string;
}

/** Función del kiosko, con un icono y un color propios para distinguirlo a simple vista. */
export function identidadKiosko(equipo: EquipoDeKiosko) {
  if (equipo.proposito === "sesiones") {
    return { funcion: "Firma de sesiones de clase", icono: Calendar03Icon, fondo: "bg-violet-700" };
  }
  const usuarios = parseUsuariosPermitidos(equipo.usuariosPermitidos);
  if (usuarios.length === 1 && usuarios[0] === "estudiantes") {
    return { funcion: "Asistencia de estudiantes", icono: StudentsIcon, fondo: "bg-blue-700" };
  }
  if (usuarios.length > 0 && !usuarios.includes("estudiantes")) {
    return { funcion: "Asistencia del personal", icono: FingerPrintIcon, fondo: "bg-emerald-800" };
  }
  return { funcion: "Asistencia general", icono: UserGroupIcon, fondo: "bg-rose-900" };
}
