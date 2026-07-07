import { formatMoney } from "../lib/week";
import { AvatarChip } from "./AvatarChip";
import type { TaskLog } from "../lib/types";

interface Props {
  nombre: string;
  color: string;
  weekLabel: string;
  logs: TaskLog[];
  total: number;
  footnote?: string;
}

export function ReceiptCard({ nombre, color, weekLabel, logs, total, footnote }: Props) {
  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="receipt-edge-top rounded-t-md bg-white pb-1" />
      <div className="bg-white px-6 py-5 shadow-card">
        <div className="flex items-center gap-3 border-b border-dashed border-ink/20 pb-4">
          <AvatarChip nombre={nombre} color={color} />
          <div>
            <p className="font-display text-lg font-semibold text-ink">{nombre}</p>
            <p className="text-xs uppercase tracking-wide text-ink-soft">{weekLabel}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2 font-mono text-sm">
          {logs.length === 0 && (
            <p className="py-4 text-center text-ink-soft">Aún sin tareas registradas esta semana.</p>
          )}
          {logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between gap-2">
              <span className={`truncate ${log.estado === "rechazada" ? "text-ink-soft line-through" : "text-ink"}`}>
                {log.task_catalog?.nombre}
                {log.area ? ` · ${log.area}` : ""}
              </span>
              <span
                className={`shrink-0 font-semibold ${
                  log.estado === "rechazada" ? "text-ink-soft line-through" : "text-ink"
                }`}
              >
                {formatMoney(log.precio_aplicado)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-dashed border-ink/20 pt-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold text-ink">Total</span>
            <span className="font-mono text-2xl font-bold text-gold-dark">{formatMoney(total)}</span>
          </div>
          {footnote && <p className="mt-1 text-xs text-ink-soft">{footnote}</p>}
        </div>
      </div>
      <div className="receipt-edge rounded-b-md bg-white pt-1" />
    </div>
  );
}
