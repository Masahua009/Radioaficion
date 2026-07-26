import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { qsos } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const allQsos = await db.select().from(qsos).orderBy(desc(qsos.date));
    return NextResponse.json(allQsos);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al obtener bitácora", details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.callsign || !body.frequency) {
      return NextResponse.json({ error: "El indicativo y la frecuencia son obligatorios." }, { status: 400 });
    }

    const newQso = await db
      .insert(qsos)
      .values({
        callsign: body.callsign.toUpperCase(),
        frequency: body.frequency,
        mode: body.mode || "FM",
        date: body.date ? new Date(body.date) : new Date(),
        rstSent: body.rstSent || "59",
        rstRcvd: body.rstRcvd || "59",
        qth: body.qth || "",
        notes: body.notes || "",
      })
      .returning();

    return NextResponse.json(newQso[0], { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al guardar el contacto", details: error.message }, { status: 500 });
  }
}
