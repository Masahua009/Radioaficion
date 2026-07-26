import { NextResponse } from "next/server";
import { db } from "@/db";
import { frequencies, radioProfiles, memoryChannels, qsos } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    // 1. Check if frequencies already exist
    const existingFreqs = await db.select().from(frequencies);
    if (existingFreqs.length > 0) {
      // Si ya existen, podemos checar si faltan las frecuencias de la ISS o el campo service para actualizarlas
      const hasIss = existingFreqs.some((f) => f.frequencyRx === "145.80000");
      if (hasIss) {
        return NextResponse.json({ message: "La base de datos ya contiene datos iniciales y frecuencias de la ISS.", status: "already_seeded" });
      }
    }

    // 2. Insert sample frequencies with separated RX/TX tones, modes, and SERVICE attribution ("De qué es")
    const sampleFrequencies = [
      {
        name: "ISS Voz & Packet (Estación Espacial Internacional)",
        frequencyRx: "145.80000",
        frequencyTx: "145.20000", // Split habitual VHF para la ISS (-600 kHz en algunas regiones o subida UHF 437.800)
        mode: "FM",
        toneRx: "OFF",
        toneTx: "67.0 Hz CTCSS",
        power: "Alta (25W-100W+)",
        band: "2m (VHF)",
        category: "Satélite",
        service: "🛰️ ISS (Estación Espacial Internacional / ARISS)",
        favorite: true,
        signalReport: "59 - Fuerte cuando la ISS pasa por el cenit (en línea de vista)",
        notes: "Frecuencia mundial de bajada de voz de los astronautas y repetidor cruzado de la ISS. ¡Imprescindible para escuchar el espacio!",
      },
      {
        name: "ISS APRS & Digipeater (Datos Packet Espacial)",
        frequencyRx: "145.82500",
        frequencyTx: "145.82500",
        mode: "Packet",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Media (5W-25W)",
        band: "2m (VHF)",
        category: "Satélite",
        service: "🛰️ ISS / ARISS Packet Data",
        favorite: true,
        signalReport: "59 - Paquetes digitales 1200 baudios AX.25",
        notes: "Frecuencia simplex universal del repetidor digital APRS a bordo de la Estación Espacial Internacional.",
      },
      {
        name: "Canal de Llamada Simplex 2m (VHF)",
        frequencyRx: "146.52000",
        frequencyTx: "146.52000",
        mode: "FM",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Media (5W-25W)",
        band: "2m (VHF)",
        category: "Simplex",
        service: "📻 Radioafición Simplex Nacional / Regional",
        favorite: true,
        signalReport: "59+ - Fuerte y Clara en toda el área",
        notes: "Frecuencia nacional y regional para encuentro y llamada general en 2 metros VHF.",
      },
      {
        name: "Repetidor Club Radioafición Local (VHF)",
        frequencyRx: "147.03000",
        frequencyTx: "147.63000", // Desplazamiento +600 kHz
        mode: "FM",
        toneRx: "OFF", // Tono de recepción desactivado para escuchar a todos
        toneTx: "88.5 Hz CTCSS", // Tono de transmisión requerido para abrir el repetidor
        power: "Baja (1W-5W)",
        band: "2m (VHF)",
        category: "Repetidor",
        service: "🏢 Radio Club Local / Rueda Diaria",
        favorite: true,
        signalReport: "59 - Excelente cobertura desde antena base y portátil",
        notes: "Repetidor del radio club local. Rueda de aficionados todas las tardes a las 20:00 hrs.",
      },
      {
        name: "APRS Simplex Nacional (Datos Geolocalización)",
        frequencyRx: "144.39000",
        frequencyTx: "144.39000",
        mode: "Packet",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Media (5W-25W)",
        band: "2m (VHF)",
        category: "Baliza / Beacon",
        service: "📍 Red APRS (Automatic Packet Reporting System)",
        favorite: true,
        signalReport: "59 - Balizas digitales continuas",
        notes: "Frecuencia norteamericana y regional para reporte automático por paquetes (APRS) de posición GPS, clima y telemetría.",
      },
      {
        name: "Canal de Llamada Simplex 70cm (UHF)",
        frequencyRx: "432.10000",
        frequencyTx: "432.10000",
        mode: "FM",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Media (5W-25W)",
        band: "70cm (UHF)",
        category: "Simplex",
        service: "📻 Radioafición Simplex UHF",
        favorite: true,
        signalReport: "58 - Clara en línea de vista",
        notes: "Frecuencia principal de encuentro simplex en la banda de 70 centímetros UHF.",
      },
      {
        name: "NOAA Weather Radio WX-1 (Meteorología)",
        frequencyRx: "162.55000",
        frequencyTx: "162.55000", // Solo recepción (TX deshabilitado en uso normal)
        mode: "NFM", // Banda estrecha
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Baja (1W-5W)",
        band: "VHF Meteorológico (NOAA)",
        category: "Emergencia / Protección Civil",
        service: "⛈️ NOAA / Servicio Meteorológico Nacional",
        favorite: true,
        signalReport: "59+ - Transmisión continua 24/7",
        notes: "Canal meteorológico y de alertas de emergencia de la NOAA / Protección civil.",
      },
      {
        name: "Canal 16 Marina Internacional (Socorro y Llamada)",
        frequencyRx: "156.80000",
        frequencyTx: "156.80000",
        mode: "FM",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Alta (25W-100W+)",
        band: "Banda Marina",
        category: "Emergencia / Protección Civil",
        service: "⛵ Guardia Costera / Emergencia Marítima Internacional",
        favorite: true,
        signalReport: "59 - Monitoreo obligatorio en embarcaciones",
        notes: "Frecuencia universal de socorro, urgencia y llamada inicial en el mar (Canal 16 Marina VHF). Solo radioescucha o emergencias reales.",
      },
      {
        name: "Torre de Control Aeropuerto (Banda Aérea)",
        frequencyRx: "118.10000",
        frequencyTx: "118.10000",
        mode: "AM", // Amplitud Modulada para aviación
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Baja (1W-5W)",
        band: "Banda Aérea (VHF AM)",
        category: "Radioescucha (SWL)",
        service: "✈️ Torre de Control Aeronáutica (Civil)",
        favorite: false,
        signalReport: "55 - Escucha nítida de aeronaves en aproximación",
        notes: "Banda aérea en modo AM. Solo para radioescucha (no transmitir sin licencia aeronáutica).",
      },
      {
        name: "Canal 19 CB 11 Metros (Carretera / Camioneros)",
        frequencyRx: "27.18500",
        frequencyTx: "27.18500",
        mode: "AM",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Media (5W-25W)",
        band: "CB 11m",
        category: "CB / PMR",
        service: "🚛 Banda Ciudadana Canal 19 (Carreteras)",
        favorite: false,
        signalReport: "56 - Actividad regular en carretera",
        notes: "Canal tradicional de comunicación en carretera para viajeros y transportistas en Banda Ciudadana.",
      },
      {
        name: "PMR446 Canal 1 (Uso Libre / Walkie Talkies)",
        frequencyRx: "446.00625",
        frequencyTx: "446.00625",
        mode: "NFM",
        toneRx: "OFF",
        toneTx: "OFF",
        power: "QRP (<5W)",
        band: "PMR446",
        category: "CB / PMR",
        service: "🏕️ Walkie Talkies Uso Libre Europeo PMR",
        favorite: false,
        signalReport: "59 - Corto alcance, ideal camping o familiar",
        notes: "Frecuencia europea y universal de uso libre PMR446 (0.5W, sin licencia requerida).",
      },
      {
        name: "Banda 40 Metros DX (Comunicación HF LSB)",
        frequencyRx: "7.11000",
        frequencyTx: "7.11000",
        mode: "LSB", // Banda Lateral Inferior para 40m y 80m
        toneRx: "OFF",
        toneTx: "OFF",
        power: "Alta (25W-100W+)",
        band: "40m (HF)",
        category: "Simplex",
        service: "🌍 Radioafición HF LSB Internacional",
        favorite: true,
        signalReport: "57 - Buen alcance por onda de cielo en las noches",
        notes: "Frecuencia en banda de 40 metros HF usando Banda Lateral Única Inferior (LSB) para contactos a media y larga distancia.",
      },
    ];

    // Check if we need to insert or if we are appending new sample freqs
    if (existingFreqs.length === 0) {
      const insertedFreqs = await db.insert(frequencies).values(sampleFrequencies).returning();

      // Create Radio Profiles: specifically "Radtel RT-560" with 250 memories as requested
      const sampleRadios = [
        {
          name: "Radtel 560 - Uso Diario (Principal)",
          model: "Radtel RT-560 (Tribanda / Aviación AM)",
          totalMemories: 250, // 250 memorias exactamente
          description: "Mi radio principal Radtel RT-560 con 250 canales de memoria. Programación habitual para ciudad, repetidores, ISS y emergencias.",
          color: "#3B82F6", // Blue
        },
        {
          name: "Radtel 560 - Copia Viaje & Camping",
          model: "Radtel RT-560 (Tribanda / Aviación AM)",
          totalMemories: 250, // Copia de ejemplo con prioridades diferentes
          description: "Perfil clonado y personalizado para salidas a la sierra y camping. Prioridad a canales NOAA, ISS y PMR.",
          color: "#10B981", // Green
        },
        {
          name: "Baofeng UV-5R / Respaldo Club",
          model: "Baofeng UV-5R / BF-F8HP (VHF/UHF)",
          totalMemories: 128, // 128 canales para el clásico UV-5R
          description: "Radio de respaldo o para prestar en actividades del radio club. 128 memorias.",
          color: "#F59E0B", // Amber
        },
      ];

      const insertedRadios = await db.insert(radioProfiles).values(sampleRadios).returning();

      // Configure Memory Channels for "Radtel 560 - Uso Diario"
      const radtelDaily = insertedRadios[0];
      const issVoz = insertedFreqs[0]; // 145.800 ISS
      const issAprs = insertedFreqs[1]; // 145.825 ISS APRS
      const simplex2m = insertedFreqs[2]; // 146.520 Simplex
      const repClub = insertedFreqs[3]; // 147.030 Repetidor
      const aprsNat = insertedFreqs[4]; // 144.390 APRS
      const simplex70cm = insertedFreqs[5]; // 432.100 Simplex
      const noaaWx = insertedFreqs[6]; // 162.550 NOAA
      const ch16Mar = insertedFreqs[7]; // 156.800 Marina Ch16
      const airband = insertedFreqs[8]; // 118.100 AM Aviación
      const pmrCh1 = insertedFreqs[10]; // 446.006 PMR

      const radtelChannels = [
        // Canal 1: 146.520 Simplex 2m
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 1,
          frequencyId: simplex2m.id,
          customName: "LLAMADA 2M",
          customFreqRx: simplex2m.frequencyRx,
          customFreqTx: simplex2m.frequencyTx,
          customMode: simplex2m.mode,
          customToneRx: simplex2m.toneRx,
          customToneTx: simplex2m.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
          notes: "Canal 1: Frecuencia principal de llamada simplex en 2 metros.",
        },
        // Canal 2: 432.100 Simplex 70cm
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 2,
          frequencyId: simplex70cm.id,
          customName: "SIMPLX UHF",
          customFreqRx: simplex70cm.frequencyRx,
          customFreqTx: simplex70cm.frequencyTx,
          customMode: simplex70cm.mode,
          customToneRx: simplex70cm.toneRx,
          customToneTx: simplex70cm.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
          notes: "Canal 2: Llamada simplex 70cm.",
        },
        // Canal 5: ISS Voz ESPACIO (145.800 MHz)
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 5,
          frequencyId: issVoz.id,
          customName: "ISS ARISS",
          customFreqRx: issVoz.frequencyRx,
          customFreqTx: issVoz.frequencyTx,
          customMode: issVoz.mode,
          customToneRx: issVoz.toneRx,
          customToneTx: issVoz.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
          notes: "Canal 5: Estación Espacial Internacional (Voz astronautas y repetidor espacial).",
        },
        // Canal 6: ISS APRS (145.825 MHz)
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 6,
          frequencyId: issAprs.id,
          customName: "ISS APRS",
          customFreqRx: issAprs.frequencyRx,
          customFreqTx: issAprs.frequencyTx,
          customMode: issAprs.mode,
          customToneRx: issAprs.toneRx,
          customToneTx: issAprs.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: false,
          notes: "Canal 6: Paquetes digitales de la Estación Espacial.",
        },
        // Canal 10: NOAA Meteorología
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 10,
          frequencyId: noaaWx.id,
          customName: "NOAA WX1",
          customFreqRx: noaaWx.frequencyRx,
          customFreqTx: noaaWx.frequencyTx,
          customMode: noaaWx.mode,
          customToneRx: noaaWx.toneRx,
          customToneTx: noaaWx.toneTx,
          power: "Low",
          bandwidth: "Narrow (12.5kHz)",
          scanAdd: false,
          notes: "Canal meteorológico de emergencia.",
        },
        // Canal 16: Canal 16 Marina Emergencia
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 16,
          frequencyId: ch16Mar.id,
          customName: "MARINA 16",
          customFreqRx: ch16Mar.frequencyRx,
          customFreqTx: ch16Mar.frequencyTx,
          customMode: ch16Mar.mode,
          customToneRx: ch16Mar.toneRx,
          customToneTx: ch16Mar.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
          notes: "Canal 16 marítimo internacional para socorro.",
        },
        // Canal 25: Banda Aérea AM
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 25,
          frequencyId: airband.id,
          customName: "AERO TORRE",
          customFreqRx: airband.frequencyRx,
          customFreqTx: airband.frequencyTx,
          customMode: airband.mode,
          customToneRx: airband.toneRx,
          customToneTx: airband.toneTx,
          power: "Low",
          bandwidth: "Wide (25kHz)",
          scanAdd: false,
          notes: "Escucha torre control aeródromo en modo AM.",
        },
        // Canal 50: Repetidor Club Radioafición
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 50,
          frequencyId: repClub.id,
          customName: "REP CLUB",
          customFreqRx: repClub.frequencyRx,
          customFreqTx: repClub.frequencyTx,
          customMode: repClub.mode,
          customToneRx: repClub.toneRx,
          customToneTx: repClub.toneTx,
          power: "Low",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
          notes: "Canal 50: Repetidor oficial del Club, tono TX 88.5 Hz, sin tono RX.",
        },
        // Canal 100: PMR446 Canal 1
        {
          radioProfileId: radtelDaily.id,
          channelNumber: 100,
          frequencyId: pmrCh1.id,
          customName: "PMR FAMILI",
          customFreqRx: pmrCh1.frequencyRx,
          customFreqTx: pmrCh1.frequencyTx,
          customMode: pmrCh1.mode,
          customToneRx: pmrCh1.toneRx,
          customToneTx: pmrCh1.toneTx,
          power: "Low",
          bandwidth: "Narrow (12.5kHz)",
          scanAdd: true,
          notes: "Canal 100: Walkie talkies de uso libre.",
        },
      ];

      await db.insert(memoryChannels).values(radtelChannels);

      // Populate some memories for Baofeng UV-5R (Channel 1, 2, 5)
      const baofeng = insertedRadios[2];
      await db.insert(memoryChannels).values([
        {
          radioProfileId: baofeng.id,
          channelNumber: 1,
          frequencyId: simplex2m.id,
          customName: "CALL 2M",
          customFreqRx: simplex2m.frequencyRx,
          customFreqTx: simplex2m.frequencyTx,
          customMode: simplex2m.mode,
          customToneRx: simplex2m.toneRx,
          customToneTx: simplex2m.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
        },
        {
          radioProfileId: baofeng.id,
          channelNumber: 2,
          frequencyId: repClub.id,
          customName: "REP CLUB",
          customFreqRx: repClub.frequencyRx,
          customFreqTx: repClub.frequencyTx,
          customMode: repClub.mode,
          customToneRx: repClub.toneRx,
          customToneTx: repClub.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
        },
        {
          radioProfileId: baofeng.id,
          channelNumber: 5,
          frequencyId: issVoz.id,
          customName: "ISS ARISS",
          customFreqRx: issVoz.frequencyRx,
          customFreqTx: issVoz.frequencyTx,
          customMode: issVoz.mode,
          customToneRx: issVoz.toneRx,
          customToneTx: issVoz.toneTx,
          power: "High",
          bandwidth: "Wide (25kHz)",
          scanAdd: true,
        },
      ]);

      // Sample QSOs
      const sampleQsos = [
        {
          callsign: "RS0ISS / Espacio",
          frequency: "145.800 MHz (ISS Downlink)",
          mode: "FM",
          rstSent: "59",
          rstRcvd: "59",
          qth: "Estación Espacial Internacional (Órbita Baja)",
          notes: "¡Escucha increíble del pase orbital de la ISS a las 14:30 UTC! Se escuchó clara la voz en 145.800 MHz con antena de techo.",
        },
        {
          callsign: "EA4XYZ / Base",
          frequency: "147.030 MHz (Rep Club)",
          mode: "FM",
          rstSent: "59",
          rstRcvd: "59",
          qth: "Madrid Centro - Antena D-Original",
          notes: "Primer contacto en el repetidor local. Muy amable me dio la bienvenida a la radioafición y consejos de antena.",
        },
        {
          callsign: "XE1ABC / Móvil",
          frequency: "146.520 MHz (Simplex)",
          mode: "FM",
          rstSent: "58",
          rstRcvd: "57",
          qth: "Ruta Carretera - En vehículo",
          notes: "Contacto en directo en 2m simplex con Radtel 560 y antena externa de techo (magneto).",
        },
      ];

      await db.insert(qsos).values(sampleQsos);
    } else {
      // Si ya existían frecuencias pero faltan algunas como la ISS, las insertamos
      const existingRx = new Set(existingFreqs.map((f) => f.frequencyRx));
      const missingToInsert = sampleFrequencies.filter((sf) => !existingRx.has(sf.frequencyRx));
      if (missingToInsert.length > 0) {
        await db.insert(frequencies).values(missingToInsert);
      }
    }

    return NextResponse.json({
      message: "¡Datos actualizados exitosamente con identificación de servicios (Ej: 145.800 ISS, NOAA, APRS) y memorias Radtel 560!",
      status: "success",
      frequenciesCount: sampleFrequencies.length,
    });
  } catch (error: any) {
    console.error("Error in seed route:", error);
    return NextResponse.json(
      { error: "Error al inicializar la base de datos", details: error.message },
      { status: 500 }
    );
  }
}
