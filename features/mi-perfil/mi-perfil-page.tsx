"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { LockIcon, SecurityLockIcon, UserIcon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { PageState } from "@/components/common/page-state";
import { Spinner } from "@/components/common/spinner";
import { CambiarPasswordModal } from "@/components/layouts/header/cambiar-password-modal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInitials } from "@/lib/utils";
import { useActualizarMiPerfil, useMiPerfil } from "./hooks";
import type { CambiosPerfil, MiPerfil, SeccionPerfil } from "./types";

const SECCIONES: SeccionPerfil[] = ["persona", "docente", "estudiante", "apoderado"];

const TITULOS: Record<SeccionPerfil, string> = {
  persona: "Datos personales",
  docente: "Datos de docente",
  estudiante: "Datos de estudiante",
  apoderado: "Datos de apoderado",
};

/** Cada campo con su etiqueta. Los que la institución no abre a edición se muestran bloqueados. */
const CAMPOS: Record<SeccionPerfil, [string, string][]> = {
  persona: [
    ["nombres", "Nombres"],
    ["apellidoPaterno", "Apellido paterno"],
    ["apellidoMaterno", "Apellido materno"],
    ["tipoDocumento", "Tipo de documento"],
    ["numeroDocumento", "Número de documento"],
    ["sexo", "Sexo"],
    ["fechaNacimiento", "Fecha de nacimiento"],
    ["direccion", "Dirección"],
    ["distrito", "Distrito"],
    ["telefono", "Teléfono"],
    ["celular", "Celular"],
    ["correo", "Correo"],
  ],
  docente: [
    ["codigo", "Código"],
    ["tipoContrato", "Tipo de contrato"],
    ["especialidad", "Especialidad"],
    ["tituloProfesional", "Título profesional"],
  ],
  estudiante: [
    ["codigo", "Código"],
    ["lenguaMaterna", "Lengua materna"],
    ["religion", "Religión"],
    ["grupoSanguineo", "Grupo sanguíneo"],
    ["alergias", "Alergias"],
    ["condicionesMedicas", "Condiciones médicas"],
    ["seguroSalud", "Seguro de salud"],
  ],
  apoderado: [
    ["ocupacion", "Ocupación"],
    ["centroLaboral", "Centro laboral"],
    ["telefonoLaboral", "Teléfono laboral"],
    ["gradoInstruccion", "Grado de instrucción"],
  ],
};

const aTexto = (valor: string | number | boolean | null | undefined): string =>
  valor === null || valor === undefined ? "" : String(valor);

export function MiPerfilPage() {
  const { data: perfil, isLoading, isError, error, refetch } = useMiPerfil(true);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mi perfil"
        description="Sus datos, su ficha y su acceso al sistema. Actualice lo que haya cambiado."
        icon={UserIcon}
      />
      <PageState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
      >
        {perfil && <Formulario perfil={perfil} />}
      </PageState>
    </div>
  );
}

function Formulario({ perfil }: { perfil: MiPerfil }) {
  const actualizar = useActualizarMiPerfil();
  const [borrador, setBorrador] = React.useState<CambiosPerfil>({});
  const [claveAbierta, setClaveAbierta] = React.useState(false);
  const hayCambios = Object.values(borrador).some((c) => c && Object.keys(c).length > 0);

  const nombre = [
    perfil.persona.nombres,
    perfil.persona.apellidoPaterno,
    perfil.persona.apellidoMaterno,
  ]
    .map(aTexto)
    .filter(Boolean)
    .join(" ");
  const secciones = SECCIONES.filter((s) => s === "persona" || perfil.fichas[s as never]);

  const valorDe = (seccion: SeccionPerfil, campo: string): string => {
    const editado = borrador[seccion]?.[campo];
    if (editado !== undefined) return editado ?? "";
    const origen = seccion === "persona" ? perfil.persona : perfil.fichas[seccion as never];
    return aTexto((origen as Record<string, string | number | boolean | null> | null)?.[campo]);
  };
  const cambiar = (seccion: SeccionPerfil, campo: string, valor: string) =>
    setBorrador((b) => ({ ...b, [seccion]: { ...b[seccion], [campo]: valor } }));
  const guardar = () => actualizar.mutate(borrador, { onSuccess: () => setBorrador({}) });

  return (
    <>
      <div className="bg-card flex items-center gap-4 rounded-2xl border p-5">
        <Avatar className="size-16 rounded-2xl">
          <AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">
            {getInitials(nombre) || "U"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="truncate text-lg font-bold">{nombre}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {perfil.cuenta && <Badge variant="secondary">Rol actual: {perfil.cuenta.rol}</Badge>}
            {perfil.cuenta && (
              <Badge variant="outline" className="capitalize">
                Cuenta {perfil.cuenta.estado}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {secciones.map((seccion) => (
        <section key={seccion} className="bg-card space-y-3 rounded-2xl border p-5">
          <h3 className="text-sm font-bold">{TITULOS[seccion]}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPOS[seccion].map(([campo, etiqueta]) => {
              const permitido = perfil.editable[seccion].includes(campo);
              return (
                <label key={campo} className="space-y-1.5 text-sm">
                  <span className="text-muted-foreground flex items-center gap-1 text-xs">
                    {etiqueta}
                    {!permitido && <HugeiconsIcon icon={LockIcon} className="size-3" />}
                  </span>
                  <Input
                    value={valorDe(seccion, campo)}
                    onChange={(e) => cambiar(seccion, campo, e.target.value)}
                    disabled={!permitido}
                    className="h-10"
                  />
                </label>
              );
            })}
          </div>
        </section>
      ))}
      <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <HugeiconsIcon icon={LockIcon} className="size-3" />
        Los datos con candado (nombre, documento, sexo, fecha de nacimiento) son críticos: los
        corrige la secretaría con sustento.
      </p>

      {perfil.cuenta && (
        <section className="bg-card space-y-3 rounded-2xl border p-5">
          <h3 className="text-sm font-bold">Cuenta y accesos</h3>
          <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Dato etiqueta="Usuario" valor={perfil.cuenta.nombreUsuario} />
            <Dato etiqueta="Rol" valor={perfil.cuenta.rol} />
            <Dato
              etiqueta="Código biométrico (ID en el reloj)"
              valor={aTexto(perfil.persona.codigoBiometrico) || "Sin asignar"}
            />
            <Dato etiqueta="Último acceso" valor={perfil.cuenta.ultimoAcceso ?? "—"} />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setClaveAbierta(true)}
            className="gap-1.5"
          >
            <HugeiconsIcon icon={SecurityLockIcon} className="text-primary size-4" />
            Cambiar contraseña
          </Button>
        </section>
      )}

      <div className="bg-background/90 sticky bottom-0 flex justify-end gap-2 border-t py-3 backdrop-blur">
        <Button variant="outline" disabled={!hayCambios} onClick={() => setBorrador({})}>
          Descartar cambios
        </Button>
        <Button disabled={!hayCambios || actualizar.isPending} onClick={guardar}>
          {actualizar.isPending && <Spinner className="mr-1.5 size-4" />}
          Guardar cambios
        </Button>
      </div>
      <CambiarPasswordModal open={claveAbierta} onOpenChange={setClaveAbierta} />
    </>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <span className="text-muted-foreground block text-xs">{etiqueta}</span>
      <span className="font-medium">{valor}</span>
    </div>
  );
}
