"use client";

import React, { useState } from "react";
import { BookOpen, Plus, Trash2, Calendar, Radio, MapPin, Award, Check, X, Info } from "lucide-react";

export interface QsoItem {
  id: number;
  callsign: string;
  frequency: string;
  mode: string;
  date: string;
  rstSent: string;
  rstRcvd: string;
  qth: string;
  notes: string;
}

interface QsoLogbookProps {
  qsos: QsoItem[];
  onRefresh: () => void;
}

export const QsoLogbook: React.FC<QsoLogbookProps> = ({ qsos, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showRstGuide, setShowRstGuide] = useState(false);
  const [form, setForm] = useState({
    callsign: "",
    frequency: "146.520 MHz",
    mode: "FM",
    date: new Date().toISOString().slice(0, 16),
    rstSent: "59",
    rstRcvd: "59",
    qth: "",
    notes: "",
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.callsign || !form.frequency) return;
    try {
      await fetch("/api/qsos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number, call: string) => {
    if (!confirm(`¿Estás seguro de eliminar el contacto con ${call}?`)) return;
    try {
      await fetch(`/api/qsos/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 min-w-0 max-w-full overflow-hidden">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-purple-900/60 via-slate-800 to-slate-900 rounded-3xl p-5 sm:p-6 border border-purple-500/30 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 min-w-0 max-w-full">
        <div className="flex items-center space-x-3.5 sm:space-x-4 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">Bitácora de Contactos (QSO Log)</h2>
            <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
              Lleva el registro de tus contactos en radioafición, indicativos, frecuencias y reportes de señal (RST).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <button
            onClick={() => setShowRstGuide(!showRstGuide)}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-slate-900/80 text-purple-300 border border-purple-500/30 hover:bg-purple-900/20 text-xs font-bold transition-all flex items-center space-x-1.5 shrink-0"
          >
            <Info className="w-4 h-4 shrink-0" />
            <span>¿Qué es RST (59)?</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition-all flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3] shrink-0" />
            <span>Registrar Contacto</span>
          </button>
        </div>
      </div>

      {/* Beginner RST Guide Dropdown */}
      {showRstGuide && (
        <div className="bg-slate-800/90 rounded-2xl p-5 border border-purple-500/40 shadow-inner animate-in fade-in duration-200 text-xs text-slate-300 space-y-3">
          <h3 className="font-bold text-purple-300 text-sm flex items-center space-x-2">
            <Award className="w-4 h-4 text-purple-400" />
            <span>Guía Rápida del Sistema de Reporte RST (Readability, Strength, Tone)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
              <span className="font-bold text-white block mb-1">R - Legibilidad (Readability: 1 al 5)</span>
              <ul className="space-y-1 text-slate-400">
                <li><strong>5:</strong> Perfectamente legible (La más habitual)</li>
                <li><strong>4:</strong> Legible con poca dificultad</li>
                <li><strong>3:</strong> Legible con bastante dificultad (Ruido QRN/QRM)</li>
              </ul>
            </div>
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700">
              <span className="font-bold text-white block mb-1">S - Fuerza de Señal (Strength: 1 al 9)</span>
              <ul className="space-y-1 text-slate-400">
                <li><strong>9:</strong> Señal muy fuerte (Habitual en repetidores o locales)</li>
                <li><strong>7:</strong> Señal moderadamente fuerte</li>
                <li><strong>5:</strong> Señal bastante buena / aceptable</li>
              </ul>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 italic">
            💡 En telefonía (AM, FM, SSB) se usan dos números: Ejemplo <strong>"59" (Cinco-Nueve)</strong> significa señal perfecta y muy fuerte. En telegrafía (CW) se añade un 3er número para el tono (Ej: 599).
          </p>
        </div>
      )}

      {/* QSOs List Table */}
      {qsos.length === 0 ? (
        <div className="bg-slate-800/40 rounded-3xl p-16 text-center border border-slate-800 text-slate-400 flex flex-col items-center justify-center space-y-3">
          <Radio className="w-10 h-10 text-purple-400 opacity-60" />
          <h3 className="text-base font-bold text-white">Tu libro de guardia está vacío</h3>
          <p className="text-xs max-w-sm">Haz tu primer llamado o responde en un repetidor local y regístralo aquí.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs"
          >
            Agregar Contacto
          </button>
        </div>
      ) : (
        <div className="bg-slate-800/80 rounded-3xl border border-slate-700/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700 font-semibold">
                  <th className="py-3.5 px-4">Fecha / Hora</th>
                  <th className="py-3.5 px-4">Indicativo (Corresponsal)</th>
                  <th className="py-3.5 px-4">Frecuencia & Modo</th>
                  <th className="py-3.5 px-4 text-center">RST Env.</th>
                  <th className="py-3.5 px-4 text-center">RST Rec.</th>
                  <th className="py-3.5 px-4">QTH / Localidad</th>
                  <th className="py-3.5 px-4">Notas</th>
                  <th className="py-3.5 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 text-slate-300">
                {qsos.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-800/60 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-400 font-mono">
                      {new Date(q.date).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-black text-white font-mono text-base tracking-wide">
                      <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2.5 py-1 rounded-xl">
                        {q.callsign}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white font-mono">{q.frequency}</div>
                      <span className="text-[10px] bg-slate-900 text-slate-400 px-1.5 py-0.2 rounded border border-slate-700">
                        {q.mode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold font-mono text-emerald-400">{q.rstSent}</td>
                    <td className="py-3.5 px-4 text-center font-bold font-mono text-blue-400">{q.rstRcvd}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-[150px] truncate">
                      {q.qth || "--"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 max-w-xs truncate">{q.notes || "--"}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(q.id, q.callsign)}
                        className="p-1.5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                        title="Eliminar contacto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal New QSO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-purple-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Registrar Nuevo Contacto (QSO)</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-1">
                    Indicativo Corresponsal <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.callsign}
                    onChange={(e) => setForm({ ...form, callsign: e.target.value.toUpperCase() })}
                    placeholder="Ej: EA4ABC, XE1XYZ..."
                    className="w-full bg-slate-950 border border-purple-500/50 rounded-xl px-3.5 py-2 font-mono font-bold text-white uppercase focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Frecuencia & Modo
                  </label>
                  <input
                    type="text"
                    required
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                    placeholder="Ej: 146.520 MHz o Rep Club"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-mono text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Modo</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold"
                  >
                    <option value="FM">FM</option>
                    <option value="LSB">LSB</option>
                    <option value="USB">USB</option>
                    <option value="AM">AM</option>
                    <option value="DMR">DMR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">RST Env.</label>
                  <input
                    type="text"
                    value={form.rstSent}
                    onChange={(e) => setForm({ ...form, rstSent: e.target.value })}
                    className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-center font-mono font-bold text-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">RST Rec.</label>
                  <input
                    type="text"
                    value={form.rstRcvd}
                    onChange={(e) => setForm({ ...form, rstRcvd: e.target.value })}
                    className="w-full bg-slate-950 border border-blue-500/40 rounded-xl px-3 py-2 text-center font-mono font-bold text-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">QTH / Localidad</label>
                <input
                  type="text"
                  value={form.qth}
                  onChange={(e) => setForm({ ...form, qth: e.target.value })}
                  placeholder="Ej: Madrid Centro, Buenos Aires, Móvil ruta 5..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Notas / Detalles del QSO</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ej: Primer contacto en 2m con antena portátil, muy amable..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30"
                >
                  Guardar Contacto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
