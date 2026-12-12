"use client";

import Link from "next/link";
import { ArrowRight01Icon, ListViewIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PageHeader } from "@/components/common/page-header";
import { tablasDelUsuario } from "@/config";
import { gruposTablasSistema } from "@/config/navigation/tablas-sistema";
import { useSession } from "@/features/auth";

export function PortadaTablasSistema() {
  const { data: sesion } = useSession();
  const usuario = sesion?.user;
  if (!usuario) return null;

  const rol = usuario.activeRoleName ?? usuario.roles?.[0];
  const visibles = new Map(
    tablasDelUsuario({
      esAdministrador: rol === "Administrador",
      menuRoutes: usuario.menuRoutes,
    }).map((tabla) => [tabla.link, tabla]),
  );

  return (
    <div className="animate-in fade-in-50 space-y-7 duration-300">
      <PageHeader
        title="Tablas del sistema"
        icon={ListViewIcon}
        breadcrumbs={[
          { label: "Inicio", href: "/admin/dashboard" },
          { label: "Tablas del sistema" },
        ]}
      />

      {gruposTablasSistema.map(({ nombre, rutas }) => {
        const tablas = rutas.flatMap((ruta) => {
          const tabla = visibles.get(ruta);
          return tabla ? [tabla] : [];
        });
        if (!tablas.length) return null;

        return (
          <section key={nombre} aria-label={nombre} className="space-y-3">
            <h2 className="text-foreground text-base font-semibold">{nombre}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {tablas.map((tabla) => (
                <li key={tabla.id}>
                  <Link
                    href={tabla.link}
                    className="group border-border bg-card hover:border-primary/45 focus-visible:ring-ring flex h-full items-start gap-3 rounded-xl border p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span
                      className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg"
                      aria-hidden="true"
                    >
                      <HugeiconsIcon icon={tabla.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="group-hover:text-primary block text-sm font-semibold">
                        {tabla.label}
                      </span>
                      <span className="text-muted-foreground block text-sm leading-relaxed">
                        {tabla.description}
                      </span>
                    </span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      className="text-muted-foreground group-hover:text-primary mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
