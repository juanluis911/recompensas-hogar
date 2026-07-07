import type { TaskLogEstado } from "../lib/types";

const styles: Record<TaskLogEstado, string> = {
  pendiente: "bg-gold/15 text-gold-dark border-gold/40",
  aprobada: "bg-teal/15 text-teal-dark border-teal/40",
  rechazada: "bg-clay/10 text-clay border-clay/40"
};

const labels: Record<TaskLogEstado, string> = {
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada"
};

export function StatusBadge({ estado }: { estado: TaskLogEstado }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[estado]}`}
    >
      {labels[estado]}
    </span>
  );
}
