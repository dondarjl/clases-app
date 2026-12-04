"use client";
import { useEffect, useMemo, useState } from "react";

type Slot = { start: string; end: string };
const dayFmt = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });
const timeFmt = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" });

export default function Reservar() {
  const [code, setCode] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [picked, setPicked] = useState<Slot | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ start: string } | null>(null);

  const load = (c: string) =>
    fetch(`/api/slots?c=${encodeURIComponent(c)}`).then(async (r) => {
      const j = await r.json();
      if (!r.ok) setError(j.error); else setSlots(j.slots);
    });

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c") ?? "";
    setCode(c);
    load(c);
  }, []);

  const days = useMemo(() => {
    const g = new Map<string, Slot[]>();
    (slots ?? []).forEach((s) => {
      const k = dayFmt.format(new Date(s.start));
      g.set(k, [...(g.get(k) ?? []), s]);
    });
    return [...g.entries()];
  }, [slots]);

  async function confirm() {
    if (!picked) return;
    setBusy(true); setError("");
    const r = await fetch("/api/book", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: picked.start, name, email, code }),
    });
    const j = await r.json();
    setBusy(false);
    if (r.ok) setDone({ start: picked.start });
    else { setError(j.error); setPicked(null); load(code); }
  }

  if (done) return (
    <main>
      <h1>Clase reservada</h1>
      <p>{dayFmt.format(new Date(done.start))}, {timeFmt.format(new Date(done.start))}. Revisa tu correo: te hemos enviado la invitación con el enlace de Google Meet.</p>
    </main>
  );

  return (
    <main>
      <h1>Reserva tu clase</h1>
      <p className="sub">Horas en tu zona horaria. Elige un hueco libre de los próximos 7 días.</p>
      {error && <p role="alert" className="err">{error}</p>}
      {slots === null && !error && <p>Cargando huecos…</p>}
      {slots?.length === 0 && <p>No quedan huecos esta semana. Vuelve a probar más adelante.</p>}
      {days.map(([day, list]) => (
        <section key={day}>
          <h2>{day}</h2>
          <div className="slots">
            {list.map((s) => (
              <button key={s.start} aria-pressed={picked?.start === s.start}
                className={picked?.start === s.start ? "slot on" : "slot"} onClick={() => setPicked(s)}>
                {timeFmt.format(new Date(s.start))}
              </button>
            ))}
          </div>
        </section>
      ))}
      {picked && (
        <div className="confirm">
          <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <label>Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          <button className="primary" disabled={busy || !name || !email} onClick={confirm}>
            {busy ? "Reservando…" : `Confirmar clase del ${dayFmt.format(new Date(picked.start))}, ${timeFmt.format(new Date(picked.start))}`}
          </button>
        </div>
      )}
    </main>
  );
}
