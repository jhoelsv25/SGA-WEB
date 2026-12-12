"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Cancel01Icon, Notification01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  useMarcarNotificacionLeidaMutation,
  useMarcarTodasLeidasMutation,
  useNotificacionesConteoQuery,
  useNotificacionesQuery,
  useNotificacionesRealtime,
  usePushNotifications,
} from "../hooks";
import type { NotificacionItem } from "../types";
import { NotificacionSheetCard } from "./notificacion-sheet-card";

const PUSH_BELL_DISMISSED_KEY = "sga_push_bell_dismissed_until";

export function HeaderNotificationBell() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [soloNoLeidas, setSoloNoLeidas] = React.useState(false);
  const [pushDismissed, setPushDismissed] = React.useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const stored = localStorage.getItem(PUSH_BELL_DISMISSED_KEY);
      if (stored) return Date.now() < Number(stored);
    } catch {
      // ignore
    }
    return false;
  });

  // Escucha activa en tiempo real mediante SSE
  useNotificacionesRealtime();

  const { data: conteoData } = useNotificacionesConteoQuery();
  const unreadCount = conteoData?.unreadCount ?? 0;

  const { data: notificacionesData, isLoading } = useNotificacionesQuery({
    limit: 20,
  });

  const notificaciones = React.useMemo(() => {
    const lista = notificacionesData?.data ?? [];
    return soloNoLeidas ? lista.filter((n) => !n.leida) : lista;
  }, [notificacionesData?.data, soloNoLeidas]);

  const marcarLeidaMutation = useMarcarNotificacionLeidaMutation();
  const marcarTodasMutation = useMarcarTodasLeidasMutation();

  const {
    isSupported: isPushSupported,
    isSubscribed: isPushSubscribed,
    permission: pushPermission,
    isLoading: isPushLoading,
    subscribe: subscribePush,
  } = usePushNotifications();

  const handleDismissPush = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPushDismissed(true);
    try {
      localStorage.setItem(
        PUSH_BELL_DISMISSED_KEY,
        (Date.now() + 7 * 24 * 60 * 60 * 1000).toString(),
      );
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = (item: NotificacionItem) => {
    if (!item.leida) {
      marcarLeidaMutation.mutate(item.id);
    }
    if (item.enlaceUrl) {
      setOpen(false);
      router.push(item.enlaceUrl);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground relative size-9 rounded-full"
          aria-label="Notificaciones"
        >
          <HugeiconsIcon icon={Notification01Icon} className="size-5" />
          {unreadCount > 0 ? (
            <span className="bg-destructive text-destructive-foreground animate-in zoom-in-75 absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full text-[10px] font-bold">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        {/* Cabecera del Sheet */}
        <SheetHeader className="border-border/60 bg-muted/20 space-y-3 border-b px-5 pt-5 pb-3.5 text-left">
          <div className="flex items-center gap-2 pr-8">
            <SheetTitle className="text-base font-bold">Notificaciones</SheetTitle>
            {unreadCount > 0 ? (
              <Badge variant="secondary" className="rounded-full px-2 py-0.5 text-[11px] font-bold">
                {unreadCount} sin leer
              </Badge>
            ) : null}
          </div>
          <SheetDescription className="sr-only">
            Centro de alertas y avisos recientes de tu cuenta.
          </SheetDescription>

          {/* Filtros rápidos + marcar todas */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoloNoLeidas(false)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  !soloNoLeidas
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setSoloNoLeidas(true)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  soloNoLeidas
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                Sin leer ({unreadCount})
              </button>
            </div>

            {unreadCount > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => marcarTodasMutation.mutate()}
                disabled={marcarTodasMutation.isPending}
                className="text-primary hover:text-primary h-7 gap-1 rounded-lg px-2 text-xs"
              >
                <HugeiconsIcon icon={Tick02Icon} className="size-3.5" />
                Marcar todas
              </Button>
            ) : null}
          </div>
        </SheetHeader>

        {/* Banner Push opcional */}
        {isPushSupported && !isPushSubscribed && !pushDismissed && pushPermission !== "denied" ? (
          <div className="border-border/60 border-b px-4 py-3">
            <div className="bg-primary/10 border-primary/20 flex items-center justify-between gap-2 rounded-xl border px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <HugeiconsIcon icon={Notification01Icon} className="text-primary size-4 shrink-0" />
                <span className="text-foreground truncate text-xs font-medium">
                  Recibe alertas en este dispositivo
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => subscribePush()}
                  disabled={isPushLoading}
                  className="h-7 rounded-lg px-2.5 text-[11px] font-semibold"
                >
                  {isPushLoading ? "..." : "Activar"}
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={handleDismissPush}
                  className="text-muted-foreground hover:text-foreground size-7 rounded-lg"
                  title="No mostrar por ahora"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Lista en tarjetas */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {isLoading ? (
            <div className="text-muted-foreground py-12 text-center text-xs">
              Cargando notificaciones...
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="space-y-2 py-14 text-center">
              <div className="bg-muted text-muted-foreground mx-auto flex size-12 items-center justify-center rounded-2xl">
                <HugeiconsIcon icon={Notification01Icon} className="size-6 stroke-1" />
              </div>
              <p className="text-foreground text-sm font-semibold">
                {soloNoLeidas ? "Estás al día" : "Sin notificaciones"}
              </p>
              <p className="text-muted-foreground text-xs">
                {soloNoLeidas
                  ? "No tienes notificaciones pendientes por leer."
                  : "Cuando haya novedades o comunicados aparecerán aquí."}
              </p>
            </div>
          ) : (
            notificaciones.map((item) => (
              <NotificacionSheetCard
                key={item.id}
                item={item}
                onSelect={handleNotificationClick}
                onMarcarLeida={(id) => marcarLeidaMutation.mutate(id)}
                markingRead={marcarLeidaMutation.isPending}
              />
            ))
          )}
        </div>

        {/* Pie fijo */}
        <div className="border-border/60 bg-muted/20 border-t p-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
              router.push("/admin/notificaciones");
            }}
            className="w-full rounded-xl text-xs font-semibold"
          >
            Ver todas las notificaciones
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
