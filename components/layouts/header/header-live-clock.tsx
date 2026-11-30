"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { useServerTime } from "@/hooks/use-server-time";

export function HeaderLiveClock() {
  const { fechaTexto, horaTexto } = useServerTime();

  return (
    <div
      className="border-border/70 bg-muted/30 text-muted-foreground/90 hidden items-center gap-2 rounded-xl border px-2.5 py-1 text-xs select-none lg:flex"
      title="Fecha y hora oficial del servidor (con la cual se reflejan y registran los datos del sistema)"
    >
      <div className="text-foreground/90 hidden items-center gap-1.5 font-medium 2xl:flex">
        <HugeiconsIcon
          icon={Calendar03Icon}
          className="text-muted-foreground/80 size-3.5 shrink-0"
        />
        <span className="capitalize">{fechaTexto || "--/--/----"}</span>
      </div>
      <span className="text-border hidden select-none 2xl:inline">·</span>
      <div className="text-foreground/85 flex items-center gap-1.5 font-mono font-medium">
        <HugeiconsIcon icon={Clock01Icon} className="text-muted-foreground/80 size-3.5 shrink-0" />
        <span>{horaTexto || "--:--"}</span>
      </div>
    </div>
  );
}
