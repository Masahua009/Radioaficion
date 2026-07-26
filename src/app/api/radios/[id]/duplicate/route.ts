import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { radioProfiles, memoryChannels } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const sourceRadioId = parseInt(id, 10);
    const body = await request.json().catch(() => ({}));

    // Find source radio
    const sourceRadioRes = await db.select().from(radioProfiles).where(eq(radioProfiles.id, sourceRadioId));
    if (sourceRadioRes.length === 0) {
      return NextResponse.json({ error: "Perfil de radio de origen no encontrado" }, { status: 404 });
    }
    const sourceRadio = sourceRadioRes[0];

    const newName = body.newName || `${sourceRadio.name} (Copia)`;

    // Create duplicated radio profile
    const newRadioRes = await db
      .insert(radioProfiles)
      .values({
        name: newName,
        model: sourceRadio.model,
        totalMemories: sourceRadio.totalMemories,
        description: `Copia clonada de "${sourceRadio.name}". ${sourceRadio.description || ""}`,
        color: body.color || sourceRadio.color || "#10B981",
      })
      .returning();

    const newRadio = newRadioRes[0];

    // Get all channels from source radio
    const sourceChannels = await db
      .select()
      .from(memoryChannels)
      .where(eq(memoryChannels.radioProfileId, sourceRadioId));

    if (sourceChannels.length > 0) {
      const channelsToInsert = sourceChannels.map((ch) => ({
        radioProfileId: newRadio.id,
        channelNumber: ch.channelNumber,
        frequencyId: ch.frequencyId,
        customName: ch.customName,
        customFreqRx: ch.customFreqRx,
        customFreqTx: ch.customFreqTx,
        customMode: ch.customMode,
        customToneRx: ch.customToneRx,
        customToneTx: ch.customToneTx,
        power: ch.power,
        bandwidth: ch.bandwidth,
        scanAdd: ch.scanAdd,
        notes: ch.notes,
      }));

      await db.insert(memoryChannels).values(channelsToInsert);
    }

    return NextResponse.json(
      {
        message: `¡Copia "${newName}" creada exitosamente con ${sourceChannels.length} memorias clonadas!`,
        newRadio,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error duplicating radio:", error);
    return NextResponse.json({ error: "Error al duplicar perfil de radio", details: error.message }, { status: 500 });
  }
}
