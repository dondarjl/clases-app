import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { calendar, getFreeSlots } from "@/lib/google";
import { TZ } from "@/config/availability";

export async function POST(req: Request) {
  const { start, name, email, code } = await req.json();
  if (code !== process.env.ACCESS_CODE) return NextResponse.json({ error: "Enlace no válido" }, { status: 403 });
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email ?? "")) {
    return NextResponse.json({ error: "Revisa tu nombre y correo" }, { status: 400 });
  }
  try {
    // Se vuelve a comprobar justo antes de crear el evento (evita dobles reservas).
    const slot = (await getFreeSlots()).find((s) => s.start === start);
    if (!slot) return NextResponse.json({ error: "Ese hueco ya no está disponible. Elige otro." }, { status: 409 });

    const res = await calendar().events.insert({
      calendarId: "primary",
      conferenceDataVersion: 1,
      sendUpdates: "all", // Google envía la invitación (con el Meet) al alumno
      requestBody: {
        summary: `Clase particular — ${name.trim()}`,
        start: { dateTime: slot.start, timeZone: TZ },
        end: { dateTime: slot.end, timeZone: TZ },
        attendees: [{ email, displayName: name.trim() }],
        conferenceData: {
          createRequest: { requestId: randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } },
        },
      },
    });
    return NextResponse.json({ ok: true, meetLink: res.data.hangoutLink, start: slot.start });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo crear la reserva" }, { status: 500 });
  }
}
