import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { frequencies } from "@/db/schema";
import { desc, ilike, or, eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const mode = searchParams.get("mode") || "";
    const band = searchParams.get("band") || "";
    const category = searchParams.get("category") || "";
    const favoriteOnly = searchParams.get("favorite") === "true";

    let allFreqs = await db.select().from(frequencies).orderBy(desc(frequencies.createdAt));

    // Filter in memory or DB
    if (search) {
      const q = search.toLowerCase();
      allFreqs = allFreqs.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.frequencyRx.toLowerCase().includes(q) ||
          f.frequencyTx.toLowerCase().includes(q) ||
          (f.service && f.service.toLowerCase().includes(q)) ||
          (f.notes && f.notes.toLowerCase().includes(q))
      );
    }
    if (mode) {
      allFreqs = allFreqs.filter((f) => f.mode.toUpperCase() === mode.toUpperCase());
    }
    if (band) {
      allFreqs = allFreqs.filter((f) => f.band === band);
    }
    if (category) {
      allFreqs = allFreqs.filter((f) => f.category === category);
    }
    if (favoriteOnly) {
      allFreqs = allFreqs.filter((f) => f.favorite);
    }

    return NextResponse.json(allFreqs);
  } catch (error: any) {
    console.error("Error fetching frequencies:", error);
    return NextResponse.json({ error: "Error al obtener frecuencias", details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.frequencyRx) {
      return NextResponse.json({ error: "El nombre y la frecuencia de recepción son obligatorios." }, { status: 400 });
    }

    const newFreq = await db
      .insert(frequencies)
      .values({
        name: body.name,
        frequencyRx: body.frequencyRx,
        frequencyTx: (body.frequencyTx && typeof body.frequencyTx === "string" && body.frequencyTx.trim() !== "") ? body.frequencyTx : body.frequencyRx, // Por defecto asume RX (Simplex)
        mode: body.mode || "FM",
        toneRx: body.toneRx || "OFF",
        toneTx: body.toneTx || "OFF",
        power: body.power || "Media (5W-25W)",
        band: body.band || "2m (VHF)",
        category: body.category || "Simplex",
        service: body.service || "",
        favorite: Boolean(body.favorite),
        signalReport: body.signalReport || "59 - Fuerte y Clara",
        notes: body.notes || "",
      })
      .returning();

    return NextResponse.json(newFreq[0], { status: 201 });
  } catch (error: any) {
    console.error("Error creating frequency:", error);
    return NextResponse.json({ error: "Error al guardar la frecuencia", details: error.message }, { status: 500 });
  }
}
