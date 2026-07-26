import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { frequencies } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const freqId = parseInt(id, 10);
    const result = await db.select().from(frequencies).where(eq(frequencies.id, freqId));
    if (result.length === 0) {
      return NextResponse.json({ error: "Frecuencia no encontrada" }, { status: 404 });
    }
    return NextResponse.json(result[0]);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al obtener frecuencia", details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const freqId = parseInt(id, 10);
    const body = await request.json();

    const updated = await db
      .update(frequencies)
      .set({
        name: body.name,
        frequencyRx: body.frequencyRx,
        frequencyTx: (body.frequencyTx && typeof body.frequencyTx === "string" && body.frequencyTx.trim() !== "") ? body.frequencyTx : (body.frequencyRx !== undefined ? body.frequencyRx : undefined),
        mode: body.mode,
        toneRx: body.toneRx,
        toneTx: body.toneTx,
        power: body.power,
        band: body.band,
        category: body.category,
        service: body.service,
        favorite: body.favorite !== undefined ? Boolean(body.favorite) : undefined,
        signalReport: body.signalReport,
        notes: body.notes,
      })
      .where(eq(frequencies.id, freqId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Frecuencia no encontrada" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al actualizar la frecuencia", details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const freqId = parseInt(id, 10);
    const deleted = await db.delete(frequencies).where(eq(frequencies.id, freqId)).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Frecuencia no encontrada" }, { status: 404 });
    }
    return NextResponse.json({ message: "Frecuencia eliminada exitosamente", deletedId: freqId });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al eliminar la frecuencia", details: error.message }, { status: 500 });
  }
}
