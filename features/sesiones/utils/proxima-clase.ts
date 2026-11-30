import type { BloqueDocenteDto } from "@/features/mi-horario/types/mi-horario.types";

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

/**
 * La siguiente clase del horario semanal, desde mañana o desde más tarde hoy. Es solo del horario:
 * no descuenta feriados ni vacaciones.
 */
export function proximaClase(bloques: BloqueDocenteDto[], ahora = new Date()) {
  const local = new Date(ahora.toLocaleString("en-US", { timeZone: "America/Lima" }));
  const hoy = ((local.getDay() + 6) % 7) + 1; // 1 = lunes
  const minutos = local.getHours() * 60 + local.getMinutes();
  const faltan = (b: BloqueDocenteDto) => {
    const [h, m] = b.horaInicio.split(":").map(Number);
    const total = (b.diaSemana - hoy) * 1440 + h * 60 + m - minutos;
    return total > 0 ? total : total + 7 * 1440;
  };
  const bloque = [...bloques].sort((a, b) => faltan(a) - faltan(b))[0];
  return bloque ? { ...bloque, dia: DIAS[bloque.diaSemana - 1] } : null;
}
