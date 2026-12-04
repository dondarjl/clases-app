import { NextResponse } from "next/server";
import { getFreeSlots } from "@/lib/google";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("c");
  if (code !== process.env.ACCESS_CODE) return NextResponse.json({ error: "Enlace no válido" }, { status: 403 });
  try {
    return NextResponse.json({ slots: await getFreeSlots() });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo leer el calendario" }, { status: 500 });
  }
}