"use client";

import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { PanelMiClase } from "./components/panel-mi-clase";

export function MiClasePage() {
  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Mi clase"
        description="Consulte sus clases de hoy, verifique su estado de firma y acceda al llamado de lista."
        icon={BookOpen01Icon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Mi clase" }]}
      />
      <PanelMiClase />
    </div>
  );
}
