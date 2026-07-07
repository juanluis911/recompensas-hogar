import { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { AvatarChip } from "../components/AvatarChip";
import { StatusBadge } from "../components/StatusBadge";
import { getWeekRange, toISODate, formatDateShort, formatMoney } from "../lib/week";
import type { TaskCatalogItem, TaskLog, FamilyMember } from "../lib/types";

type Tab = "aprobaciones" | "catalogo" | "resumen";

export default function AdminDashboard() {
  const { member, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("aprobaciones");

  if (!member) return null;

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-24 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AvatarChip nombre={member.nombre} color={member.avatar_color} />
          <div>
            <p className="font-display text-lg font-semibold leading-tight text-ink">{member.nombre}</p>
            <p className="text-xs text-ink-soft">Panel de administración</p>
          </div>
        </div>
        <button onClick={logout} className="focus-ring text-sm font-medium text-ink-soft">
          Salir
        </button>
      </header>

      <div className="mb-6 flex gap-2 overflow-x-auto rounded-full bg-white/70 p-1 shadow-card">
        {(
          [
            ["aprobaciones", "Aprobaciones"],
            ["catalogo", "Catálogo"],
            ["resumen", "Resumen semanal"]
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`focus-ring shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === key ? "bg-ink text-paper" : "text-ink-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "aprobaciones" && <Aprobaciones />}
      {tab === "catalogo" && <Catalogo />}
      {tab === "resumen" && <Resumen />}
    </div>
  );
}

// ---------------------------------------------------------
// Tab: Aprobaciones
// ---------------------------------------------------------
function Aprobaciones() {
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("task_logs")
      .select("*, task_catalog(*), family_members(*)")
      .eq("estado", "pendiente")
      .order("creado_en", { ascending: true });
    setLogs((data as TaskLog[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function resolve(id: string, estado: "aprobada" | "rechazada") {
    await supabase.from("task_logs").update({ estado }).eq("id", id);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  if (loading) return <p className="text-center text-ink-soft">Cargando...</p>;
  if (logs.length === 0)
    return <p className="rounded-xl bg-white/70 p-6 text-center text-ink-soft">No hay tareas pendientes de aprobar. 🎉</p>;

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <div key={log.id} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white/70 p-4">
          <AvatarChip nombre={log.family_members?.nombre ?? "?"} color={log.family_members?.avatar_color ?? "#999"} size="sm" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">
              {log.task_catalog?.nombre}
              {log.area ? ` · ${log.area}` : ""}
            </p>
            <p className="text-xs text-ink-soft">
              {log.family_members?.nombre} · {formatDateShort(log.fecha_realizada)} ·{" "}
              <span className="font-mono">{formatMoney(log.precio_aplicado)}</span>
            </p>
          </div>
          <button
            onClick={() => resolve(log.id, "rechazada")}
            className="focus-ring rounded-full border border-clay/40 px-3 py-1.5 text-xs font-semibold text-clay"
          >
            Rechazar
          </button>
          <button
            onClick={() => resolve(log.id, "aprobada")}
            className="focus-ring rounded-full bg-teal px-3 py-1.5 text-xs font-semibold text-white"
          >
            Aprobar
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------
// Tab: Catálogo
// ---------------------------------------------------------
function Catalogo() {
  const [items, setItems] = useState<TaskCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [areas, setAreas] = useState("");

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("task_catalog").select("*").order("nombre");
    setItems((data as TaskCatalogItem[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleActivo(item: TaskCatalogItem) {
    await supabase.from("task_catalog").update({ activo: !item.activo }).eq("id", item.id);
    void load();
  }

  async function updatePrecio(item: TaskCatalogItem, nuevoPrecio: number) {
    await supabase.from("task_catalog").update({ precio: nuevoPrecio }).eq("id", item.id);
    void load();
  }

  async function eliminar(item: TaskCatalogItem) {
    if (!confirm(`¿Borrar "${item.nombre}" del catálogo?`)) return;
    await supabase.from("task_catalog").delete().eq("id", item.id);
    void load();
  }

  async function crear() {
    if (!nombre.trim() || !precio) return;
    const opciones = areas
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    await supabase.from("task_catalog").insert({
      nombre: nombre.trim(),
      precio: Number(precio),
      requiere_area: opciones.length > 0,
      opciones_area: opciones,
      activo: true
    });
    setNombre("");
    setPrecio("");
    setAreas("");
    setShowForm(false);
    void load();
  }

  if (loading) return <p className="text-center text-ink-soft">Cargando...</p>;

  return (
    <div className="space-y-3">
      <button
        onClick={() => setShowForm((s) => !s)}
        className="focus-ring w-full rounded-xl border border-dashed border-ink/25 py-3 text-sm font-semibold text-ink-soft"
      >
        {showForm ? "Cancelar" : "+ Agregar tarea nueva"}
      </button>

      {showForm && (
        <div className="space-y-3 rounded-xl border border-ink/10 bg-white/70 p-4">
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre de la tarea"
            className="focus-ring w-full rounded-lg border border-ink/15 px-3 py-2 text-sm"
          />
          <input
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            placeholder="Precio (MXN)"
            type="number"
            className="focus-ring w-full rounded-lg border border-ink/15 px-3 py-2 text-sm"
          />
          <input
            value={areas}
            onChange={(e) => setAreas(e.target.value)}
            placeholder="Áreas separadas por coma (opcional, ej: Cocina, Sala)"
            className="focus-ring w-full rounded-lg border border-ink/15 px-3 py-2 text-sm"
          />
          <button
            onClick={crear}
            className="focus-ring w-full rounded-lg bg-teal py-2 text-sm font-semibold text-white"
          >
            Guardar tarea
          </button>
        </div>
      )}

      {items.map((item) => (
        <div
          key={item.id}
          className={`flex items-center gap-3 rounded-xl border border-ink/10 bg-white/70 p-3 ${
            !item.activo ? "opacity-50" : ""
          }`}
        >
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">{item.nombre}</p>
            {item.requiere_area && (
              <p className="text-xs text-ink-soft">{item.opciones_area.join(" · ")}</p>
            )}
          </div>
          <input
            type="number"
            defaultValue={item.precio}
            onBlur={(e) => {
              const v = Number(e.target.value);
              if (v !== item.precio && !Number.isNaN(v)) updatePrecio(item, v);
            }}
            className="focus-ring w-20 rounded-lg border border-ink/15 px-2 py-1 text-right font-mono text-sm"
          />
          <button
            onClick={() => toggleActivo(item)}
            className="focus-ring text-xs font-semibold text-ink-soft underline"
          >
            {item.activo ? "Desactivar" : "Activar"}
          </button>
          <button onClick={() => eliminar(item)} className="focus-ring text-xs font-semibold text-clay">
            Borrar
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------
// Tab: Resumen semanal
// ---------------------------------------------------------
function Resumen() {
  const [rows, setRows] = useState<{ member: FamilyMember; total: number; pendientes: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { start, end } = getWeekRange();
  const weekLabel = `Semana del ${formatDateShort(toISODate(start))} al ${formatDateShort(toISODate(end))}`;

  async function load() {
    setLoading(true);
    const { data: members } = await supabase.from("family_members_public").select("*");
    const { data: logs } = await supabase
      .from("task_logs")
      .select("*")
      .gte("fecha_realizada", toISODate(start))
      .lte("fecha_realizada", toISODate(end));

    const list = ((members as FamilyMember[]) ?? []).map((m) => {
      const mine = ((logs as TaskLog[]) ?? []).filter((l) => l.family_member_id === m.id);
      const total = mine
        .filter((l) => l.estado === "aprobada")
        .reduce((sum, l) => sum + Number(l.precio_aplicado), 0);
      const pendientes = mine.filter((l) => l.estado === "pendiente").length;
      return { member: m, total, pendientes };
    });
    setRows(list);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function cerrarSemana() {
    if (!confirm("¿Cerrar la semana y registrar los pagos? Esto no borra el historial de tareas.")) return;
    for (const row of rows) {
      await supabase.from("weekly_settlements").upsert(
        {
          semana_inicio: toISODate(start),
          semana_fin: toISODate(end),
          family_member_id: row.member.id,
          total_calculado: row.total,
          estado: "pagada",
          pagado_en: new Date().toISOString()
        },
        { onConflict: "semana_inicio,family_member_id" }
      );
    }
    alert("Semana cerrada y pagos registrados.");
  }

  if (loading) return <p className="text-center text-ink-soft">Cargando...</p>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">{weekLabel}</p>
      <div className="space-y-2">
        {rows.map((r) => (
          <div
            key={r.member.id}
            className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white/70 p-4"
          >
            <AvatarChip nombre={r.member.nombre} color={r.member.avatar_color} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">{r.member.nombre}</p>
              {r.pendientes > 0 && (
                <p className="text-xs text-gold-dark">{r.pendientes} tarea(s) por aprobar</p>
              )}
            </div>
            <span className="font-mono text-lg font-bold text-gold-dark">{formatMoney(r.total)}</span>
          </div>
        ))}
      </div>
      <button
        onClick={cerrarSemana}
        className="focus-ring w-full rounded-xl bg-ink py-3 font-semibold text-paper"
      >
        Cerrar semana y marcar como pagada
      </button>
    </div>
  );
}
