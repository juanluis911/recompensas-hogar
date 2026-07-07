import { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { TaskCard } from "../components/TaskCard";
import { TaskLogModal } from "../components/TaskLogModal";
import { ReceiptCard } from "../components/ReceiptCard";
import { StatusBadge } from "../components/StatusBadge";
import { AvatarChip } from "../components/AvatarChip";
import { getWeekRange, toISODate, formatDateShort } from "../lib/week";
import type { TaskCatalogItem, TaskLog } from "../lib/types";

type Tab = "tareas" | "semana";

export default function MemberHome() {
  const { member, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("tareas");
  const [catalog, setCatalog] = useState<TaskCatalogItem[]>([]);
  const [weekLogs, setWeekLogs] = useState<TaskLog[]>([]);
  const [selectedTask, setSelectedTask] = useState<TaskCatalogItem | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadCatalog() {
    const { data } = await supabase
      .from("task_catalog")
      .select("*")
      .eq("activo", true)
      .order("nombre");
    setCatalog((data as TaskCatalogItem[]) ?? []);
  }

  async function loadWeek() {
    if (!member) return;
    const { start, end } = getWeekRange();
    const { data } = await supabase
      .from("task_logs")
      .select("*, task_catalog(*)")
      .eq("family_member_id", member.id)
      .gte("fecha_realizada", toISODate(start))
      .lte("fecha_realizada", toISODate(end))
      .order("creado_en", { ascending: false });
    setWeekLogs((data as TaskLog[]) ?? []);
  }

  useEffect(() => {
    setLoading(true);
    Promise.all([loadCatalog(), loadWeek()]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member?.id]);

  if (!member) return null;

  const total = weekLogs
    .filter((l) => l.estado !== "rechazada")
    .reduce((sum, l) => sum + Number(l.precio_aplicado), 0);

  const { start, end } = getWeekRange();
  const weekLabel = `Semana del ${formatDateShort(toISODate(start))} al ${formatDateShort(toISODate(end))}`;

  return (
    <div className="mx-auto min-h-screen max-w-lg px-4 pb-24 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AvatarChip nombre={member.nombre} color={member.avatar_color} />
          <div>
            <p className="font-display text-lg font-semibold leading-tight text-ink">{member.nombre}</p>
            <p className="text-xs text-ink-soft">{weekLabel}</p>
          </div>
        </div>
        <button onClick={logout} className="focus-ring text-sm font-medium text-ink-soft">
          Salir
        </button>
      </header>

      <div className="mb-5 flex gap-2 rounded-full bg-white/70 p-1 shadow-card">
        <button
          onClick={() => setTab("tareas")}
          className={`focus-ring flex-1 rounded-full py-2 text-sm font-semibold transition ${
            tab === "tareas" ? "bg-ink text-paper" : "text-ink-soft"
          }`}
        >
          Tareas
        </button>
        <button
          onClick={() => setTab("semana")}
          className={`focus-ring flex-1 rounded-full py-2 text-sm font-semibold transition ${
            tab === "semana" ? "bg-ink text-paper" : "text-ink-soft"
          }`}
        >
          Mi semana
        </button>
      </div>

      {loading && <p className="text-center text-ink-soft">Cargando...</p>}

      {!loading && tab === "tareas" && (
        <div className="grid grid-cols-2 gap-3">
          {catalog.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => setSelectedTask(task)} />
          ))}
        </div>
      )}

      {!loading && tab === "semana" && (
        <div className="space-y-4">
          <ReceiptCard
            nombre={member.nombre}
            color={member.avatar_color}
            weekLabel={weekLabel}
            logs={weekLogs}
            total={total}
            footnote="El total no incluye tareas rechazadas."
          />
          <div className="space-y-2">
            {weekLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl border border-ink/10 bg-white/70 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink">
                    {log.task_catalog?.nombre}
                    {log.area ? ` · ${log.area}` : ""}
                  </p>
                  <p className="text-xs text-ink-soft">{formatDateShort(log.fecha_realizada)}</p>
                </div>
                <StatusBadge estado={log.estado} />
              </div>
            ))}
          </div>
        </div>
      )}

      <TaskLogModal
        task={selectedTask}
        memberId={member.id}
        onClose={() => setSelectedTask(null)}
        onSaved={() => {
          setSelectedTask(null);
          void loadWeek();
        }}
      />
    </div>
  );
}
