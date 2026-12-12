"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { LockIcon, PencilEdit01Icon, SecurityLockIcon, UserIcon } from "@hugeicons/core-free-icons";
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
    ["colegiosAnteriores", "Colegios donde enseñó antes (opcional)"],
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

/** Ejemplo que se muestra en cada campo vacío. */
const EJEMPLOS: Record<string, string> = {
  nombres: "Ej.: María Elena",
  apellidoPaterno: "Ej.: Quispe",
  apellidoMaterno: "Ej.: Huamán",
  numeroDocumento: "Ej.: 45678912",
  direccion: "Ej.: Jr. Lima 245",
  distrito: "Ej.: Lircay",
  telefono: "Ej.: 067 358123",
  celular: "Ej.: 987654321",
  correo: "Ej.: nombre@correo.com",
  especialidad: "Ej.: Ciencias Sociales",
  tituloProfesional: "Ej.: Licenciada en Educación Secundaria",
  colegiosAnteriores: "Opcional. Ej.: I.E. San Ramón (2020–2023), I.E. Santa Isabel (2024)",
  lenguaMaterna: "Ej.: Quechua",
  religion: "Ej.: Católica",
  grupoSanguineo: "Ej.: O+",
  alergias: "Ej.: Penicilina",
  condicionesMedicas: "Ej.: Asma leve",
  seguroSalud: "Ej.: SIS",
  ocupacion: "Ej.: Agricultor",
  centroLaboral: "Ej.: Municipalidad de Lircay",
  telefonoLaboral: "Ej.: 067 358456",
  gradoInstruccion: "Ej.: Secundaria completa",
};

/** Campos que se eligen de una lista en lugar de escribirse. */
const OPCIONES: Record<string, [string, string][]> = {
  sexo: [
    ["F", "Femenino"],
    ["M", "Masculino"],
  ],
  tipoDocumento: [
    ["dni", "DNI"],
    ["carne_extranjeria", "Carné de extranjería"],
    ["pasaporte", "Pasaporte"],
    ["partida_nacimiento", "Partida de nacimiento"],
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
        description="Sus datos, su ficha y su acceso al sistema. Pulse «Editar» para actualizar lo que haya cambiado."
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
  const [editando, setEditando] = React.useState(false);
  const [borrador, setBorrador] = React.useState<CambiosPerfil>({});
  const [motivo, setMotivo] = React.useState("");
  const [claveAbierta, setClaveAbierta] = React.useState(false);
  const criticos = perfil.criticos?.campos ?? [];
  const hayCambios = SECCIONES.some((s) => {
    const c = borrador[s];
    return c && Object.keys(c).length > 0;
  });
  const cambiaCritico = criticos.some(
    (campo) =>
      borrador.persona?.[campo] !== undefined &&
      (borrador.persona[campo] ?? "") !== aTexto(perfil.persona[campo]),
  );
  const faltaMotivo = cambiaCritico && motivo.trim().length < 5;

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
  const terminar = () => {
    setBorrador({});
    setMotivo("");
    setEditando(false);
  };
  const guardar = () =>
    actualizar.mutate(cambiaCritico ? { ...borrador, motivo: motivo.trim() } : borrador, {
      onSuccess: terminar,
    });
  const puedeEditar = (seccion: SeccionPerfil, campo: string): boolean =>
    seccion === "persona" && criticos.includes(campo)
      ? Boolean(perfil.criticos?.editables)
      : perfil.editable[seccion].includes(campo);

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
        {!editando && (
          <Button onClick={() => setEditando(true)} className="gap-1.5">
            <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            Editar
          </Button>
        )}
      </div>

      {secciones.map((seccion) => (
        <section key={seccion} className="bg-card space-y-3 rounded-2xl border p-5">
          <h3 className="text-sm font-bold">{TITULOS[seccion]}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPOS[seccion].map(([campo, etiqueta]) => {
              const permitido = puedeEditar(seccion, campo);
              const critico = seccion === "persona" && criticos.includes(campo);
              const valor = valorDe(seccion, campo);
              const opciones = seccion === "persona" ? OPCIONES[campo] : undefined;
              return (
                <label key={campo} className="space-y-1.5 text-sm">
                  <span className="text-muted-foreground flex items-center gap-1 text-xs">
                    {etiqueta}
                    {!permitido && <HugeiconsIcon icon={LockIcon} className="size-3" />}
                    {critico && permitido && editando && (
                      <span className="text-amber-600">· crítico</span>
                    )}
                  </span>
                  {!editando ? (
                    <p className="bg-muted/40 flex h-10 items-center rounded-md px-3 font-medium">
                      {(opciones?.find(([v]) => v === valor)?.[1] ?? valor) || "—"}
                    </p>
                  ) : opciones ? (
                    <select
                      value={valor}
                      disabled={!permitido}
                      onChange={(e) => cambiar(seccion, campo, e.target.value)}
                      className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm disabled:opacity-50"
                    >
                      {opciones.map(([v, texto]) => (
                        <option key={v} value={v}>
                          {texto}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      type={campo === "fechaNacimiento" ? "date" : "text"}
                      value={valor}
                      onChange={(e) => cambiar(seccion, campo, e.target.value)}
                      disabled={!permitido}
                      placeholder={permitido ? EJEMPLOS[campo] : undefined}
                      className="h-10"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </section>
      ))}
      {editando && cambiaCritico && (
        <section className="space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:bg-amber-950/30">
          <label htmlFor="motivo-critico" className="text-sm font-semibold">
            Motivo de la corrección de datos críticos
          </label>
          <Input
            id="motivo-critico"
            value={motivo}
            maxLength={500}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ej.: Error de digitación en el apellido según DNI"
          />
          <p className="text-muted-foreground text-xs">
            La corrección queda en la bitácora de auditoría con el dato anterior, el nuevo, quién la
            hizo y este motivo.
          </p>
        </section>
      )}
      <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <HugeiconsIcon icon={LockIcon} className="size-3" />
        {perfil.criticos?.editables
          ? "Los datos críticos (documento, nombres, apellidos, sexo, fecha de nacimiento) se corrigen con motivo y quedan en la auditoría."
          : "Los datos con candado (documento, nombres, apellidos, sexo, fecha de nacimiento) son críticos: los corrige Dirección o el Administrador."}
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

      {editando && (
        <div className="bg-background/90 sticky bottom-0 flex justify-end gap-2 border-t py-3 backdrop-blur">
          <Button variant="outline" onClick={terminar}>
            Cancelar
          </Button>
          <Button disabled={!hayCambios || faltaMotivo || actualizar.isPending} onClick={guardar}>
            {actualizar.isPending && <Spinner className="mr-1.5 size-4" />}
            Guardar cambios
          </Button>
        </div>
      )}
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
