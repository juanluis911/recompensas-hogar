// La semana corre de domingo a sábado.
export function getWeekRange(date: Date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = domingo ... 6 = sábado
  const start = new Date(d);
  start.setDate(d.getDate() - day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(n);
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "2-digit", month: "short" }).format(d);
}
