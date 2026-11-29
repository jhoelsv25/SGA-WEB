"use client";

import * as React from "react";
import {
  KioskoAvisoResultado,
  KioskoEntradaCodigo,
  KioskoFooter,
  KioskoHeader,
  KioskoReloj,
  KioskoTeclado,
  LONGITUD_CODIGO_DEFECTO,
  LONGITUD_CODIGO_MAXIMA,
  LONGITUD_PIN_DEFECTO,
  TIEMPO_AUTO_CIERRE_AVISO_MS,
  TIEMPO_AUTO_LIMPIEZA_ERROR_MS,
  esCodigoDeMarcado,
  identificarCodigo,
  kioskoAudio,
  locutar,
  locutarConNombre,
  locutarRechazo,
  FRASE_YA_MARCADO,
  nombreCompletoParaVoz,
  useConexionRed,
  useInactividad,
  useRelojDigital,
  type AvisoKiosko,
  type IdentificacionClave,
} from "@/features/kiosko";
import type { ValidarEquipoResponse } from "@/features/equipos/types";
import { firmarIngreso, firmarSalida, sesionesEnKiosko } from "../api";
import type { CredencialesKiosko, Sesion, SesionesKiosko } from "../types";
import { ListaSesionesKiosko } from "./lista-sesiones-kiosko";

const SIN_CONEXION = "Sin conexión. No se registró la firma; intente nuevamente.";

interface KioskoSesionesProps {
  token: string;
  equipo: NonNullable<ValidarEquipoResponse["equipo"]>;
}

/** La clase ya tiene ingreso y salida: no queda nada que firmar. */
const yaFirmada = (sesion: Sesion | undefined) =>
  sesion?.estado === "cumplida" || sesion?.estado === "parcial";

function mensajeDeError(error: unknown, enLinea: boolean): string {
  if (!enLinea) return SIN_CONEXION;
  return error instanceof Error && error.message ? error.message : SIN_CONEXION;
}

