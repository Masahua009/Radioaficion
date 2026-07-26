import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { radioProfiles, memoryChannels } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export async function GET() {
  try {
    const allRadios = await db.select().from(radioProfiles).orderBy(desc(radioProfiles.updatedAt));

    // For each radio, get how many channels are currently configured / assigned
    const radiosWithStats = await Promise.all(
      allRadios.map(async (radio) => {
        const channels = await db.select().from(memoryChannels).where(eq(memoryChannels.radioProfileId, radio.id));
        return {
          ...radio,
          assignedChannelsCount: channels.length,
        };
      })
    );

    return NextResponse.json(radiosWithStats);
  } catch (error: any) {
    console.error("Error fetching radios:", error);
    return NextResponse.json({ error: "Error al obtener perfiles de radio", details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json({ error: "El nombre del perfil de radio es obligatorio." }, { status: 400 });
    }

    const newRadio = await db
      .insert(radioProfiles)
      .values({
        name: body.name,
        model: body.model || "Radtel RT-560 / Tribanda",
        totalMemories: parseInt(body.totalMemories || 250, 10),
        description: body.description || "",
        color: body.color || "#3B82F6",
      })
      .returning();

    return NextResponse.json(newRadio[0], { status: 201 });
  } catch (error: any) {
    console.error("Error creating radio profile:", error);
    return NextResponse.json({ error: "Error al crear perfil de radio", details: error.message }, { status: 500 });
  }
}
