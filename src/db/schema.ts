import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Directorio General de Frecuencias (Libro de Frecuencias)
export const frequencies = pgTable("frequencies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Ej: "Canal de Llamada Simplex 2m", "Repetidor Club Radioafición", "NOAA WX-1"
  frequencyRx: text("frequency_rx").notNull(), // Ej: "146.52000", "433.50000", "7.10000"
  frequencyTx: text("frequency_tx").notNull(), // Ej: "146.52000" (Simplex) o "146.92000" (Repetidor +600kHz)
  mode: text("mode").notNull().default("FM"), // AM, FM, NFM, WFM, LSB, USB, CW, DMR, C4FM, D-STAR, FT8, Packet
  toneRx: text("tone_rx").notNull().default("OFF"), // Tono de recepción (Separado): "OFF", "88.5 Hz CTCSS", "D023N DCS"
  toneTx: text("tone_tx").notNull().default("OFF"), // Tono de transmisión (Separado): "OFF", "88.5 Hz CTCSS", "118.8 Hz CTCSS"
  power: text("power").notNull().default("Media (5W-25W)"), // Baja (1W-5W), Media (5W-25W), Alta (25W-100W+), QRP (<5W)
  band: text("band").notNull().default("2m (VHF)"), // 160m, 80m, 40m, 20m, 10m, 6m, 2m (VHF), 70cm (UHF), CB 11m, Banda Aérea, PMR446, etc.
  category: text("category").notNull().default("Simplex"), // Simplex, Repetidor, Satélite, Emergencia / Protección Civil, Radioescucha (SWL), Baliza / Beacon, CB / PMR
  favorite: boolean("favorite").notNull().default(false),
  service: text("service").default(""), // De qué es / Entidad (Ej: ISS - Estación Espacial Internacional, NOAA WX, APRS, Marina Canal 16)
  signalReport: text("signal_report").default("59 - Señal Fuerte y Clara"),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 2. Perfiles de Radios (Ej: Radtel 560, Baofeng UV-5R, Yaesu FT-60, etc.)
export const radioProfiles = pgTable("radio_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Ej: "Radtel 560 - Diario", "Radtel 560 - Montaña Backup", "Baofeng UV-5R Club"
  model: text("model").notNull().default("Radtel RT-560 / RT-470 / RT-830"), // Modelo
  totalMemories: integer("total_memories").notNull().default(250), // Capacidad total: 250 memorias para Radtel 560, 128 Baofeng, etc.
  description: text("description").default(""),
  color: text("color").default("#3B82F6"), // Color distintivo para la tarjeta de este radio
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Canales de Memoria de cada Radio (En el canal 1 tal frecuencia, en el canal 50 otra...)
export const memoryChannels = pgTable("memory_channels", {
  id: serial("id").primaryKey(),
  radioProfileId: integer("radio_profile_id").notNull().references(() => radioProfiles.id, { onDelete: "cascade" }),
  channelNumber: integer("channel_number").notNull(), // Canal: 1, 2, ..., 50, ..., 250
  frequencyId: integer("frequency_id").references(() => frequencies.id, { onDelete: "set null" }), // Si está vinculado al directorio general
  customName: text("custom_name").notNull().default(""), // Nombre corto en la pantalla del radio (Ej: "SIMPLX2M", "REPCLUB", "NOAA-1")
  customFreqRx: text("custom_freq_rx").notNull().default(""), // RX en MHz
  customFreqTx: text("custom_freq_tx").notNull().default(""), // TX en MHz
  customMode: text("custom_mode").notNull().default("FM"),
  customToneRx: text("custom_tone_rx").notNull().default("OFF"),
  customToneTx: text("custom_tone_tx").notNull().default("OFF"),
  power: text("power").notNull().default("High"), // Low / Med / High en el radio
  bandwidth: text("bandwidth").notNull().default("Wide (25kHz)"), // Wide (25kHz) o Narrow (12.5kHz)
  scanAdd: boolean("scan_add").notNull().default(true), // Incluir en escaneo de memorias
  notes: text("notes").default(""),
});

// 4. Bitácora de Contactos (Libro de Guardia / QSO Logbook para Principiantes)
export const qsos = pgTable("qsos", {
  id: serial("id").primaryKey(),
  callsign: text("callsign").notNull(), // Indicativo del corresponsal (Ej: EA4ABC, XE1XYZ, LU2DEF, CQ General)
  frequency: text("frequency").notNull(), // Ej: "146.520 MHz"
  mode: text("mode").notNull().default("FM"),
  date: timestamp("date").defaultNow().notNull(),
  rstSent: text("rst_sent").default("59"), // Reporte de señal enviado
  rstRcvd: text("rst_rcvd").default("59"), // Reporte de señal recibido
  qth: text("qth").default(""), // Ubicación del corresponsal / Localidad
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relaciones ORM
export const radioProfilesRelations = relations(radioProfiles, ({ many }) => ({
  memoryChannels: many(memoryChannels),
}));

export const memoryChannelsRelations = relations(memoryChannels, ({ one }) => ({
  radioProfile: one(radioProfiles, {
    fields: [memoryChannels.radioProfileId],
    references: [radioProfiles.id],
  }),
  frequency: one(frequencies, {
    fields: [memoryChannels.frequencyId],
    references: [frequencies.id],
  }),
}));
