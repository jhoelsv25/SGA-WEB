import type { Metadata } from "next";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { MarcasRechazadasView } from "@/features/biometrico/views/marcas-rechazadas-view";

export const metadata: Metadata = {
  title: "Marcas rechazadas del reloj",
  description: "Marcas del reloj que no se convirtieron en asistencia.",
};

export default function AdminBiometricoMarcasRechazadasRoute() {
  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Marcas rechazadas del reloj"
        description="Marcas del reloj que no se convirtieron en asistencia: corrige el código o descártalas."
        icon={Alert02Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Biométrico" },
          { label: "Marcas rechazadas" },
        ]}
      />
      <MarcasRechazadasView />
    </div>
  );
}
