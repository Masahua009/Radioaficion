import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { frequencies, radioProfiles, memoryChannels, qsos } from "@/db/schema";
import { eq } from "drizzle-orm";

// Exportar copia de seguridad externa de todas las frecuencias y memorias
export async function GET() {
  try {
    const allFreqs = await db.select().from(frequencies);
    const allRadios = await db.select().from(radioProfiles);
    const allChannels = await db.select().from(memoryChannels);
    const allQsos = await db.select().from(qsos);

    const backupData = {
      version: "2.0",
      exportDate: new Date().toISOString(),
      appName: "CQ-Log & Radio Manager",
      stats: {
        totalFrequencies: allFreqs.length,
        totalRadios: allRadios.length,
        totalMemoryChannels: allChannels.length,
        totalQsos: allQsos.length,
      },
      frequencies: allFreqs,
      radioProfiles: allRadios,
      memoryChannels: allChannels,
      qsos: allQsos,
    };

    return NextResponse.json(backupData);
  } catch (error: any) {
    console.error("Error generating backup:", error);
    return NextResponse.json({ error: "Error al generar copia de seguridad", details: error.message }, { status: 500 });
  }
}

// Importar / Restaurar copia de seguridad desde un archivo externo JSON
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, backupData } = body; // action: "merge" o "overwrite"

    if (!backupData) {
      return NextResponse.json({ error: "No se proporcionaron datos de copia de seguridad para restaurar." }, { status: 400 });
    }

    const importedFreqs = backupData.frequencies || [];
    const importedRadios = backupData.radioProfiles || [];
    const importedChannels = backupData.memoryChannels || [];
    const importedQsos = backupData.qsos || [];

    if (action === "overwrite") {
      // Limpiar bases de datos en orden para no violar llaves foráneas
      await db.delete(memoryChannels);
      await db.delete(radioProfiles);
      await db.delete(frequencies);
      await db.delete(qsos);
    }

    let freqsCount = 0;
    // Map de IDs viejos a nuevos para restaurar las memorias de radio de forma coherente
    const freqIdMap = new Map<number, number>();
    const radioIdMap = new Map<number, number>();

    // 1. Restaurar Frecuencias
    for (const f of importedFreqs) {
      if (!f.name || !f.frequencyRx) continue;
      
      // Si estamos en merge, verificar si ya existe con el mismo frequencyRx y name
      if (action === "merge") {
        const existing = await db.select().from(frequencies).where(eq(frequencies.frequencyRx, f.frequencyRx));
        if (existing.length > 0) {
          freqIdMap.set(f.id, existing[0].id);
          continue;
        }
      }

      const inserted = await db
        .insert(frequencies)
        .values({
          name: f.name,
          frequencyRx: f.frequencyRx,
          frequencyTx: f.frequencyTx || f.frequencyRx,
          mode: f.mode || "FM",
          toneRx: f.toneRx || "OFF",
          toneTx: f.toneTx || "OFF",
          power: f.power || "Media (5W-25W)",
          band: f.band || "2m (VHF)",
          category: f.category || "Simplex",
          service: f.service || "",
          favorite: Boolean(f.favorite),
          signalReport: f.signalReport || "59",
          notes: f.notes || "",
        })
        .returning();

      if (f.id && inserted[0]) {
        freqIdMap.set(f.id, inserted[0].id);
      }
      freqsCount++;
    }

    // 2. Restaurar Perfiles de Radios
    let radiosCount = 0;
    for (const r of importedRadios) {
      if (!r.name) continue;

      if (action === "merge") {
        const existing = await db.select().from(radioProfiles).where(eq(radioProfiles.name, r.name));
        if (existing.length > 0) {
          radioIdMap.set(r.id, existing[0].id);
          continue;
        }
      }

      const inserted = await db
        .insert(radioProfiles)
        .values({
          name: r.name,
          model: r.model || "Radtel RT-560",
          totalMemories: r.totalMemories || 250,
          description: r.description || "",
          color: r.color || "#3B82F6",
        })
        .returning();

      if (r.id && inserted[0]) {
        radioIdMap.set(r.id, inserted[0].id);
      }
      radiosCount++;
    }

    // 3. Restaurar Canales de Memoria
    let channelsCount = 0;
    for (const ch of importedChannels) {
      const newRadioId = radioIdMap.get(ch.radioProfileId) || (importedRadios.length === 0 ? ch.radioProfileId : null);
      if (!newRadioId) continue;

      const newFreqId = ch.frequencyId ? freqIdMap.get(ch.frequencyId) || null : null;

      await db.insert(memoryChannels).values({
        radioProfileId: newRadioId,
        channelNumber: ch.channelNumber,
        frequencyId: newFreqId,
        customName: ch.customName || `CH-${ch.channelNumber}`,
        customFreqRx: ch.customFreqRx || "",
        customFreqTx: ch.customFreqTx || "",
        customMode: ch.customMode || "FM",
        customToneRx: ch.customToneRx || "OFF",
        customToneTx: ch.customToneTx || "OFF",
        power: ch.power || "High",
        bandwidth: ch.bandwidth || "Wide (25kHz)",
        scanAdd: ch.scanAdd !== undefined ? Boolean(ch.scanAdd) : true,
        notes: ch.notes || "",
      });
      channelsCount++;
    }

    // 4. Restaurar QSOs
    let qsosCount = 0;
    for (const q of importedQsos) {
      if (!q.callsign || !q.frequency) continue;
      await db.insert(qsos).values({
        callsign: q.callsign,
        frequency: q.frequency,
        mode: q.mode || "FM",
        date: q.date ? new Date(q.date) : new Date(),
        rstSent: q.rstSent || "59",
        rstRcvd: q.rstRcvd || "59",
        qth: q.qth || "",
        notes: q.notes || "",
      });
      qsosCount++;
    }

    return NextResponse.json({
      message: `¡Copia externa restaurada exitosamente! Se importaron ${freqsCount} frecuencias, ${radiosCount} radios, ${channelsCount} memorias y ${qsosCount} contactos.`,
      stats: { freqsCount, radiosCount, channelsCount, qsosCount },
    });
  } catch (error: any) {
    console.error("Error importing backup:", error);
    return NextResponse.json({ error: "Error al restaurar copia de seguridad", details: error.message }, { status: 500 });
  }
}
