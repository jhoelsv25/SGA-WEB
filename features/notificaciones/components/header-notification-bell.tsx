"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpDownIcon,
  Cancel01Icon,
  Notification01Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { type CategoriaNotificacion, getNotificacionCategoriaConfig } from "../utils";
import { NotificacionSheetCard } from "./notificacion-sheet-card";

const PUSH_BELL_DISMISSED_KEY = "sga_push_bell_dismissed_until";

type FiltroCategoria = "todas" | CategoriaNotificacion;
type OrdenNotificacion = "recientes" | "antiguas";

export function HeaderNotificationBell() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [soloNoLeidas, setSoloNoLeidas] = React.useState(false);
  const [categoriaFiltro, setCategoriaFiltro] = React.useState<FiltroCategoria>("todas");
  const [orden, setOrden] = React.useState<OrdenNotificacion>("recientes");
  const [busqueda, setBusqueda] = React.useState("");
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
    limit: 30,
  });

  const categoriasDisponibles = React.useMemo(() => {
    const mapa = new Map<CategoriaNotificacion, { label: string; count: number }>();
    for (const n of notificacionesData?.data ?? []) {
      const cat = getNotificacionCategoriaConfig(n);
      const actual = mapa.get(cat.id);
      mapa.set(cat.id, { label: cat.label, count: (actual?.count ?? 0) + 1 });
    }
    return Array.from(mapa.entries()).map(([id, info]) => ({ id, ...info }));
  }, [notificacionesData?.data]);

  const notificaciones = React.useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const filtradas = (notificacionesData?.data ?? []).filter((n) => {
      if (soloNoLeidas && n.leida) return false;
      if (categoriaFiltro !== "todas" && getNotificacionCategoriaConfig(n).id !== categoriaFiltro) {
        return false;
      }
      if (q && !`${n.titulo} ${n.mensaje}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...filtradas].sort((a, b) => {
      const ta = new Date(a.creadoEn).getTime();
      const tb = new Date(b.creadoEn).getTime();
      return orden === "recientes" ? tb - ta : ta - tb;
    });
  }, [notificacionesData?.data, soloNoLeidas, categoriaFiltro, busqueda, orden]);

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
        {/* Cabecera + filtros + búsqueda + orden */}
        <SheetHeader className="border-border/60 bg-card space-y-3 border-b px-5 pt-5 pb-3.5 text-left">
          <div className="flex items-center justify-between gap-2 pr-8">
            <div className="flex items-center gap-2">
              <SheetTitle className="text-base font-bold">Notificaciones</SheetTitle>
              {unreadCount > 0 ? (
                <Badge
                  variant="secondary"
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                >
                  {unreadCount} sin leer
                </Badge>
              ) : null}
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
          <SheetDescription className="sr-only">
            Centro de alertas y avisos recientes de tu cuenta.
          </SheetDescription>

          {/* Buscador + ordenamiento */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <HugeiconsIcon
                icon={Search01Icon}
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
              />
              <Input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar notificación…"
                className="h-8.5 rounded-xl pl-8.5 text-xs"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOrden((prev) => (prev === "recientes" ? "antiguas" : "recientes"))}
              className="h-8.5 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs"
              title="Cambiar orden"
            >
              <HugeiconsIcon icon={ArrowUpDownIcon} className="size-3.5" />
              <span>{orden === "recientes" ? "Recientes" : "Antiguas"}</span>
            </Button>
          </div>

          {/* Estado (Todas / Sin leer) */}
          <div className="flex flex-wrap items-center gap-1.5">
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

            {/* Filtro por categoría real */}
            {categoriasDisponibles.length > 1 ? (
              <>
                <span className="bg-border/70 mx-0.5 h-4 w-px" />
                <button
                  type="button"
                  onClick={() => setCategoriaFiltro("todas")}
                  className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                    categoriaFiltro === "todas"
                      ? "bg-foreground text-background"
                      : "bg-muted/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todas las categorías
                </button>
                {categoriasDisponibles.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setCategoriaFiltro((prev) => (prev === cat.id ? "todas" : cat.id))
                    }
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                      categoriaFiltro === cat.id
                        ? "bg-foreground text-background"
                        : "bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </>
            ) : null}
          </div>
        </SheetHeader>

        {/* Banner Push opcional */}
        {isPushSupported && !isPushSubscribed && !pushDismissed && pushPermission !== "denied" ? (
          <div className="border-border/60 bg-muted/20 border-b px-4 py-2.5">
            <div className="bg-card border-border/70 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 shadow-2xs">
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

        {/* Lista de tarjetas sobre fondo suave */}
        <div className="bg-muted/25 flex-1 space-y-3 overflow-y-auto p-4">
          {isLoading ? (
            <div className="text-muted-foreground py-12 text-center text-xs">
              Cargando notificaciones...
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="space-y-2 py-14 text-center">
              <div className="bg-card border-border/60 text-muted-foreground mx-auto flex size-12 items-center justify-center rounded-2xl border">
                <HugeiconsIcon icon={Notification01Icon} className="size-6 stroke-1" />
              </div>
              <p className="text-foreground text-sm font-semibold">
                {busqueda || categoriaFiltro !== "todas"
                  ? "Sin resultados con ese filtro"
                  : soloNoLeidas
                    ? "Estás al día"
                    : "Sin notificaciones"}
              </p>
              <p className="text-muted-foreground text-xs">
                {busqueda || categoriaFiltro !== "todas"
                  ? "Prueba cambiando la categoría o limpiando la búsqueda."
                  : soloNoLeidas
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
        <div className="border-border/60 bg-card border-t p-3">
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
