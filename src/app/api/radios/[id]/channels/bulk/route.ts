import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { memoryChannels, frequencies } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const radioId = parseInt(id, 10);
    const body = await request.json();

    const action = body.action; // "auto_fill_favorites", "import_csv", "clear_all"

    if (action === "clear_all") {
      await db.delete(memoryChannels).where(eq(memoryChannels.radioProfileId, radioId));
      return NextResponse.json({ message: "Todas las memorias han sido vaciadas." });
    }

    if (action === "auto_fill_favorites") {
      const startChannel = parseInt(body.startChannel || 1, 10);
      const favFreqs = await db.select().from(frequencies).where(eq(frequencies.favorite, true)).orderBy(asc(frequencies.id));

      if (favFreqs.length === 0) {
        return NextResponse.json({ error: "No tienes frecuencias marcadas como Favoritas en tu directorio." }, { status: 400 });
      }

      let count = 0;
      for (let i = 0; i < favFreqs.length; i++) {
        const freq = favFreqs[i];
        const chNum = startChannel + i;

        // Check if exists
        const existing = await db
          .select()
          .from(memoryChannels)
          .where(and(eq(memoryChannels.radioProfileId, radioId), eq(memoryChannels.channelNumber, chNum)));

        const values = {
          radioProfileId: radioId,
          channelNumber: chNum,
          frequencyId: freq.id,
          customName: freq.name.slice(0, 10).toUpperCase(),
          customFreqRx: freq.frequencyRx,
          customFreqTx: freq.frequencyTx,
          customMode: freq.mode,
          customToneRx: freq.toneRx,
          customToneTx: freq.toneTx,
          power: freq.power.includes("Baja") || freq.power.includes("QRP") ? "Low" : "High",
          bandwidth: freq.mode === "NFM" ? "Narrow (12.5kHz)" : "Wide (25kHz)",
          scanAdd: true,
          notes: freq.notes || "",
        };

        if (existing.length > 0) {
          await db.update(memoryChannels).set(values).where(eq(memoryChannels.id, existing[0].id));
        } else {
          await db.insert(memoryChannels).values(values);
        }
        count++;
      }

      return NextResponse.json({ message: `¡Se auto-asignaron ${count} frecuencias favoritas a partir del canal ${startChannel}!` });
    }

    if (action === "import_batch") {
      const items = body.items || [];
      let count = 0;
      for (const item of items) {
        const chNum = parseInt(item.channelNumber, 10);
        if (!chNum) continue;

        const existing = await db
          .select()
          .from(memoryChannels)
          .where(and(eq(memoryChannels.radioProfileId, radioId), eq(memoryChannels.channelNumber, chNum)));

        const values = {
          radioProfileId: radioId,
          channelNumber: chNum,
          customName: item.customName || `CH ${chNum}`,
          customFreqRx: item.customFreqRx || "",
          customFreqTx: item.customFreqTx || item.customFreqRx || "",
          customMode: item.customMode || "FM",
          customToneRx: item.customToneRx || "OFF",
          customToneTx: item.customToneTx || "OFF",
          power: item.power || "High",
          bandwidth: item.bandwidth || "Wide (25kHz)",
          scanAdd: item.scanAdd !== undefined ? Boolean(item.scanAdd) : true,
          notes: item.notes || "Importado CSV",
        };

        if (existing.length > 0) {
          await db.update(memoryChannels).set(values).where(eq(memoryChannels.id, existing[0].id));
        } else {
          await db.insert(memoryChannels).values(values);
        }
        count++;
      }
      return NextResponse.json({ message: `¡Se importaron ${count} canales exitosamente!` });
    }

    return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
  } catch (error: any) {
    console.error("Error in bulk route:", error);
    return NextResponse.json({ error: "Error en operación masiva", details: error.message }, { status: 500 });
  }
}

// Helper needed for AND query in bulk
import { and } from "drizzle-orm";
