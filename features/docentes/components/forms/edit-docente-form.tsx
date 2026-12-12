"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SelectOption } from "@/components/common/select";
import { Spinner } from "@/components/common/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCatalogo } from "@/features/catalogos";
import { editDocenteSchema, type EditDocenteFormValues } from "../../schemas/docentes.schema";
import type {
  Docente,
  EstadoDocente,
  JornadaHoras,
  TipoContrato,
} from "../../types/docentes.types";

const jornadaOptions: { value: string; label: string }[] = [
  { value: "20", label: "20 horas pedagógicas" },
  { value: "24", label: "24 horas pedagógicas" },
  { value: "30", label: "30 horas pedagógicas" },
  { value: "40", label: "40 horas pedagógicas" },
];

const estadoOptions: { value: EstadoDocente; label: string }[] = [
  { value: "activo", label: "Activo" },
  { value: "licencia", label: "Licencia" },
  { value: "cesado", label: "Cesado" },
];

interface EditDocenteFormProps {
  docente: Docente;
  onSubmit: (values: EditDocenteFormValues) => Promise<void> | void;
  isLoading?: boolean;
  puedeEditarLaboral?: boolean;
  onCancel: () => void;
}

export function EditDocenteForm({
  docente,
  onSubmit,
  isLoading = false,
  puedeEditarLaboral = true,
  onCancel,
}: EditDocenteFormProps) {
  const condiciones = useCatalogo("condicion_docente");
  const { persona } = docente;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EditDocenteFormValues>({
    resolver: zodResolver(editDocenteSchema),
    defaultValues: {
      especialidad: docente.especialidad || "",
      tituloProfesional: docente.tituloProfesional || "",
      colegiosAnteriores: docente.colegiosAnteriores || "",
      tipoContrato: docente.tipoContrato,
      jornadaHoras: docente.jornadaHoras,
      fechaIngreso: docente.fechaIngreso || "",
      estado: docente.estado,
      firmaUrl: docente.firmaUrl || "",
      celular: persona.celular || "",
      telefono: persona.telefono || "",
      correo: persona.correo || "",
      fechaNacimiento: persona.fechaNacimiento || "",
      direccion: persona.direccion || "",
      distrito: persona.distrito || "",
      fotoUrl: persona.fotoUrl || "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Resumen del docente */}
      <div className="border-border/60 bg-muted/30 space-y-1 rounded-xl border p-3.5">
        <p className="text-foreground text-sm font-semibold">{persona.nombreCompleto}</p>
        <p className="text-muted-foreground text-xs">
          Código: <span className="font-mono font-medium">{docente.codigo}</span> · Documento:{" "}
          <span className="font-mono font-medium">
            {persona.tipoDocumento.toUpperCase()} {persona.numeroDocumento}
          </span>
        </p>
      </div>

      <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
        {/* 1. Datos personales y contacto */}
        <section className="space-y-3">
          <p className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
            Datos personales y contacto
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="celular" className="text-xs font-medium">
                Celular
              </Label>
              <Input
                id="celular"
                placeholder="Ej. 987654321"
                disabled={isLoading}
                {...register("celular")}
              />
              {errors.celular && (
                <p className="text-destructive text-xs">{errors.celular.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="telefono" className="text-xs font-medium">
                Teléfono alterno
              </Label>
              <Input
                id="telefono"
                placeholder="Ej. 067-451234"
                disabled={isLoading}
                {...register("telefono")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="correo" className="text-xs font-medium">
                Correo electrónico
              </Label>
              <Input
                id="correo"
                type="email"
                placeholder="docente@colegio.edu.pe"
                disabled={isLoading}
                {...register("correo")}
              />
              {errors.correo && <p className="text-destructive text-xs">{errors.correo.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fechaNacimiento" className="text-xs font-medium">
                Fecha de nacimiento
              </Label>
              <Input
                id="fechaNacimiento"
                type="date"
                disabled={isLoading}
                {...register("fechaNacimiento")}
              />
              {errors.fechaNacimiento && (
                <p className="text-destructive text-xs">{errors.fechaNacimiento.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="direccion" className="text-xs font-medium">
                Dirección
              </Label>
              <Input
                id="direccion"
                placeholder="Jr. / Av. y número"
                disabled={isLoading}
                {...register("direccion")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="distrito" className="text-xs font-medium">
                Distrito
              </Label>
              <Input
                id="distrito"
                placeholder="Ej. Lircay"
                disabled={isLoading}
                {...register("distrito")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fotoUrl" className="text-xs font-medium">
              URL de foto de perfil (opcional)
            </Label>
            <Input
              id="fotoUrl"
              placeholder="https://..."
              disabled={isLoading}
              {...register("fotoUrl")}
            />
          </div>
        </section>

        {/* 2. Formación y experiencia previa */}
        <section className="border-border/60 space-y-3 border-t pt-4">
          <p className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
            Formación y experiencia previa
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="especialidad" className="text-xs font-medium">
                Especialidad pedagógica
              </Label>
              <Input
                id="especialidad"
                placeholder="Ej. Matemáticas, Comunicación..."
                disabled={isLoading}
                {...register("especialidad")}
              />
              {errors.especialidad && (
                <p className="text-destructive text-xs">{errors.especialidad.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tituloProfesional" className="text-xs font-medium">
                Título profesional
              </Label>
              <Input
                id="tituloProfesional"
                placeholder="Ej. Licenciado en Educación Secundaria"
                disabled={isLoading}
                {...register("tituloProfesional")}
              />
              {errors.tituloProfesional && (
                <p className="text-destructive text-xs">{errors.tituloProfesional.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="colegiosAnteriores" className="text-xs font-medium">
              Colegios donde enseñó antes de este colegio
            </Label>
            <Textarea
              id="colegiosAnteriores"
              rows={3}
              placeholder="Ej. I.E. San Ramón (2020–2023), I.E. Santa Isabel (2024–2025)..."
              disabled={isLoading}
              {...register("colegiosAnteriores")}
            />
            {errors.colegiosAnteriores && (
              <p className="text-destructive text-xs">{errors.colegiosAnteriores.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="firmaUrl" className="text-xs font-medium">
              URL de firma digitalizada (opcional)
            </Label>
            <Input
              id="firmaUrl"
              placeholder="https://..."
              disabled={isLoading}
              {...register("firmaUrl")}
            />
          </div>
        </section>

        {/* 3. Datos laborales (solo Admin / Director / Subdirector) */}
        {puedeEditarLaboral ? (
          <section className="border-border/60 space-y-3 border-t pt-4">
            <p className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
              Información laboral y estado
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Régimen de contrato *</Label>
                <Controller
                  control={control}
                  name="tipoContrato"
                  render={({ field }) => (
                    <SelectOption
                      options={condiciones.opciones(docente.tipoContrato)}
                      value={field.value}
                      onSelect={(val) => field.onChange(val as TipoContrato)}
                      placeholder="Seleccionar contrato..."
                      disabled={isLoading}
                    />
                  )}
                />
                {errors.tipoContrato && (
                  <p className="text-destructive text-xs">{errors.tipoContrato.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Jornada laboral *</Label>
                <Controller
                  control={control}
                  name="jornadaHoras"
                  render={({ field }) => (
                    <SelectOption
                      options={jornadaOptions}
                      value={String(field.value)}
                      onSelect={(val) => field.onChange(Number(val) as JornadaHoras)}
                      placeholder="Seleccionar jornada..."
                      disabled={isLoading}
                    />
                  )}
                />
                {errors.jornadaHoras && (
                  <p className="text-destructive text-xs">{errors.jornadaHoras.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fechaIngreso" className="text-xs font-medium">
                  Fecha de ingreso
                </Label>
                <Input
                  id="fechaIngreso"
                  type="date"
                  disabled={isLoading}
                  {...register("fechaIngreso")}
                />
                {errors.fechaIngreso && (
                  <p className="text-destructive text-xs">{errors.fechaIngreso.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Estado administrativo *</Label>
                <Controller
                  control={control}
                  name="estado"
                  render={({ field }) => (
                    <SelectOption
                      options={estadoOptions}
                      value={field.value}
                      onSelect={(val) => field.onChange(val as EstadoDocente)}
                      placeholder="Seleccionar estado..."
                      disabled={isLoading}
                    />
                  )}
                />
                {errors.estado && (
                  <p className="text-destructive text-xs">{errors.estado.message}</p>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {/* Botones de acción */}
      <div className="border-border/60 flex justify-end gap-2.5 border-t pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          className="h-10 gap-1.5 rounded-full px-4.5 text-xs font-semibold"
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
          <span>Cancelar</span>
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="shadow-primary/20 h-10 gap-1.5 rounded-full px-5 text-xs font-semibold shadow-md"
        >
          {isLoading ? (
            <Spinner className="size-3.5" />
          ) : (
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
          )}
          <span>Guardar cambios</span>
        </Button>
      </div>
    </form>
  );
}
