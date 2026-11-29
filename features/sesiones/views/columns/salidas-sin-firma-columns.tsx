import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/common/data-table";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters/date";
import type { Sesion } from "../../types";

export function getSalidasSinFirmaColumns(
  onRegistrar: (sesion: Sesion) => void,
): ColumnDef<Sesion>[] {
  return [
    {
      accessorKey: "fecha",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha" />,
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="text-xs">
            <p className="text-foreground font-semibold">{formatDate(s.fecha)}</p>
            <p className="text-muted-foreground font-mono">
              {s.horaInicio}–{s.horaFin}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "docenteNombre",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Docente" />,
      cell: ({ row }) => <span className="text-xs sm:text-sm">{row.original.docenteNombre}</span>,
    },
    {
      id: "seccionCurso",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Sección y curso" />,
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium sm:text-sm">{row.original.seccionNombre}</p>
          <p className="text-muted-foreground text-xs">{row.original.cursoNombre}</p>
        </div>
      ),
    },
    {
      accessorKey: "horaIngreso",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Ingreso" />,
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.horaIngreso}</span>,
    },
    {
      accessorKey: "minutosPerdidos",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Minutos perdidos" />,
      cell: ({ row }) => <span className="text-xs">{row.original.minutosPerdidos} min</span>,
    },
    {
      id: "acciones",
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button size="sm" variant="outline" onClick={() => onRegistrar(row.original)}>
            Registrar salida
          </Button>
        </div>
      ),
    },
  ];
}
