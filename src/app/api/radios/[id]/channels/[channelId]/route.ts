import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { memoryChannels } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string; channelId: string }> }) {
  try {
    const { channelId } = await params;
    const chId = parseInt(channelId, 10);
    const body = await request.json();

    const updated = await db
      .update(memoryChannels)
      .set({
        channelNumber: body.channelNumber !== undefined ? parseInt(body.channelNumber, 10) : undefined,
        frequencyId: body.frequencyId !== undefined ? (body.frequencyId ? parseInt(body.frequencyId, 10) : null) : undefined,
        customName: body.customName,
        customFreqRx: body.customFreqRx,
        customFreqTx: (body.customFreqTx && typeof body.customFreqTx === "string" && body.customFreqTx.trim() !== "") ? body.customFreqTx : (body.customFreqRx !== undefined ? body.customFreqRx : undefined),
        customMode: body.customMode,
        customToneRx: body.customToneRx,
        customToneTx: body.customToneTx,
        power: body.power,
        bandwidth: body.bandwidth,
        scanAdd: body.scanAdd !== undefined ? Boolean(body.scanAdd) : undefined,
        notes: body.notes,
      })
      .where(eq(memoryChannels.id, chId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Canal de memoria no encontrado" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al actualizar memoria", details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string; channelId: string }> }) {
  try {
    const { channelId } = await params;
    const chId = parseInt(channelId, 10);
    const deleted = await db.delete(memoryChannels).where(eq(memoryChannels.id, chId)).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Canal no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ message: "Memoria vaciada / canal eliminado", deletedId: chId });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al eliminar memoria", details: error.message }, { status: 500 });
  }
}
