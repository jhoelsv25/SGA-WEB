"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  Mail01Icon,
  SecurityLockIcon,
  School01Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/common/spinner";
import { useActualizarMiPerfil, useMiPerfil } from "@/features/mi-perfil";
import type { CambiosPerfil, SeccionPerfil } from "@/features/mi-perfil";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { siteConfig } from "@/config";
import { getInitials } from "@/lib/utils";
import type { CurrentUser } from "@/features/auth/types/auth.types";
import type { UserProfileData } from "../sidebar/nav-user";

interface MiPerfilModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: UserProfileData;
  currentUser?: CurrentUser | null;
  rolActivo?: string;
  onOpenCambiarPassword?: () => void;
}

export function MiPerfilModal({
  open,
  onOpenChange,
  user,
  currentUser,
  rolActivo,
  onOpenCambiarPassword,
}: MiPerfilModalProps) {
  const nombre = user?.name ?? currentUser?.firstName ?? "Usuario";
  const email = user?.email ?? currentUser?.email ?? "No registrado";
  const username = currentUser?.username ?? "";
  const iniciales = getInitials(nombre) || "U";
  const institucion =
    currentUser?.institutionName || siteConfig.institution.name || siteConfig.institution.badge;

  const roles = currentUser?.roles || (rolActivo ? [rolActivo] : []);

  const { data: perfil, isLoading } = useMiPerfil(open);
  const actualizar = useActualizarMiPerfil();
  const [editando, setEditando] = React.useState(false);
  const [borrador, setBorrador] = React.useState<CambiosPerfil>({});

  const cambiarAbierto = (abierto: boolean) => {
    if (!abierto) {
      setEditando(false);
      setBorrador({});
    }
    onOpenChange(abierto);
  };

  const seccionesConFicha = SECCIONES.filter((s) => s === "persona" || Boolean(perfil?.fichas[s]));
  const hayEditables = seccionesConFicha.some((s) => (perfil?.editable[s].length ?? 0) > 0);
  const hayCambios = Object.values(borrador).some((c) => c && Object.keys(c).length > 0);

  const valorDe = (seccion: SeccionPerfil, campo: string): string => {
    const editado = borrador[seccion]?.[campo];
    if (editado !== undefined) return editado ?? "";
    const origen = seccion === "persona" ? perfil?.persona : perfil?.fichas[seccion];
    const valor = origen?.[campo];
    return valor === null || valor === undefined ? "" : String(valor);
  };
  const cambiar = (seccion: SeccionPerfil, campo: string, valor: string) =>
    setBorrador((b) => ({ ...b, [seccion]: { ...b[seccion], [campo]: valor } }));
  const cancelar = () => {
    setEditando(false);
    setBorrador({});
  };
  const guardar = () =>
    actualizar.mutate(borrador, {
      onSuccess: () => {
        setEditando(false);
        setBorrador({});
      },
    });

  return (
    <Modal
      open={open}
      onOpenChange={cambiarAbierto}
      title="Mi Perfil Institucional"
      description="Información de tu cuenta y credenciales en el sistema"
      icon={UserIcon}
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {onOpenCambiarPassword && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onOpenCambiarPassword();
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <HugeiconsIcon icon={SecurityLockIcon} className="text-primary size-3.5" />
                Cambiar clave
              </Button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {editando ? (
              <>
                <Button variant="outline" size="sm" onClick={cancelar} className="h-8 text-xs">
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={guardar}
                  disabled={actualizar.isPending || !hayCambios}
                  className="h-8 gap-1.5 text-xs font-semibold"
                >
                  {actualizar.isPending && <Spinner className="size-3.5" />}
                  Guardar cambios
                </Button>
              </>
            ) : (
              <>
                {hayEditables && (
                  <Button
                    size="sm"
                    onClick={() => setEditando(true)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <HugeiconsIcon icon={PencilEdit02Icon} className="size-3.5" />
                    Editar mis datos
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => cambiarAbierto(false)}
                  className="h-8 gap-1.5 text-xs font-semibold"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
                  <span>Cerrar</span>
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4 py-1">
        {/* Encabezado con Avatar y Estado de Cuenta */}
        <div className="bg-muted/40 border-border/60 flex items-center gap-3.5 rounded-2xl border p-3.5">
          <Avatar className="ring-primary/20 size-14 rounded-2xl shadow-xs ring-2">
            <AvatarImage src={user?.avatar} alt={nombre} />
            <AvatarFallback className="bg-primary/10 text-primary text-base font-bold">
              {iniciales}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-foreground truncate text-sm font-bold">{nombre}</h3>
              <Badge
                variant="outline"
                className="gap-1 border-emerald-500/40 text-[10px] text-emerald-600 dark:text-emerald-400"
              >
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Activo
              </Badge>
            </div>
            {username && <p className="text-muted-foreground font-mono text-xs">@{username}</p>}
            {rolActivo && (
              <Badge
                variant="secondary"
                className="bg-primary/10 text-primary text-[11px] font-semibold"
              >
                Rol actual: {rolActivo}
              </Badge>
            )}
          </div>
        </div>

        {/* Detalles de Información de Contacto e Institución */}
        <div className="divide-border/40 divide-y rounded-xl border">
          <div className="flex items-center gap-3 p-3 text-xs">
            <HugeiconsIcon icon={Mail01Icon} className="text-muted-foreground size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="text-muted-foreground block text-[11px]">Correo Institucional</span>
              <span className="text-foreground block truncate font-medium">{email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 text-xs">
            <HugeiconsIcon icon={School01Icon} className="text-muted-foreground size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="text-muted-foreground block text-[11px]">Institución Educativa</span>
              <span className="text-foreground block truncate font-medium">{institucion}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 text-xs">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              className="text-muted-foreground size-4 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="text-muted-foreground block text-[11px]">Roles Asignados</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {roles.map((r) => (
                  <Badge key={r} variant="outline" className="text-[10px] capitalize">
                    {r}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {isLoading && <Spinner className="mx-auto size-5" />}

        {perfil &&
          seccionesConFicha.map((seccion) => (
            <section key={seccion} className="space-y-2">
              <h4 className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
                {TITULOS[seccion]}
              </h4>
              <div className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
                {CAMPOS[seccion].map(([campo, etiqueta]) => {
                  const permitido = perfil.editable[seccion].includes(campo);
                  return (
                    <label key={campo} className="space-y-1 text-xs">
                      <span className="text-muted-foreground block text-[11px]">{etiqueta}</span>
                      {editando && permitido ? (
                        <Input
                          value={valorDe(seccion, campo)}
                          onChange={(e) => cambiar(seccion, campo, e.target.value)}
                          className="h-9"
                        />
                      ) : (
                        <span className="text-foreground block min-h-5 font-medium">
                          {valorDe(seccion, campo) || "—"}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>
          ))}

        {perfil?.cuenta && (
          <section className="space-y-2">
            <h4 className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
              Cuenta y accesos
            </h4>
            <div className="grid gap-3 rounded-xl border p-3 text-xs sm:grid-cols-2">
              <Dato etiqueta="Usuario" valor={perfil.cuenta.nombreUsuario} />
              <Dato etiqueta="Estado de la cuenta" valor={perfil.cuenta.estado} />
              <Dato
                etiqueta="Código biométrico (ID en el reloj)"
                valor={String(perfil.persona.codigoBiometrico ?? "Sin asignar")}
              />
              <Dato etiqueta="Último acceso" valor={perfil.cuenta.ultimoAcceso ?? "—"} />
            </div>
          </section>
        )}
        {editando && (
          <p className="text-muted-foreground text-[11px]">
            Solo se pueden modificar los campos habilitados por la institución. Los demás datos
            (nombre, documento) los corrige la secretaría.
          </p>
        )}
      </div>
    </Modal>
  );
}

const SECCIONES: SeccionPerfil[] = ["persona", "docente", "estudiante", "apoderado"];

const TITULOS: Record<SeccionPerfil, string> = {
  persona: "Datos personales",
  docente: "Datos de docente",
  estudiante: "Datos de estudiante",
  apoderado: "Datos de apoderado",
};

const CAMPOS: Record<SeccionPerfil, [string, string][]> = {
  persona: [
    ["numeroDocumento", "Documento"],
    ["fechaNacimiento", "Fecha de nacimiento"],
    ["direccion", "Dirección"],
    ["distrito", "Distrito"],
    ["telefono", "Teléfono"],
    ["celular", "Celular"],
    ["correo", "Correo"],
  ],
  docente: [
    ["codigo", "Código"],
    ["especialidad", "Especialidad"],
    ["tituloProfesional", "Título profesional"],
    ["tipoContrato", "Tipo de contrato"],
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

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <span className="text-muted-foreground block text-[11px]">{etiqueta}</span>
      <span className="text-foreground block font-medium">{valor}</span>
    </div>
  );
}
