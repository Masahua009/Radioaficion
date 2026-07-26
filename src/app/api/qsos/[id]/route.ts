import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { qsos } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const qsoId = parseInt(id, 10);
    const deleted = await db.delete(qsos).where(eq(qsos.id, qsoId)).returning();
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Contacto no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ message: "Contacto eliminado", deletedId: qsoId });
  } catch (error: any) {
    return NextResponse.json({ error: "Error al eliminar contacto", details: error.message }, { status: 500 });
  }
}
