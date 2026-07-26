import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { radioProfiles, memoryChannels, frequencies } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const radioId = parseInt(id, 10);

    const radioResult = await db.select().from(radioProfiles).where(eq(radioProfiles.id, radioId));
    if (radioResult.length === 0) {
      return NextResponse.json({ error: "Perfil de radio no encontrado" }, { status: 404 });
    }

    const radio = radioResult[0];

    // Get all channels assigned to this radio, joining with frequencies if frequencyId is present
    const channels = await db
      .select({
        channel: memoryChannels,
        linkedFrequency: frequencies,
      })
      .from(memoryChannels)
      .leftJoin(frequencies, eq(memoryChannels.frequencyId, frequencies.id))
      .where(eq(memoryChannels.radioProfileId, radioId))
      .orderBy(asc(memoryChannels.channelNumber));

    // Map channels so front-end has clean format
    const formattedChannels = channels.map(({ channel, linkedFrequency }) => {
      return {
        ...channel,
        // Si hay una frecuencia del directorio vinculada y los campos custom están vacíos, usar los de la frecuencia
        effectiveName: channel.customName || linkedFrequency?.name || `Canal ${channel.channelNumber}`,
        effectiveFreqRx: channel.customFreqRx || linkedFrequency?.frequencyRx || "",
        effectiveFreqTx: channel.customFreqTx || linkedFrequency?.frequencyTx || linkedFrequency?.frequencyRx || "",
        effectiveMode: channel.customMode || linkedFrequency?.mode || "FM",
        effectiveToneRx: channel.customToneRx || linkedFrequency?.toneRx || "OFF",
        effectiveToneTx: channel.customToneTx || linkedFrequency?.toneTx || "OFF",
        linkedFrequencyName: linkedFrequency?.name || null,
        linkedFrequencyCategory: linkedFrequency?.category || null,
      };
    });

    return NextResponse.json({
      ...radio,
      channels: formattedChannels,
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al obtener perfil de radio", details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const radioId = parseInt(id, 10);
    const body = await request.json();

    const updated = await db
      .update(radioProfiles)
      .set({
        name: body.name,
        model: body.model,
        totalMemories: body.totalMemories !== undefined ? parseInt(body.totalMemories, 10) : undefined,
        description: body.description,
        color: body.color,
        updatedAt: new Date(),
      })
      .where(eq(radioProfiles.id, radioId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Perfil no encontrado" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al actualizar perfil de radio", details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const radioId = parseInt(id, 10);
    const deleted = await db.delete(radioProfiles).where(eq(radioProfiles.id, radioId)).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Perfil de radio no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ message: "Radio eliminado", deletedId: radioId });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al eliminar radio", details: error.message }, { status: 500 });
  }
}
