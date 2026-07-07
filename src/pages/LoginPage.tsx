import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../lib/AuthContext";
import { AvatarChip } from "../components/AvatarChip";
import type { FamilyMember } from "../lib/types";

export default function LoginPage() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [selected, setSelected] = useState<FamilyMember | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from("family_members_public")
      .select("*")
      .then(({ data, error }) => {
        if (!error && data) setMembers(data as FamilyMember[]);
      });
  }, []);

  function pressDigit(d: string) {
    if (pin.length >= 4) return;
    setPin((p) => p + d);
  }

  function backspace() {
    setPin((p) => p.slice(0, -1));
  }

  useEffect(() => {
    if (selected && pin.length === 4) {
      void submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  async function submit() {
    if (!selected) return;
    setLoading(true);
    setError(null);
    const res = await login(selected.id, pin);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? "PIN incorrecto.");
      setPin("");
      return;
    }
    navigate(selected.rol === "admin" ? "/admin" : "/app", { replace: true });
  }

  if (!selected) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
        <h1 className="font-display text-3xl font-semibold text-ink">¿Quién eres?</h1>
        <p className="mt-1 text-ink-soft">Elige tu nombre para registrar tus tareas.</p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelected(m)}
              className="focus-ring flex flex-col items-center gap-2 rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-card transition hover:-translate-y-0.5"
            >
              <AvatarChip nombre={m.nombre} color={m.avatar_color} size="lg" />
              <span className="font-display font-semibold text-ink">{m.nombre}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <button
        onClick={() => {
          setSelected(null);
          setPin("");
          setError(null);
        }}
        className="focus-ring mb-6 self-start text-sm font-medium text-ink-soft"
      >
        ← Cambiar de persona
      </button>

      <div className="flex flex-col items-center">
        <AvatarChip nombre={selected.nombre} color={selected.avatar_color} size="lg" />
        <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
          Hola, {selected.nombre}
        </h1>
        <p className="text-ink-soft">Escribe tu PIN</p>

        <div className="mt-6 flex gap-3">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 border-ink/30 ${
                pin.length > i ? "bg-ink" : "bg-transparent"
              }`}
            />
          ))}
        </div>

        {error && <p className="mt-3 text-sm text-clay">{error}</p>}
        {loading && <p className="mt-3 text-sm text-ink-soft">Verificando...</p>}

        <div className="mt-8 grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              onClick={() => pressDigit(d)}
              className="focus-ring h-16 w-16 rounded-2xl bg-white font-display text-xl font-semibold text-ink shadow-card active:scale-95"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            onClick={() => pressDigit("0")}
            className="focus-ring h-16 w-16 rounded-2xl bg-white font-display text-xl font-semibold text-ink shadow-card active:scale-95"
          >
            0
          </button>
          <button
            onClick={backspace}
            className="focus-ring h-16 w-16 rounded-2xl text-ink-soft"
            aria-label="Borrar"
          >
            ⌫
          </button>
        </div>
      </div>
    </div>
  );
}
