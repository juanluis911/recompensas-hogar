import { useState } from "react";
import { Modal } from "./Modal";
import type { TaskCatalogItem } from "../lib/types";
import { formatMoney } from "../lib/week";
import { supabase } from "../lib/supabaseClient";

interface Props {
  task: TaskCatalogItem | null;
  memberId: string;
  onClose: () => void;
  onSaved: () => void;
}

export function TaskLogModal({ task, memberId, onClose, onSaved }: Props) {
  const [area, setArea] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!task) return null;

  const needsArea = task.requiere_area;
  const canConfirm = !needsArea || !!area;

  async function handleConfirm() {
    setSaving(true);
    setError(null);
    const { error: insertError } = await supabase.from("task_logs").insert({
      family_member_id: memberId,
      task_catalog_id: task!.id,
      area: needsArea ? area : null,
      precio_aplicado: task!.precio,
      estado: "pendiente"
    });
    setSaving(false);

    if (insertError) {
      setError("No se pudo guardar. Revisa tu conexión e intenta otra vez.");
      return;
    }
    setArea(null);
    onSaved();
  }

  return (
    <Modal open={!!task} onClose={onClose} title={`Registrar: ${task.nombre}`}>
      <h2 className="font-display text-xl font-semibold text-ink">{task.nombre}</h2>
      <p className="mt-1 font-mono text-2xl font-bold text-gold-dark">
        {formatMoney(task.precio)}
      </p>

      {needsArea && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-ink-soft">¿En dónde la hiciste?</p>
          <div className="flex flex-wrap gap-2">
            {task.opciones_area.map((op) => (
              <button
                key={op}
                onClick={() => setArea(op)}
                className={`focus-ring rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                  area === op
                    ? "border-teal bg-teal text-white"
                    : "border-ink/15 bg-white text-ink hover:border-teal/50"
                }`}
              >
                {op}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-clay">{error}</p>}

      <div className="mt-6 flex gap-3">
        <button
          onClick={onClose}
          className="focus-ring flex-1 rounded-xl border border-ink/15 py-3 font-medium text-ink-soft"
        >
          Cancelar
        </button>
        <button
          onClick={handleConfirm}
          disabled={!canConfirm || saving}
          className="focus-ring flex-1 rounded-xl bg-teal py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? "Guardando..." : "Confirmar"}
        </button>
      </div>
    </Modal>
  );
}
