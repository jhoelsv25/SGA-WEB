import { z } from "zod";
import { permiteVacioVariable, separarLista } from "../consts";
import type { VariableSistema } from "../types";

const REGEX_ENTERO = /^-?\d+$/;
const REGEX_DECIMAL = /^-?\d+(\.\d+)?$/;
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function esFechaCalendarioValida(valor: string): boolean {
  if (!REGEX_FECHA.test(valor)) return false;
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  );
}

export function createEditVariableSchema(variable: VariableSistema) {
  const permiteVacio = permiteVacioVariable(variable.codigo);

  return z
    .object({
      valor: z.string(),
      motivoCambio: z.string().trim().min(1, "El motivo del cambio es obligatorio."),
    })
    .superRefine((data, ctx) => {
      const valor = data.valor.trim();

      if (valor === "") {
        if (!permiteVacio) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              variable.tipo === "lista"
                ? "Seleccione al menos una opción."
                : "El valor es obligatorio.",
            path: ["valor"],
          });
        }
        return;
      }

      if (variable.tipo === "lista") {
        const partes = valor.split(",").map((i) => i.trim());
        if (partes.some((i) => i === "")) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "La lista no puede tener valores vacíos entre comas.",
            path: ["valor"],
          });
          return;
        }
        if (separarLista(valor).length === 0 && !permiteVacio) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Seleccione al menos una opción.",
            path: ["valor"],
          });
        }
        return;
      }

      if (variable.tipo === "booleano") {
        if (!["true", "false", "1", "0"].includes(valor.toLowerCase())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Seleccione Activado o Desactivado.",
            path: ["valor"],
          });
        }
        return;
      }

      if (variable.tipo === "fecha") {
        if (!esFechaCalendarioValida(valor)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Ingrese una fecha válida (AAAA-MM-DD).",
            path: ["valor"],
          });
        }
        return;
      }

      if (variable.tipo === "hora") {
        if (!REGEX_HORA.test(valor)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Ingrese una hora válida (HH:MM).",
            path: ["valor"],
          });
        }
        return;
      }

      if (variable.tipo === "entero") {
        if (!REGEX_ENTERO.test(valor)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Solo se permiten números enteros (sin decimales ni letras).",
            path: ["valor"],
          });
          return;
        }
      }

      if (variable.tipo === "decimal") {
        if (!REGEX_DECIMAL.test(valor) || !Number.isFinite(Number(valor))) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Ingrese un número decimal válido (use punto decimal, por ejemplo: 25.5).",
            path: ["valor"],
          });
          return;
        }
      }

      if (variable.tipo === "entero" || variable.tipo === "decimal") {
        const num = Number(valor);
        if (variable.valorMinimo !== null && num < variable.valorMinimo) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `El valor no puede ser menor a ${variable.valorMinimo}.`,
            path: ["valor"],
          });
        }
        if (variable.valorMaximo !== null && num > variable.valorMaximo) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `El valor no puede ser mayor a ${variable.valorMaximo}.`,
            path: ["valor"],
          });
        }
      }
    });
}

export type EditVariableFormValues = z.infer<ReturnType<typeof createEditVariableSchema>>;
