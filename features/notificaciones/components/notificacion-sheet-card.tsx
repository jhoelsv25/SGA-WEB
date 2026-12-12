"use client";

import * as React from "react";
import { ArrowUpRight01Icon, Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NotificacionItem } from "../types";
import { formatNotificacionFecha, getNotificacionCategoriaConfig } from "../utils";

interface NotificacionSheetCardProps {
  item: NotificacionItem;
  onSelect: (item: NotificacionItem) => void;
  onMarcarLeida: (id: string) => void;
  markingRead?: boolean;
}

export function NotificacionSheetCard({
  item,
  onSelect,
  onMarcarLeida,
  markingRead = false,
}: NotificacionSheetCardProps) {
  const categoria = getNotificacionCategoriaConfig(item);
  const fechaFormateada = formatNotificacionFecha(item.creadoEn);

  return (
    <article
      className={cn(
        "border-border/70 bg-card hover:border-primary/40 flex flex-col overflow-hidden rounded-2xl border shadow-xs transition-all hover:shadow-md",
        item.leida && "opacity-85 hover:opacity-100",
      )}
    >
      {/* Cabecera estilo tarjeta limpia */}
      <div
        className={cn(
          "border-border/50 flex items-start justify-between gap-2.5 border-b px-4 py-3",
          !item.leida
            ? "from-primary/8 via-primary/3 bg-gradient-to-br to-transparent"
            : "bg-muted/20",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl border",
              categoria.bgClass,
            )}
          >
            <HugeiconsIcon icon={categoria.icon} className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {!item.leida ? (
                <span
                  className="bg-primary ring-primary/20 size-2 shrink-0 rounded-full ring-2"
                  title="Sin leer"
                />
              ) : null}
              <h4 className="text-foreground truncate text-xs leading-snug font-bold">
                {item.titulo}
              </h4>
            </div>
            <p className="text-muted-foreground mt-0.5 inline-flex items-center gap-1 text-[11px]">
              <HugeiconsIcon icon={Clock01Icon} className="size-3 shrink-0" />
              <span>{fechaFormateada}</span>
            </p>
          </div>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
            categoria.badgeClass,
          )}
        >
          {categoria.label}
        </span>
      </div>

      {/* Mensaje */}
      <div className="px-4 py-3">
        <p className="text-muted-foreground line-clamp-3 text-xs leading-relaxed whitespace-pre-line">
          {item.mensaje}
        </p>
      </div>

      {/* Pie de acciones */}
      {item.enlaceUrl || !item.leida ? (
        <div className="border-border/50 bg-muted/15 flex items-center gap-2 border-t px-4 py-2.5">
          {item.enlaceUrl ? (
            <Button
              type="button"
              size="sm"
              className="h-8 flex-1 gap-1.5 rounded-xl text-xs"
              onClick={() => onSelect(item)}
            >
              <span>{categoria.ctaLabel}</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </Button>
          ) : null}

          {!item.leida ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={markingRead}
              className={cn("h-8 gap-1 rounded-xl text-xs", !item.enlaceUrl && "flex-1")}
              onClick={() => onMarcarLeida(item.id)}
            >
              <HugeiconsIcon icon={Tick02Icon} className="size-3.5" />
              <span>Marcar leída</span>
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
