"use client";

import * as React from "react";
import { ArrowUpRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NotificacionItem } from "../types";
import { formatNotificacionFecha, getNotificacionVisualConfig } from "../utils";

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
  const config = getNotificacionVisualConfig(item.tipo);
  const fechaFormateada = formatNotificacionFecha(item.creadoEn);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className={cn(
        "group relative cursor-pointer rounded-2xl border p-3.5 text-left transition-all hover:shadow-xs",
        item.leida
          ? "border-border/60 bg-card/60 hover:border-border opacity-85 hover:opacity-100"
          : "border-primary/30 bg-primary/[0.04] hover:border-primary/50 shadow-2xs",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl border",
            config.bgClass,
          )}
        >
          <HugeiconsIcon icon={config.icon} className="size-4" />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              {!item.leida ? (
                <span
                  className="bg-primary ring-primary/25 size-2 shrink-0 rounded-full ring-2"
                  title="Sin leer"
                />
              ) : null}
              <p className="text-foreground truncate text-xs leading-snug font-bold">
                {item.titulo}
              </p>
            </div>
            <Badge variant={config.badgeVariant} className="h-4.5 shrink-0 px-1.5 py-0 text-[10px]">
              {config.badgeLabel}
            </Badge>
          </div>

          <p className="text-muted-foreground line-clamp-3 text-xs leading-relaxed whitespace-pre-line">
            {item.mensaje}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <time className="text-muted-foreground/80 text-[11px]">{fechaFormateada}</time>

            <div className="flex items-center gap-1">
              {!item.leida ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={markingRead}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarcarLeida(item.id);
                  }}
                  className="text-primary hover:text-primary h-6 gap-1 rounded-lg px-2 text-[11px]"
                >
                  <HugeiconsIcon icon={Tick02Icon} className="size-3" />
                  Leída
                </Button>
              ) : null}

              {item.enlaceUrl ? (
                <span className="text-muted-foreground group-hover:text-primary inline-flex items-center gap-0.5 text-[11px] font-semibold transition-colors">
                  Abrir
                  <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3" />
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
