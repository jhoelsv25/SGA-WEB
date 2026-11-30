"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, UserSwitchIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/modal";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { useCambiarRol, type AuthResponse } from "@/features/auth";
import { cn } from "@/lib/utils";

type Usuario = NonNullable<AuthResponse["user"]>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario: Usuario;
}

export function CambiarRolModal({ open, onOpenChange, usuario }: Props) {
  const { mutate: cambiar, isPending, isSuccess, variables } = useCambiarRol();
  // Sigue ocupado mientras la página se recarga
  const ocupado = isPending || isSuccess;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      preventClose={ocupado}
      size="sm"
      icon={UserSwitchIcon}
      title="Cambiar de rol"
      description="La página se recargará con el menú y los permisos del rol que elija."
    >
      <ul className="space-y-2">
        {(usuario.userRoles ?? []).map((rol) => {
          const actual = rol.id === usuario.activeRoleId;
          return (
            <li key={rol.id}>
              <Button
                type="button"
                variant="outline"
                aria-current={actual ? "true" : undefined}
                disabled={actual || ocupado}
                onClick={() => cambiar(rol.id)}
                className={cn(
                  "h-12 w-full justify-between rounded-xl px-4",
                  actual && "border-primary bg-primary/10 disabled:opacity-100",
                )}
              >
                <span className="font-semibold">{rol.name}</span>
                {ocupado && variables === rol.id ? (
                  <Spinner size="sm" />
                ) : actual ? (
                  <span className="text-primary flex items-center gap-1 text-xs">
                    <HugeiconsIcon icon={Tick02Icon} className="size-4" />
                    Rol actual
                  </span>
                ) : null}
              </Button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
