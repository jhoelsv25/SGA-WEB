"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Key01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth";
import { BuscarPersonaAccesosModal } from "./buscar-persona-modal";
import { FichaAccesos } from "./ficha-accesos";
import { GenerarClaves } from "./generar-claves";

export function AccesosPage() {
  const [buscando, setBuscando] = React.useState(false);
  const [elegida, setElegida] = React.useState<string | null>(null);
  const [generando, setGenerando] = React.useState(false);
  const { data: sesion } = useSession();
  // La API exige el mismo rol
  const esSoporte = sesion?.user.activeRoleName === "Soporte TI";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accesos y credenciales"
        description="Busque a un docente, estudiante o personal y restablezca su PIN, carné, código biométrico o contraseña."
        icon={Key01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Accesos y credenciales" },
        ]}
      />
      <section className="bg-card border-border/60 space-y-5 rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            {elegida
              ? "Puede cambiar de persona cuando quiera."
              : "Busque una persona para ver sus accesos."}
          </p>
          <div className="flex flex-wrap gap-2">
            {esSoporte && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setGenerando(true)}
                className="min-h-10 gap-2 px-5"
              >
                <HugeiconsIcon icon={Key01Icon} className="size-4" />
                Códigos del personal
              </Button>
            )}
            <Button type="button" onClick={() => setBuscando(true)} className="min-h-10 gap-2 px-5">
              <HugeiconsIcon icon={Search01Icon} className="size-4" />
              {elegida ? "Cambiar persona" : "Buscar persona"}
            </Button>
          </div>
        </div>
        {elegida && <FichaAccesos personaId={elegida} />}
      </section>
      {generando && <GenerarClaves onCerrar={() => setGenerando(false)} />}
      {buscando && (
        <BuscarPersonaAccesosModal
          onOpenChange={setBuscando}
          onSeleccionar={(p) => setElegida(p.personaId)}
        />
      )}
    </div>
  );
}
