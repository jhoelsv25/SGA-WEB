"use client";

import { BookOpen01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { PanelMiClase } from "./components/panel-mi-clase";

export function MiClasePage() {
  return (
    <div className="animate-in fade-in-50 flex flex-col gap-6 duration-300">
      <PageHeader
        title="Mi clase"
        description="Sus clases de hoy: inicie la clase, llame lista y ciérrela."
        icon={BookOpen01Icon}
        breadcrumbs={[{ label: "Inicio", href: "/admin/dashboard" }, { label: "Mi clase" }]}
      />
      <PanelMiClase />
    </div>
  );
}
