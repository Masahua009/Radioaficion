import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { memoryChannels, frequencies } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const radioId = parseInt(id, 10);
    const body = await request.json();

    const channelNum = parseInt(body.channelNumber, 10);
    if (!channelNum || channelNum < 1) {
      return NextResponse.json({ error: "Número de canal inválido (debe ser 1 o mayor)." }, { status: 400 });
    }

    // Si nos pasan un frequencyId, podemos autocompletar los campos custom si están vacíos
    let freqData = null;
    if (body.frequencyId) {
      const freqRes = await db.select().from(frequencies).where(eq(frequencies.id, parseInt(body.frequencyId, 10)));
      if (freqRes.length > 0) {
        freqData = freqRes[0];
      }
    }

    const customName = body.customName !== undefined ? body.customName : (freqData ? freqData.name.slice(0, 10) : `CH ${channelNum}`);
    const customFreqRx = body.customFreqRx !== undefined ? body.customFreqRx : (freqData ? freqData.frequencyRx : "");
    const customFreqTx = (body.customFreqTx && typeof body.customFreqTx === "string" && body.customFreqTx.trim() !== "") ? body.customFreqTx : (customFreqRx || (freqData ? freqData.frequencyTx : ""));
    const customMode = body.customMode !== undefined ? body.customMode : (freqData ? freqData.mode : "FM");
    const customToneRx = body.customToneRx !== undefined ? body.customToneRx : (freqData ? freqData.toneRx : "OFF");
    const customToneTx = body.customToneTx !== undefined ? body.customToneTx : (freqData ? freqData.toneTx : "OFF");

    // Revisar si ese canal ya existe para el radio
    const existing = await db
      .select()
      .from(memoryChannels)
      .where(and(eq(memoryChannels.radioProfileId, radioId), eq(memoryChannels.channelNumber, channelNum)));

    if (existing.length > 0) {
      // Actualizar el canal existente
      const updated = await db
        .update(memoryChannels)
        .set({
          frequencyId: body.frequencyId ? parseInt(body.frequencyId, 10) : null,
          customName,
          customFreqRx,
          customFreqTx,
          customMode,
          customToneRx,
          customToneTx,
          power: body.power || "High",
          bandwidth: body.bandwidth || "Wide (25kHz)",
          scanAdd: body.scanAdd !== undefined ? Boolean(body.scanAdd) : true,
          notes: body.notes || "",
        })
        .where(eq(memoryChannels.id, existing[0].id))
        .returning();

      return NextResponse.json(updated[0], { status: 200 });
    } else {
      // Crear nueva memoria en ese canal
      const inserted = await db
        .insert(memoryChannels)
        .values({
          radioProfileId: radioId,
          channelNumber: channelNum,
          frequencyId: body.frequencyId ? parseInt(body.frequencyId, 10) : null,
          customName,
          customFreqRx,
          customFreqTx,
          customMode,
          customToneRx,
          customToneTx,
          power: body.power || "High",
          bandwidth: body.bandwidth || "Wide (25kHz)",
          scanAdd: body.scanAdd !== undefined ? Boolean(body.scanAdd) : true,
          notes: body.notes || "",
        })
        .returning();

      return NextResponse.json(inserted[0], { status: 201 });
    }
  } catch (error: any) {
    console.error("Error saving memory channel:", error);
    return NextResponse.json({ error: "Error al guardar memoria en el canal", details: error.message }, { status: 500 });
  }
}
