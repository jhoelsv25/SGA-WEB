"use client";

import type { Docente } from "../../types/docentes.types";

export function DocenteDatosTab({ docente }: { docente: Docente }) {
  const { persona } = docente;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="border-border/70 bg-card space-y-3 rounded-2xl border p-5 shadow-2xs">
        <h3 className="text-sm font-bold">Datos personales</h3>
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Documento</dt>
            <dd className="mt-0.5 font-mono font-semibold">
              {persona.tipoDocumento.toUpperCase()} {persona.numeroDocumento}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Correo</dt>
            <dd className="mt-0.5 font-medium">{persona.correo || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Teléfono</dt>
            <dd className="mt-0.5 font-medium">{persona.telefono || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fecha de nacimiento</dt>
            <dd className="mt-0.5 font-medium">{persona.fechaNacimiento || "—"}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Dirección</dt>
            <dd className="mt-0.5 font-medium">{persona.direccion || "—"}</dd>
          </div>
        </dl>
      </div>

      <div className="border-border/70 bg-card space-y-3 rounded-2xl border p-5 shadow-2xs">
        <h3 className="text-sm font-bold">Ficha laboral y accesos</h3>
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Código docente</dt>
            <dd className="mt-0.5 font-mono font-semibold">{docente.codigo}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Especialidad</dt>
            <dd className="mt-0.5 font-medium">{docente.especialidad || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Título profesional</dt>
            <dd className="mt-0.5 font-medium">{docente.tituloProfesional || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Contrato / Jornada</dt>
            <dd className="mt-0.5 font-medium capitalize">
              {docente.tipoContrato} · {docente.jornadaHoras} h/sem
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fecha de ingreso</dt>
            <dd className="mt-0.5 font-mono font-medium">{docente.fechaIngreso}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fecha de cese</dt>
            <dd className="mt-0.5 font-mono font-medium">{docente.fechaCese || "Vigente"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Usuario del portal</dt>
            <dd className="mt-0.5 font-mono font-medium">
              {docente.usuario?.nombreUsuario || "Sin cuenta"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Credencial kiosko</dt>
            <dd className="mt-0.5 font-mono font-medium">
              {docente.credencial?.codigo || "Sin credencial"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
