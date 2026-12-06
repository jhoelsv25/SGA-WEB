import type { Metadata } from "next";
import { UserSearch01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/common/page-header";
import { UsuariosRelojView } from "@/features/biometrico/views/usuarios-reloj-view";

export const metadata: Metadata = {
  title: "Usuarios del reloj",
  description: "Usuarios del reloj biométrico cruzados con las personas del sistema.",
};

export default function AdminBiometricoUsuariosRelojRoute() {
  return (
    <div className="animate-in fade-in-50 space-y-6 duration-300">
      <PageHeader
        title="Usuarios del reloj"
        description="Qué usuarios tiene el reloj y a qué persona del sistema corresponde cada uno."
        icon={UserSearch01Icon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Biométrico" },
          { label: "Usuarios del reloj" },
        ]}
      />
      <UsuariosRelojView />
    </div>
  );
}