export function KioskoSesiones({ token, equipo }: KioskoSesionesProps) {
  const { estaEnLinea } = useConexionRed();
  const { horaFormateada, fechaFormateada } = useRelojDigital();
  const [sonido, setSonido] = React.useState(true);
  const [paso, setPaso] = React.useState<"codigo" | "pin" | "sesiones">("codigo");
  const [codigo, setCodigo] = React.useState("");
  const [pin, setPin] = React.useState("");
  const [datos, setDatos] = React.useState<SesionesKiosko | null>(null);
  const [elegidaId, setElegidaId] = React.useState<string | null>(null);
  const [tema, setTema] = React.useState("");
  const [procesando, setProcesando] = React.useState(false);
  // RF-010 V9: presente cuando se ingresó un código de marcado
  const [identificado, setIdentificado] = React.useState<IdentificacionClave | null>(null);
  const longitudSegundoDato = identificado?.longitudVerificacion ?? LONGITUD_PIN_DEFECTO;
  const [aviso, setAviso] = React.useState<AvisoKiosko | null>(null);
  const credenciales = React.useRef<CredencialesKiosko | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const timerAviso = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const enfocar = React.useCallback(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  React.useEffect(() => {
    enfocar();
    return () => {
      if (timerAviso.current) clearTimeout(timerAviso.current);
    };
  }, [enfocar]);

  const reiniciar = React.useCallback(() => {
    credenciales.current = null;
    setPaso("codigo");
    setCodigo("");
    setPin("");
    setIdentificado(null);
    setDatos(null);
    setElegidaId(null);
    setTema("");
    enfocar();
  }, [enfocar]);

  const mostrarAviso = React.useCallback((nuevo: AvisoKiosko, ms: number) => {
    if (timerAviso.current) clearTimeout(timerAviso.current);
    setAviso(nuevo);
    timerAviso.current = setTimeout(() => setAviso(null), ms);
  }, []);

  const avisarError = React.useCallback(
    (error: unknown) => {
      kioskoAudio.reproducirError(sonido);
      locutarRechazo(error, sonido, datos?.docenteNombre);
      mostrarAviso(
        { tipo: "error", titulo: "No se registró", mensaje: mensajeDeError(error, estaEnLinea) },
        TIEMPO_AUTO_LIMPIEZA_ERROR_MS,
      );
    },
    [datos?.docenteNombre, estaEnLinea, mostrarAviso, sonido],
  );

  useInactividad({ activo: paso !== "codigo" || Boolean(codigo), onInactividad: reiniciar });

  /** Con código de marcado el nombre ya se dijo: después solo se confirma. */
  const decir = (nombre: string, frase: string) =>
    identificado ? locutar(frase, sonido) : locutarConNombre(nombre, frase, sonido);

  /** Del código se pasa al segundo dato; un código de marcado muestra antes de quién es. */
  const continuar = async (codigoIngresado: string) => {
    if (!esCodigoDeMarcado(codigoIngresado)) {
      setPaso("pin");
      return;
    }
    setProcesando(true);
    try {
      const quien = await identificarCodigo(codigoIngresado, token);
      setIdentificado(quien);
      setPaso("pin");
      locutar(nombreCompletoParaVoz(quien.nombreCompleto), sonido);
    } catch (error) {
      avisarError(error);
      reiniciar();
    } finally {
      setProcesando(false);
      enfocar();
    }
  };

  const identificar = async (pinCompleto: string) => {
    const cred = { codigo: codigo.trim(), pin: pinCompleto };
    setProcesando(true);
    try {
      const respuesta = await sesionesEnKiosko(token, cred);
      const destacada = respuesta.sesiones.find((s) => s.id === respuesta.destacadaId);
      decir(
        respuesta.docenteNombre,
        respuesta.sesiones.length === 0
          ? (respuesta.mensaje ?? "")
          : yaFirmada(destacada)
            ? FRASE_YA_MARCADO
            : "Elija su clase.",
      );
      if (respuesta.sesiones.length === 0) {
        mostrarAviso(
          { tipo: "info", titulo: respuesta.docenteNombre, mensaje: respuesta.mensaje ?? "" },
          TIEMPO_AUTO_CIERRE_AVISO_MS,
        );
        reiniciar();
        return;
      }
      credenciales.current = cred;
      setDatos(respuesta);
      setElegidaId(respuesta.destacadaId ?? respuesta.sesiones[0].id);
      setPaso("sesiones");
    } catch (error) {
      avisarError(error);
      reiniciar();
    } finally {
      setProcesando(false);
    }
  };

  const firmar = async (tipo: "ingreso" | "salida") => {
    const cred = credenciales.current;
    if (!cred || !elegidaId) return;
    setProcesando(true);
    try {
      const resultado =
        tipo === "ingreso"
          ? await firmarIngreso(token, elegidaId, { ...cred, tema })
          : await firmarSalida(token, elegidaId, cred);
      kioskoAudio.reproducirExito(sonido);
      decir(
        datos?.docenteNombre ?? "",
        tipo === "ingreso" ? "Sesión marcada. Ingreso firmado." : "Sesión marcada. Salida firmada.",
      );
      mostrarAviso(
        {
          tipo: "exito",
          titulo: tipo === "ingreso" ? "Ingreso firmado" : "Salida firmada",
          mensaje: resultado.mensaje,
        },
        TIEMPO_AUTO_CIERRE_AVISO_MS,
      );
      reiniciar();
    } catch (error) {
      avisarError(error);
    } finally {
      setProcesando(false);
    }
  };

  const cambiarEntrada = (valor: string) => {
    kioskoAudio.reproducirTecla(sonido);
    if (paso === "codigo") {
      const recortado = valor.slice(0, LONGITUD_CODIGO_MAXIMA);
      setCodigo(recortado);
      if (recortado.length === LONGITUD_CODIGO_DEFECTO) void continuar(recortado);
    } else if (paso === "pin") {
      const recortado = valor.slice(0, longitudSegundoDato);
      setPin(recortado);
      if (recortado.length === longitudSegundoDato) void identificar(recortado);
    }
  };

  const enviarEntrada = () => {
    if (paso === "codigo" && codigo.length >= 3) void continuar(codigo);
    else if (paso === "pin" && pin.length >= 1) void identificar(pin);
    enfocar();
  };

  const valor = paso === "pin" ? pin : codigo;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between p-4 sm:p-6 lg:p-8">
      <KioskoAvisoResultado aviso={aviso} onCerrar={() => setAviso(null)} />
      <KioskoHeader
        institucion={null}
        equipo={equipo}
        sonidoHabilitado={sonido}
        onAlternarSonido={() => setSonido((s) => !s)}
      />

      <main className="my-auto grid grid-cols-1 items-center gap-8 py-6 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          <KioskoReloj hora={horaFormateada} fecha={fechaFormateada} />
          <div className="border-border/80 bg-card/60 space-y-2 rounded-3xl border p-5 shadow-2xs">
            <h2 className="text-foreground text-base font-bold sm:text-lg">
              Firma de sesiones de clase
            </h2>
            <p className="text-muted-foreground text-sm">
              Ingrese su código y su verificación (o su carné o DNI y PIN). Elija la sesión, escriba
              el tema y firme el ingreso; al terminar la clase, firme la salida.
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <div className="border-border/80 bg-card space-y-5 rounded-3xl border p-6 shadow-xl sm:p-7">
            {paso === "sesiones" && datos ? (
              <ListaSesionesKiosko
                docenteNombre={datos.docenteNombre}
                sesiones={datos.sesiones}
                elegidaId={elegidaId}
                onElegir={(id) => {
                  setElegidaId(id);
                  if (yaFirmada(datos.sesiones.find((s) => s.id === id))) {
                    locutarConNombre(datos.docenteNombre, FRASE_YA_MARCADO, sonido);
                  }
                }}
                tema={tema}
                onTema={setTema}
                procesando={procesando}
                onFirmarIngreso={() => void firmar("ingreso")}
                onFirmarSalida={() => void firmar("salida")}
                onTerminar={reiniciar}
              />
            ) : (
              <>
                {paso === "pin" && identificado && (
                  <div className="border-primary/20 bg-primary/10 text-primary rounded-2xl border px-4 py-2 text-center">
                    <p className="text-base font-black">{identificado.nombreCompleto}</p>
                    <p className="text-muted-foreground text-sm font-semibold">
                      {identificado.funcion}
                    </p>
                  </div>
                )}
                <KioskoEntradaCodigo
                  valor={valor}
                  onCambiar={cambiarEntrada}
                  onEnter={enviarEntrada}
                  inputRef={inputRef}
                  deshabilitado={procesando}
                  esModoPin={paso === "pin"}
                  etiqueta={
                    identificado
                      ? "Verificación"
                      : paso === "pin"
                        ? "PIN o verificación"
                        : "Código de docente o DNI"
                  }
                  placeholder={
                    paso === "pin" ? "•".repeat(longitudSegundoDato) : "Digite o pase su carné..."
                  }
                />
                <KioskoTeclado
                  key={identificado ? "verificacion" : paso}
                  conLetras={paso === "pin"}
                  letrasAlInicio={Boolean(identificado)}
                  onPulsarNumero={(d) => cambiarEntrada(valor + d)}
                  onBorrarTodo={() => (paso === "pin" ? setPin("") : setCodigo(""))}
                  onBorrarUltimo={() =>
                    paso === "pin"
                      ? setPin((p) => p.slice(0, -1))
                      : setCodigo((c) => c.slice(0, -1))
                  }
                  onEnviar={enviarEntrada}
                  deshabilitado={procesando}
                  puedeEnviar={paso === "pin" ? pin.length >= 1 : codigo.length >= 3}
                  textoBoton={
                    procesando
                      ? "Verificando..."
                      : paso === "pin"
                        ? "Ver mis sesiones"
                        : "Continuar"
                  }
                />
              </>
            )}
          </div>
        </div>
      </main>

      <KioskoFooter
        institucion={null}
        estaEnLinea={estaEnLinea}
        totalPendientes={0}
        enviandoCola={false}
      />
    </div>
  );
}
