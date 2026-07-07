import type { TaskCatalogItem } from "../lib/types";
import { formatMoney } from "../lib/week";

interface Props {
  task: TaskCatalogItem;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="focus-ring group relative flex flex-col items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-gold/50 active:translate-y-0"
    >
      <span className="font-display text-base font-semibold leading-snug text-ink">
        {task.nombre}
      </span>
      {task.requiere_area && (
        <span className="text-xs text-ink-soft">Pide especificar el área</span>
      )}
      <span className="mt-auto font-mono text-lg font-bold text-gold-dark">
        {formatMoney(task.precio)}
      </span>
      <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-gold/0 transition group-hover:bg-gold/60" />
    </button>
  );
}
