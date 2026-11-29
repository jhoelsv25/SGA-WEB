import { resolveBackendUrl } from "@/lib/api-client";

/** Enlace y archivo que el docente presentó como documento (RF-011 V7). */
export function EnlacesJustificacion({
  documentoUrl,
  archivoUrl,
}: {
  documentoUrl?: string | null;
  archivoUrl?: string | null;
}) {
  const enlaces = [
    archivoUrl ? { href: resolveBackendUrl(archivoUrl), texto: "Ver archivo" } : null,
    documentoUrl ? { href: documentoUrl, texto: "Ver enlace" } : null,
  ].filter((e) => e !== null);
  if (enlaces.length === 0) {
    return <p className="text-muted-foreground text-xs">Sin documento adjunto</p>;
  }
  return (
    <div className="flex flex-wrap gap-3">
      {enlaces.map((e) => (
        <a
          key={e.texto}
          href={e.href}
          target="_blank"
          rel="noreferrer"
          className="text-primary text-sm font-medium underline"
        >
          {e.texto}
        </a>
      ))}
    </div>
  );
}
