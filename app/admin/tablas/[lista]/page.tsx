import type { Metadata } from "next";
import { TablasSistemaPage } from "@/features/catalogos";

export const metadata: Metadata = {
  title: "Tablas del sistema",
  description: "Valores que se ofrecen en los formularios",
};

export default async function AdminTablaSistemaRoute({
  params,
}: {
  params: Promise<{ lista: string }>;
}) {
  const { lista } = await params;
  return <TablasSistemaPage key={lista} slug={lista} />;
}
