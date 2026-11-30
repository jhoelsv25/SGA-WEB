"use client";

import * as React from "react";
import { apiClient } from "@/lib/api-client";
import {
  ZONA_HORARIA_LIMA,
  estaSincronizadoConServidor,
  obtenerFechaServidor,
  registrarOffsetServidor,
  suscribirTiempoServidor,
} from "@/lib/server-time";

export interface TiempoServidorInfo {
  fecha: Date;
  fechaTexto: string;       // ej. "dom., 29 nov. 2026"
  fechaCorta: string;       // ej. "29/11/2026"
  horaTexto: string;        // ej. "05:53 p. m."
  horaConSegundos: string;  // ej. "05:53:20 p. m."
  sincronizado: boolean;
}

const formateadorFecha = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA_LIMA,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const formateadorFechaCorta = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA_LIMA,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const formateadorHora = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA_LIMA,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const formateadorHoraSegundos = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA_LIMA,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

function calcularEstadoTiempo(): TiempoServidorInfo {
  const ahora = obtenerFechaServidor();
  return {
    fecha: ahora,
    fechaTexto: formateadorFecha.format(ahora),
    fechaCorta: formateadorFechaCorta.format(ahora),
    horaTexto: formateadorHora.format(ahora),
    horaConSegundos: formateadorHoraSegundos.format(ahora),
    sincronizado: estaSincronizadoConServidor(),
  };
}

export function useServerTime(): TiempoServidorInfo {
  const [tiempo, setTiempo] = React.useState<TiempoServidorInfo>(calcularEstadoTiempo);

  React.useEffect(() => {
    // Si aún no hemos sincronizado con el servidor, consultar el endpoint dedicado
    if (!estaSincronizadoConServidor()) {
      apiClient
        .get<{ timestamp: number; fecha: string; hora: string }>("/tiempo")
        .then((res) => {
          if (res.data?.timestamp) {
            registrarOffsetServidor(res.data.timestamp - Date.now());
          }
        })
        .catch(() => {
          // Si falla, el interceptor de peticiones usará la cabecera HTTP Date
        });
    }

    const actualizar = () => {
      setTiempo(calcularEstadoTiempo());
    };

    const desuscribir = suscribirTiempoServidor(actualizar);
    actualizar();

    // Ticker cada segundo para actualizar reloj y fecha si cambia de medianoche
    const intervalo = setInterval(actualizar, 1000);

    return () => {
      desuscribir();
      clearInterval(intervalo);
    };
  }, []);

  return tiempo;
}
