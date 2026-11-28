"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Key01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { BuscarPersonaAccesosModal } from "./buscar-persona-modal";
import { FichaAccesos } from "./ficha-accesos";

export function AccesosPage() {
  const [buscando, setBuscando] = React.useState(false);
  const [elegida, setElegida] = React.useState<string | null>(null);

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
          <Button type="button" onClick={() => setBuscando(true)} className="min-h-10 gap-2 px-5">
            <HugeiconsIcon icon={Search01Icon} className="size-4" />
            {elegida ? "Cambiar persona" : "Buscar persona"}
          </Button>
        </div>
        {elegida && <FichaAccesos personaId={elegida} />}
      </section>
      {buscando && (
        <BuscarPersonaAccesosModal
          onOpenChange={setBuscando}
          onSeleccionar={(p) => setElegida(p.personaId)}
        />
      )}
    </div>
  );
}
