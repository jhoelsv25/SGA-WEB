import type { ResultadoMarcacion } from "../types";

/**
 * Gestor de audio para el terminal Kiosko (RF-010 V11: solo tonos, sin voz).
 *
 * Utiliza Web Audio API para tonos sintéticos de tecla, éxito, advertencia y error.
 * Si el navegador o dispositivo no soporta la API, degrada silenciosamente
 * sin provocar errores en tiempo de ejecución.
 */
class KioskoAudioManager {
  private ctx: AudioContext | null = null;

  private getContext(sonidoHabilitado: boolean): AudioContext | null {
    if (!sonidoHabilitado || typeof window === "undefined") return null;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Reproduce un sonido breve y sutil de pulsación de tecla virtual o física.
   */
  public reproducirTecla(sonidoHabilitado = true): void {
    try {
      const ctx = this.getContext(sonidoHabilitado);
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {
      // Degrada silenciosamente
    }
  }

  /**
   * Reproduce un tono armónico de confirmación exitosa de marcación (chime de 3 notas).
   */
  public reproducirExito(sonidoHabilitado = true): void {
    try {
      const ctx = this.getContext(sonidoHabilitado);
      if (!ctx) return;

      const playTone = (freq: number, startOffset: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + startOffset);
        osc.stop(ctx.currentTime + startOffset + duration);
      };

      // Chime ascendente armónico (C6, E6, G6)
      playTone(1046.5, 0, 0.22);
      playTone(1318.5, 0.1, 0.35);
      playTone(1567.98, 0.2, 0.5);
    } catch {
      // Degrada silenciosamente
    }
  }

  /**
   * Reproduce un tono intermedio de dos notas iguales: la marca se registró, pero con tardanza,
   * antes de la hora o fuera de horario.
   */
  public reproducirAdvertencia(sonidoHabilitado = true): void {
    try {
      const ctx = this.getContext(sonidoHabilitado);
      if (!ctx) return;

      const playTone = (freq: number, startOffset: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + startOffset);
        osc.stop(ctx.currentTime + startOffset + 0.19);
      };

      playTone(660, 0);
      playTone(660, 0.22);
    } catch {
      // Degrada silenciosamente
    }
  }

  /**
   * Reproduce un tono de alerta suave cuando ocurre un error o el servicio no está disponible.
   */
  public reproducirError(sonidoHabilitado = true): void {
    try {
      const ctx = this.getContext(sonidoHabilitado);
      if (!ctx) return;

      const playTone = (freq: number, startOffset: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

        gain.gain.setValueAtTime(0.08, ctx.currentTime + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + startOffset);
        osc.stop(ctx.currentTime + startOffset + 0.13);
      };

      playTone(280, 0);
      playTone(220, 0.1);
    } catch {
      // Degrada silenciosamente
    }
  }
}

export const kioskoAudio = new KioskoAudioManager();

/**
 * Suena según el resultado de la marcación: éxito si quedó a tiempo, advertencia si quedó con
 * tardanza, antes de la hora o fuera de horario, y aviso (error) si ya estaba registrada.
 */
export function reproducirResultadoMarcacion(
  resultado: Pick<ResultadoMarcacion, "estado">,
  sonidoHabilitado = true,
): void {
  if (resultado.estado === "ya_marco") {
    kioskoAudio.reproducirError(sonidoHabilitado);
  } else if (
    resultado.estado === "tardanza" ||
    resultado.estado === "salida_anticipada" ||
    resultado.estado === "fuera_de_horario"
  ) {
    kioskoAudio.reproducirAdvertencia(sonidoHabilitado);
  } else {
    kioskoAudio.reproducirExito(sonidoHabilitado);
  }
}
