"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CopyButton } from "@/components/common/copy-button";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth";
import { usePermisos } from "@/features/permisos/use-permisos";
import { CodigoBiometricoModal } from "@/features/biometrico";
import {
  CambiarPinModal,
  CarnetModal,
  ReemitirCredencialModal,
  type CredencialResponse,
} from "@/features/credenciales";
import { ResetPasswordModal } from "@/features/users/components/modals/reset-password-modal";
import { TempPasswordModal } from "@/features/users/components/modals/temp-password-modal";
import type { AccesosPersona } from "../types";
import { ClaveMarcadoModal } from "./clave-marcado-modal";
import { accesosKeys, useAccesos, useDesbloquearPin } from "../hooks";

type Accion = "pin" | "codigo-marcado" | "carne" | "ver-carne" | "biometrico" | "clave" | null;

function Fila({
  titulo,
  estado,
  nota,
  children,
}: {
  titulo: string;
  estado: string;
  nota?: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{titulo}</p>
        <p className="text-muted-foreground text-sm">{estado}</p>
        {nota && <p className="text-muted-foreground text-xs">{nota}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
    </li>
  );
}

/** Todo lo que se puede restablecer de una persona, según el rol activo (RF-007 V7). */
export function FichaAccesos({ personaId }: { personaId: string }) {
  const { data, isLoading, isError, error } = useAccesos(personaId);

  if (isLoading) return <Spinner className="mx-auto size-6" />;
  if (isError || !data) {
    return <p className="text-destructive text-sm">{error?.message}</p>;
  }
  return <Contenido key={data.personaId} p={data} />;
}

function Contenido({ p }: { p: AccesosPersona }) {
  const { data: sesion } = useSession();
  const rol = sesion?.user.activeRoleName;
  const queryClient = useQueryClient();
  const [accion, setAccion] = React.useState<Accion>(null);
  const [nuevaCredencial, setNuevaCredencial] = React.useState<CredencialResponse | null>(null);
  const [clave, setClave] = React.useState<{ usuario: string; temporal: string } | null>(null);

  // Al cerrar una ventana se vuelve a leer lo que tiene la persona
  const cerrar = () => {
    setAccion(null);
    void queryClient.invalidateQueries({ queryKey: accesosKeys });
  };
  const alCerrar = (abierto: boolean) => {
    if (!abierto) cerrar();
  };
  const desbloqueo = useDesbloquearPin();
  const minutosBloqueo = Math.ceil((p.credencial?.segundosBloqueo ?? 0) / 60);

  // La API aplica las mismas reglas: aquí solo se ocultan los botones
  const puede = usePermisos();
  const puedePin = puede("permiso.pin.cambiar");
  const puedeCodigo = puede("permiso.codigos_personal.administrar");
  const puedeClave =
    puede("permiso.usuarios.restablecer_clave") &&
    (rol === "Administrador" || !p.cuenta?.esAdministrador);

  return (
    <div>
      <h2 className="text-lg font-bold">{p.nombreCompleto}</h2>
      <p className="text-muted-foreground text-sm">
        Documento {p.documento} · {p.grupos.join(", ") || "Sin grupo"}
      </p>

      <ul className="divide-border mt-2 divide-y">
        <Fila
          titulo="PIN de marcación"
          estado={
            minutosBloqueo > 0
              ? `Bloqueado por intentos fallidos (se levanta solo en ${minutosBloqueo} min o menos)`
              : p.credencial?.tienePin
                ? "Tiene PIN"
                : "No tiene PIN"
          }
          nota={
            !puedePin
              ? "No tiene permiso para cambiar el PIN."
              : !p.credencial
                ? "Primero emita el carné."
                : undefined
          }
        >
          {puedePin && minutosBloqueo > 0 && (
            <Button
              variant="outline"
              disabled={desbloqueo.isPending}
              onClick={() => desbloqueo.mutate(p.personaId)}
              className="min-h-10"
            >
              {desbloqueo.isPending && <Spinner className="size-4" />}
              Desbloquear
            </Button>
          )}
          {puedePin && (
            <Button disabled={!p.credencial} onClick={() => setAccion("pin")} className="min-h-10">
              Restablecer PIN
            </Button>
          )}
        </Fila>

        {p.esPersonal && (
          <Fila
            titulo="Código de marcado (personal)"
            estado={
              p.credencial?.codigoMarcado
                ? `Código ${p.credencial.codigoMarcado} con verificación`
                : "Sin código"
            }
            nota={
              !puedeCodigo
                ? "No tiene permiso para cambiarlo."
                : !p.credencial
                  ? "Primero emita el carné."
                  : "Sirve para la asistencia y la firma de sesiones."
            }
          >
            {puedeCodigo && (
              <Button
                disabled={!p.credencial}
                onClick={() => setAccion("codigo-marcado")}
                className="min-h-10"
              >
                {p.credencial?.codigoMarcado ? "Cambiar" : "Asignar"}
              </Button>
            )}
          </Fila>
        )}

        <Fila
          titulo="Carné y código QR"
          estado={p.credencial ? `Código ${p.credencial.codigo}` : "Sin carné activo"}
          nota="Al emitir uno nuevo se anula el anterior. El PIN se conserva."
        >
          {p.credencial && (
            <Button variant="outline" onClick={() => setAccion("ver-carne")} className="min-h-10">
              Ver carné
            </Button>
          )}
          {puede("permiso.carnes.reemitir") && (
            <Button onClick={() => setAccion("carne")} className="min-h-10">
              {p.credencial ? "Emitir nuevo carné" : "Emitir carné"}
            </Button>
          )}
        </Fila>

        <Fila
          titulo="Código biométrico"
          estado={p.codigoBiometrico ? `ID en el reloj: ${p.codigoBiometrico}` : "Sin código"}
          nota="La huella se registra en el reloj; aquí se enlaza su número con la persona."
        >
          {puede("permiso.biometrico.codigos") && (
            <Button onClick={() => setAccion("biometrico")} className="min-h-10">
              {p.codigoBiometrico ? "Cambiar o quitar" : "Asignar código"}
            </Button>
          )}
        </Fila>

        <Fila
          titulo="Contraseña de la cuenta"
          estado={
            p.cuenta ? `Usuario ${p.cuenta.nombreUsuario} (${p.cuenta.estado})` : "Sin cuenta web"
          }
          nota={
            puedeClave
              ? undefined
              : p.cuenta?.esAdministrador && rol !== "Administrador"
                ? "Solo un Administrador cambia la contraseña de un Administrador."
                : "No tiene permiso para restablecer contraseñas."
          }
        >
          {p.cuenta && puedeClave && (
            <Button onClick={() => setAccion("clave")} className="min-h-10">
              Restablecer contraseña
            </Button>
          )}
        </Fila>
      </ul>

      <CambiarPinModal
        open={accion === "pin"}
        onOpenChange={alCerrar}
        personaId={p.personaId}
        nombreCompleto={p.nombreCompleto}
      />
      {accion === "codigo-marcado" && (
        <ClaveMarcadoModal
          personaId={p.personaId}
          nombreCompleto={p.nombreCompleto}
          codigoActual={p.credencial?.codigoMarcado ?? null}
          onOpenChange={alCerrar}
        />
      )}
      <ReemitirCredencialModal
        open={accion === "carne"}
        onOpenChange={alCerrar}
        personaId={p.personaId}
        nombreCompleto={p.nombreCompleto}
        codigoActual={p.credencial?.codigo}
        onSuccess={setNuevaCredencial}
      />
      {accion === "ver-carne" && (
        <CarnetModal open onOpenChange={alCerrar} personaId={p.personaId} />
      )}
      <CodigoBiometricoModal
        personaId={accion === "biometrico" ? p.personaId : null}
        nombreCompleto={p.nombreCompleto}
        onOpenChange={alCerrar}
      />
      <ResetPasswordModal
        open={accion === "clave"}
        onOpenChange={alCerrar}
        currentUserId={sesion?.user.id}
        user={
          p.cuenta
            ? {
                id: p.cuenta.id,
                nombreUsuario: p.cuenta.nombreUsuario,
                // El nombre completo ya viene armado
                persona: { nombres: p.nombreCompleto, apellidoPaterno: "" },
              }
            : null
        }
        onGenerated={(r, usuario) => setClave({ usuario, temporal: r.tempPassword })}
      />
      <TempPasswordModal
        open={Boolean(clave)}
        onOpenChange={(abierto) => !abierto && setClave(null)}
        username={clave?.usuario ?? ""}
        tempPassword={clave?.temporal ?? ""}
      />
      <Modal
        open={Boolean(nuevaCredencial)}
        onOpenChange={(abierto) => !abierto && setNuevaCredencial(null)}
        title="Carné emitido"
        description={
          nuevaCredencial?.pin
            ? "El PIN se muestra una sola vez. Entréguelo solo a la persona."
            : "La persona sigue usando su mismo PIN."
        }
        size="sm"
      >
        {nuevaCredencial && (
          <div className="space-y-3 text-sm">
            <p>
              Código: <span className="font-mono font-semibold">{nuevaCredencial.codigo}</span>
            </p>
            <p>
              PIN:{" "}
              <span className="font-mono font-semibold">
                {nuevaCredencial.pin ?? "Sin cambios"}
              </span>
            </p>
            <CopyButton
              value={
                nuevaCredencial.pin
                  ? `Código: ${nuevaCredencial.codigo}\nPIN: ${nuevaCredencial.pin}`
                  : `Código: ${nuevaCredencial.codigo}`
              }
              label="Copiar"
              showToast
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
