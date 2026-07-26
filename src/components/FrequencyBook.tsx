"use client";

import React, { useState } from "react";
import { Search, Filter, Plus, Star, Edit3, Trash2, Radio, Check, X, ArrowRight, ShieldAlert, Volume2, Wifi, Activity, Download, Upload, Tag, HelpCircle } from "lucide-react";

export interface FrequencyItem {
  id: number;
  name: string;
  frequencyRx: string;
  frequencyTx: string;
  mode: string;
  toneRx: string;
  toneTx: string;
  power: string;
  band: string;
  category: string;
  service?: string;
  favorite: boolean;
  signalReport: string;
  notes: string;
  createdAt?: string;
}

interface FrequencyBookProps {
  frequencies: FrequencyItem[];
  onRefresh: () => void;
}

const STANDARD_MODES = ["AM", "FM", "NFM", "WFM", "LSB", "USB", "CW", "DMR", "C4FM", "D-STAR", "FT8", "Packet", "Otro"];
const STANDARD_BANDS = [
  "160m (HF)",
  "80m (HF)",
  "40m (HF)",
  "20m (HF)",
  "15m (HF)",
  "10m (HF)",
  "6m (50 MHz)",
  "2m (VHF)",
  "1.25m (220 MHz)",
  "70cm (UHF)",
  "23cm (1.2 GHz)",
  "CB 11m",
  "PMR446",
  "Banda Aérea (VHF AM)",
  "Banda Marina",
  "VHF Meteorológico (NOAA)",
  "SWL / Escucha General",
];
const STANDARD_CATEGORIES = [
  "Simplex",
  "Repetidor",
  "Emergencia / Protección Civil",
  "Satélite",
  "Radioescucha (SWL)",
  "Baliza / Beacon",
  "CB / PMR",
  "Otro",
];
const CTCSS_TONES = [
  "OFF",
  "67.0 Hz CTCSS",
  "71.9 Hz CTCSS",
  "74.4 Hz CTCSS",
  "77.0 Hz CTCSS",
  "79.7 Hz CTCSS",
  "82.5 Hz CTCSS",
  "85.4 Hz CTCSS",
  "88.5 Hz CTCSS",
  "91.5 Hz CTCSS",
  "94.8 Hz CTCSS",
  "97.4 Hz CTCSS",
  "100.0 Hz CTCSS",
  "103.5 Hz CTCSS",
  "107.2 Hz CTCSS",
  "110.9 Hz CTCSS",
  "114.8 Hz CTCSS",
  "118.8 Hz CTCSS",
  "123.0 Hz CTCSS",
  "127.3 Hz CTCSS",
  "131.8 Hz CTCSS",
  "136.5 Hz CTCSS",
  "141.3 Hz CTCSS",
  "146.2 Hz CTCSS",
  "151.4 Hz CTCSS",
  "156.7 Hz CTCSS",
  "162.2 Hz CTCSS",
  "167.9 Hz CTCSS",
  "173.8 Hz CTCSS",
  "179.9 Hz CTCSS",
  "186.2 Hz CTCSS",
  "192.8 Hz CTCSS",
  "203.5 Hz CTCSS",
  "210.7 Hz CTCSS",
  "218.1 Hz CTCSS",
  "225.7 Hz CTCSS",
  "233.6 Hz CTCSS",
  "241.8 Hz CTCSS",
  "250.3 Hz CTCSS",
  "D023N DCS",
  "D025N DCS",
  "D026N DCS",
  "D031N DCS",
  "D032N DCS",
  "D043N DCS",
  "D047N DCS",
  "D051N DCS",
  "D054N DCS",
  "D065N DCS",
  "D071N DCS",
  "D072N DCS",
  "D073N DCS",
  "D074N DCS",
  "D114N DCS",
  "D115N DCS",
  "D116N DCS",
  "D125N DCS",
  "D131N DCS",
  "D132N DCS",
  "D134N DCS",
  "D143N DCS",
  "D152N DCS",
  "D155N DCS",
  "D156N DCS",
  "D162N DCS",
  "D165N DCS",
  "D172N DCS",
  "D174N DCS",
  "D205N DCS",
  "D223N DCS",
  "D226N DCS",
  "D243N DCS",
  "D244N DCS",
  "D245N DCS",
  "D251N DCS",
  "D261N DCS",
  "D263N DCS",
  "D265N DCS",
  "D271N DCS",
  "D306N DCS",
  "D311N DCS",
  "D315N DCS",
  "D331N DCS",
  "D343N DCS",
  "D346N DCS",
  "D351N DCS",
  "D364N DCS",
  "D365N DCS",
  "D371N DCS",
  "D411N DCS",
  "D412N DCS",
  "D413N DCS",
  "D423N DCS",
  "D431N DCS",
  "D432N DCS",
  "D445N DCS",
  "D464N DCS",
  "D465N DCS",
  "D466N DCS",
  "D503N DCS",
  "D506N DCS",
  "D516N DCS",
  "D532N DCS",
  "D546N DCS",
  "D565N DCS",
  "D606N DCS",
  "D612N DCS",
  "D624N DCS",
  "D627N DCS",
  "D631N DCS",
  "D632N DCS",
  "D654N DCS",
  "D662N DCS",
  "D664N DCS",
  "D703N DCS",
  "D712N DCS",
  "D723N DCS",
  "D731N DCS",
  "D732N DCS",
  "D734N DCS",
  "D743N DCS",
  "D754N DCS",
  "Color Code 1 (DMR)",
  "Tone Burst 1750 Hz",
  "Otro / Custom",
];

export const FrequencyBook: React.FC<FrequencyBookProps> = ({ frequencies, onRefresh }) => {
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [bandFilter, setBandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FrequencyItem | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [form, setForm] = useState({
    name: "",
    frequencyRx: "",
    frequencyTx: "",
    shiftType: "simplex", // "simplex", "+600", "-600", "+5000", "-5000", "custom"
    mode: "FM",
    toneRx: "OFF",
    toneTx: "OFF",
    customToneRxInput: "",
    customToneTxInput: "",
    power: "Media (5W-25W)",
    band: "2m (VHF)",
    category: "Simplex",
    service: "", // Identificación del servicio (Ej: ISS, NOAA, APRS)
    favorite: false,
    signalReport: "59 - Fuerte y Clara",
    notes: "",
  });

  // Filter frequencies
  const filtered = frequencies.filter((f) => {
    if (favoriteOnly && !f.favorite) return false;
    if (modeFilter && f.mode.toUpperCase() !== modeFilter.toUpperCase()) return false;
    if (bandFilter && f.band !== bandFilter) return false;
    if (categoryFilter && f.category !== categoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = f.name.toLowerCase().includes(q);
      const matchRx = f.frequencyRx.toLowerCase().includes(q);
      const matchTx = f.frequencyTx.toLowerCase().includes(q);
      const matchService = f.service && f.service.toLowerCase().includes(q);
      const matchNotes = f.notes && f.notes.toLowerCase().includes(q);
      if (!matchName && !matchRx && !matchTx && !matchService && !matchNotes) return false;
    }
    return true;
  });

  const openNewModal = () => {
    setEditingItem(null);
    setForm({
      name: "",
      frequencyRx: "",
      frequencyTx: "",
      shiftType: "simplex",
      mode: "FM",
      toneRx: "OFF",
      toneTx: "OFF",
      customToneRxInput: "",
      customToneTxInput: "",
      power: "Media (5W-25W)",
      band: "2m (VHF)",
      category: "Simplex",
      service: "",
      favorite: true,
      signalReport: "59 - Fuerte y Clara",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: FrequencyItem) => {
    setEditingItem(item);
    // Determine shift
    const rxVal = parseFloat(item.frequencyRx);
    const txVal = parseFloat(item.frequencyTx);
    let shiftType = "simplex";
    if (rxVal !== txVal) {
      const diff = Math.round((txVal - rxVal) * 1000); // in kHz
      if (diff === 600) shiftType = "+600";
      else if (diff === -600) shiftType = "-600";
      else if (diff === 5000) shiftType = "+5000";
      else if (diff === -5000) shiftType = "-5000";
      else shiftType = "custom";
    }

    const isToneRxCustom = !CTCSS_TONES.includes(item.toneRx);
    const isToneTxCustom = !CTCSS_TONES.includes(item.toneTx);

    setForm({
      name: item.name,
      frequencyRx: item.frequencyRx,
      frequencyTx: item.frequencyTx,
      shiftType,
      mode: item.mode,
      toneRx: isToneRxCustom ? "Otro / Custom" : item.toneRx,
      toneTx: isToneTxCustom ? "Otro / Custom" : item.toneTx,
      customToneRxInput: isToneRxCustom ? item.toneRx : "",
      customToneTxInput: isToneTxCustom ? item.toneTx : "",
      power: item.power || "Media (5W-25W)",
      band: item.band || "2m (VHF)",
      category: item.category || "Simplex",
      service: item.service || "",
      favorite: item.favorite,
      signalReport: item.signalReport || "59 - Fuerte y Clara",
      notes: item.notes || "",
    });
    setIsModalOpen(true);
  };

  // Copia de seguridad externa: Descargar JSON
  const handleExportBackup = async () => {
    try {
      const res = await fetch("/api/backup");
      if (res.ok) {
        const data = await res.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Copia_Seguridad_Frecuencias_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (e) {
      console.error(e);
      alert("Error al descargar la copia de seguridad.");
    }
  };

  // Copia de seguridad externa: Importar / Restaurar JSON
  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const action = confirm(
      "¿Deseas fusionar/añadir (Aceptar) con las frecuencias existentes o sobrescribir todo (Cancelar)?"
    )
      ? "merge"
      : "overwrite";

    if (action === "overwrite" && !confirm("⚠️ ¿Estás seguro de sobrescribir toda la base de datos con este archivo de respaldo?")) {
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = JSON.parse(event.target?.result as string);
        const res = await fetch("/api/backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, backupData: jsonContent }),
        });
        if (res.ok) {
          const result = await res.json();
          alert(result.message || "¡Copia restaurada exitosamente!");
          onRefresh();
        } else {
          const err = await res.json();
          alert(err.error || "Error al importar el archivo JSON.");
        }
      } catch (err) {
        console.error(err);
        alert("El archivo seleccionado no es un JSON válido de copia de seguridad.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleRxChange = (val: string) => {
    if (!val || val.trim() === "") {
      setForm({ ...form, frequencyRx: "", frequencyTx: "" });
      return;
    }
    const num = parseFloat(val) || 0;
    let newTx = val;
    if (form.shiftType === "+600") newTx = (num + 0.6).toFixed(5);
    else if (form.shiftType === "-600") newTx = (num - 0.6).toFixed(5);
    else if (form.shiftType === "+5000") newTx = (num + 5.0).toFixed(5);
    else if (form.shiftType === "-5000") newTx = (num - 5.0).toFixed(5);
    else if (form.shiftType === "simplex") newTx = val;

    // Detect band auto-suggestion
    let suggestedBand = form.band;
    if (num >= 136 && num <= 174) suggestedBand = "2m (VHF)";
    else if (num >= 400 && num <= 520) suggestedBand = "70cm (UHF)";
    else if (num >= 118 && num <= 136) suggestedBand = "Banda Aérea (VHF AM)";
    else if (num >= 26.9 && num <= 27.5) suggestedBand = "CB 11m";
    else if (num >= 7.0 && num <= 7.3) suggestedBand = "40m (HF)";

    setForm({ ...form, frequencyRx: val, frequencyTx: newTx, band: suggestedBand });
  };

  const handleShiftChange = (shift: string) => {
    if (!form.frequencyRx || form.frequencyRx.trim() === "") {
      setForm({ ...form, shiftType: shift, frequencyTx: "" });
      return;
    }
    const num = parseFloat(form.frequencyRx) || 0;
    let newTx = form.frequencyRx;
    if (shift === "+600") newTx = (num + 0.6).toFixed(5);
    else if (shift === "-600") newTx = (num - 0.6).toFixed(5);
    else if (shift === "+5000") newTx = (num + 5.0).toFixed(5);
    else if (shift === "-5000") newTx = (num - 5.0).toFixed(5);
    else if (shift === "simplex") newTx = form.frequencyRx;
    // if custom, keep whatever is currently in frequencyTx

    setForm({ ...form, shiftType: shift, frequencyTx: newTx });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.frequencyRx) {
      alert("Por favor ingresa al menos un nombre y la frecuencia de recepción.");
      return;
    }

    setLoading(true);
    try {
      const finalToneRx = form.toneRx === "Otro / Custom" ? (form.customToneRxInput || "OFF") : form.toneRx;
      const finalToneTx = form.toneTx === "Otro / Custom" ? (form.customToneTxInput || "OFF") : form.toneTx;
      const finalFreqTx = (form.frequencyTx && form.frequencyTx.trim() !== "") ? form.frequencyTx : form.frequencyRx;

      const payload = {
        name: form.name,
        frequencyRx: form.frequencyRx,
        frequencyTx: finalFreqTx,
        mode: form.mode,
        toneRx: finalToneRx,
        toneTx: finalToneTx,
        power: form.power,
        band: form.band,
        category: form.category,
        service: form.service,
        favorite: form.favorite,
        signalReport: form.signalReport,
        notes: form.notes,
      };

      if (editingItem) {
        await fetch(`/api/frequencies/${editingItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/frequencies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (error) {
      console.error(error);
      alert("Error al guardar frecuencia");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (item: FrequencyItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/frequencies/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, favorite: !item.favorite }),
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (item: FrequencyItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`¿Estás seguro de eliminar la frecuencia "${item.name}" (${item.frequencyRx} MHz)?`)) return;
    try {
      await fetch(`/api/frequencies/${item.id}`, { method: "DELETE" });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const getModeBadgeColor = (mode: string) => {
    const m = mode.toUpperCase();
    if (m === "AM") return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    if (m === "FM" || m === "NFM" || m === "WFM") return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    if (m === "LSB" || m === "USB" || m === "SSB") return "bg-purple-500/20 text-purple-300 border-purple-500/40";
    if (m === "DMR" || m === "C4FM" || m === "D-STAR") return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    if (m === "CW") return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    return "bg-slate-700 text-slate-300 border-slate-600";
  };

  return (
    <div className="space-y-6">
      {/* Stats Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Registradas</p>
            <p className="text-2xl font-black text-white mt-1">{frequencies.length}</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <Radio className="w-6 h-6 text-blue-400" />
          </div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Favoritas ★</p>
            <p className="text-2xl font-black text-amber-400 mt-1">{frequencies.filter((f) => f.favorite).length}</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
          </div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Modos AM / FM / SSB</p>
            <p className="text-2xl font-black text-indigo-400 mt-1">
              {new Set(frequencies.map((f) => f.mode)).size} Modos
            </p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <Activity className="w-6 h-6 text-indigo-400" />
          </div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bandas Activas</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{new Set(frequencies.map((f) => f.band)).size}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Wifi className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & New Button */}
      <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 shadow-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, frecuencia MHz o notas..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Mode Filter */}
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-xl px-2.5 sm:px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium shrink-0 max-w-[130px] sm:max-w-none truncate"
          >
            <option value="">🎯 Modos (Todos)</option>
            {STANDARD_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          {/* Band Filter */}
          <select
            value={bandFilter}
            onChange={(e) => setBandFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-xl px-2.5 sm:px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium shrink-0 max-w-[130px] sm:max-w-none truncate"
          >
            <option value="">📡 Bandas (Todas)</option>
            {STANDARD_BANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium hidden md:block shrink-0"
          >
            <option value="">🏷️ Categorías</option>
            {STANDARD_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Favorite toggle */}
          <button
            onClick={() => setFavoriteOnly(!favoriteOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1 border transition-all shrink-0 ${
              favoriteOnly
                ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm"
                : "bg-slate-900 text-slate-400 border-slate-700 hover:text-white"
            }`}
          >
            <Star className={`w-3.5 h-3.5 shrink-0 ${favoriteOnly ? "fill-amber-400 text-amber-400" : ""}`} />
            <span>Favoritas</span>
          </button>

          {/* Respaldo / Copia de seguridad externa */}
          <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-700 shrink-0">
            <button
              onClick={handleExportBackup}
              title="Guardar copia de seguridad externa (Descargar archivo JSON)"
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 flex items-center space-x-1 transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Respaldar</span>
            </button>
            <label
              title="Restaurar / Importar copia de seguridad externa (JSON)"
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-400 hover:bg-blue-500/20 flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Restaurar</span>
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>

          {/* Create Button */}
          <button
            onClick={openNewModal}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/25 flex items-center space-x-2 text-xs sm:text-sm transition-all transform hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
            <span>Nueva Frecuencia</span>
          </button>
        </div>
      </div>

      {/* Frequencies Grid / List */}
      {filtered.length === 0 ? (
        <div className="bg-slate-800/40 rounded-3xl p-12 text-center border border-slate-800 flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-slate-500">
            <Radio className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No se encontraron frecuencias</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md">
              Prueba a cambiar los filtros de búsqueda o agrega tu primera frecuencia con el botón "Nueva Frecuencia".
            </p>
          </div>
          <button
            onClick={openNewModal}
            className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition-colors"
          >
            Agregar Frecuencia
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isSplit = item.frequencyRx !== item.frequencyTx;
            const hasToneRx = item.toneRx && item.toneRx !== "OFF";
            const hasToneTx = item.toneTx && item.toneTx !== "OFF";

            return (
              <div
                key={item.id}
                onClick={() => openEditModal(item)}
                className="group bg-slate-800/80 hover:bg-slate-800 rounded-2xl p-5 border border-slate-700/70 hover:border-blue-500/50 shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                {/* Top bar: Mode badge, Category & Favorite button */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span
                      className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${getModeBadgeColor(
                        item.mode
                      )}`}
                    >
                      {item.mode}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-900/80 text-slate-300 border border-slate-700">
                      {item.band}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => handleToggleFavorite(item, e)}
                      title={item.favorite ? "Quitar de favoritos" : "Marcar como favorita"}
                      className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition-colors"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          item.favorite ? "text-amber-400 fill-amber-400 animate-bounce-once" : ""
                        }`}
                      />
                    </button>
                    <button
                      onClick={(e) => handleDelete(item, e)}
                      title="Eliminar frecuencia"
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Name and Frequency display */}
                <div>
                  <h3 className="font-bold text-white text-base leading-snug group-hover:text-blue-400 transition-colors">
                    {item.name}
                  </h3>

                  {/* Identificación de Servicio / De qué es (Ej: ISS, NOAA, APRS) */}
                  {item.service && (
                    <div className="mt-2 bg-gradient-to-r from-indigo-900/50 via-blue-900/30 to-slate-900 p-2 rounded-xl border border-indigo-500/40 flex items-center space-x-2 text-xs shadow-inner">
                      <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="font-bold text-indigo-200 truncate">{item.service}</span>
                    </div>
                  )}

                  <div className="mt-2.5 flex items-baseline space-x-2 bg-slate-900/90 p-3 rounded-xl border border-slate-700/80">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          RX (Escuchar)
                        </span>
                        {isSplit && (
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/20">
                            Repetidor / Split
                          </span>
                        )}
                      </div>
                      <div className="text-xl font-black text-white tracking-tight font-mono mt-0.5">
                        {item.frequencyRx} <span className="text-xs font-normal text-slate-400">MHz</span>
                      </div>
                    </div>

                    {isSplit && (
                      <div className="border-l border-slate-800 pl-3 flex-1">
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                          TX (Transmitir)
                        </span>
                        <div className="text-base font-bold text-blue-300 tracking-tight font-mono mt-0.5">
                          {item.frequencyTx} <span className="text-[10px] font-normal text-slate-400">MHz</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Separated TX / RX Tones (Crucial requirement from prompt!) */}
                <div className="bg-slate-900/50 rounded-xl p-2.5 border border-slate-700/40 text-xs grid grid-cols-2 gap-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Tono RX (Escucha)</span>
                    <span className={`font-medium truncate mt-0.5 ${hasToneRx ? "text-emerald-400 font-bold" : "text-slate-500"}`}>
                      {item.toneRx || "OFF"}
                    </span>
                  </div>
                  <div className="flex flex-col border-l border-slate-800 pl-2">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Tono TX (Salida)</span>
                    <span className={`font-medium truncate mt-0.5 ${hasToneTx ? "text-blue-400 font-bold" : "text-slate-500"}`}>
                      {item.toneTx || "OFF"}
                    </span>
                  </div>
                </div>

                {/* Footer: Category, Power & Signal Report */}
                <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                    <span>{item.category}</span>
                    <span className="text-slate-600">•</span>
                    <span>{item.power}</span>
                  </div>

                  <div className="flex items-center space-x-1 text-[11px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800">
                    <Volume2 className="w-3 h-3 text-indigo-400" />
                    <span className="truncate max-w-[80px]">{item.signalReport.split("-")[0].trim()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal for New / Edit Frequency */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {editingItem ? "Editar Frecuencia" : "Nueva Frecuencia Amateur"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Configura modulación (AM, FM, SSB), frecuencia en MHz y tonos separados de TX/RX
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Row 1: Name & Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Nombre / Identificador <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ej: Repetidor Club Radioafición, Llamada 2m, NOAA WX1..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Categoría / Tipo de Uso
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                  >
                    {STANDARD_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 1.5: De qué es / Servicio Conocido (ISS, NOAA, APRS, etc.) */}
              <div className="bg-gradient-to-r from-indigo-950/60 to-slate-900 p-3.5 rounded-2xl border border-indigo-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <Tag className="w-3.5 h-3.5 text-indigo-400" />
                    <span>¿De qué es esta frecuencia? (Identificación / Servicio)</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Ej: ISS, NOAA WX, APRS, Marina...</span>
                </div>
                <input
                  type="text"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  placeholder="Ej: 🛰️ ISS (Estación Espacial), 📍 APRS Nacional, ⛈️ NOAA Meteorología, 🏢 Club Local..."
                  className="w-full bg-slate-950 border border-indigo-500/40 rounded-xl px-3.5 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 self-center mr-1">Sugerencias rápidas:</span>
                  {[
                    "🛰️ ISS (Estación Espacial Internacional)",
                    "📍 Red APRS (Geolocalización Packet)",
                    "⛈️ NOAA Meteorología (WX)",
                    "✈️ Banda Aérea Emergencia (121.500)",
                    "⛵ Marina Canal 16 (Socorro)",
                    "📻 Radioafición Simplex",
                    "🏢 Radio Club Local",
                    "🛡️ Protección Civil / Emergencias",
                  ].map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setForm({ ...form, service: sug })}
                      className="px-2 py-1 rounded-lg bg-indigo-900/40 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-500/30 text-[10px] font-semibold transition-colors"
                    >
                      {sug.split(" ")[0]} {sug.split(" ")[1]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 2: Mode (AM/FM/SSB...) & Band */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/60">
                <div>
                  <label className="block text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Tipo de Frecuencia / Modo</span>
                    <span className="text-[10px] text-slate-400 font-normal">AM, FM, SSB, DMR...</span>
                  </label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full bg-indigo-950/60 border border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-sm text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none shadow-inner"
                  >
                    {STANDARD_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m === "AM" ? "AM - Amplitud Modulada (Aérea/CB)" : m === "FM" ? "FM - Frecuencia Modulada (VHF/UHF Habitu)" : m === "LSB" ? "LSB - Banda Lateral Inferior (40m/80m)" : m === "USB" ? "USB - Banda Lateral Superior (20m/10m)" : m === "DMR" ? "DMR - Digital Mobile Radio" : m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Banda de Operación
                  </label>
                  <select
                    value={form.band}
                    onChange={(e) => setForm({ ...form, band: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                  >
                    {STANDARD_BANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Frequencies RX & TX with Shift Calculator for Beginners! */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-4 rounded-2xl border border-blue-500/30 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                    📡 Configuración de Frecuencia MHz (Simplex o Repetidor)
                  </span>
                  <div className="flex items-center space-x-1">
                    {[
                      { id: "simplex", label: "Simplex (Directo)" },
                      { id: "+600", label: "+600 kHz" },
                      { id: "-600", label: "-600 kHz" },
                      { id: "-5000", label: "-5 MHz (UHF)" },
                      { id: "custom", label: "Split Personalizado" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleShiftChange(s.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                          form.shiftType === s.id
                            ? "bg-blue-600 text-white shadow-sm"
                            : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Frecuencia RX (Escuchar) <span className="text-xs font-normal text-slate-400">MHz</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.frequencyRx}
                      onChange={(e) => handleRxChange(e.target.value)}
                      placeholder="Ej: 146.52000 o 433.50000"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-base font-mono font-bold text-emerald-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Frecuencia TX (Transmitir) <span className="text-[10px] font-normal text-slate-400">(Opcional)</span>
                    </label>
                    <input
                      type="text"
                      disabled={form.shiftType !== "custom" && form.shiftType !== "simplex"}
                      value={form.frequencyTx}
                      onChange={(e) => setForm({ ...form, frequencyTx: e.target.value })}
                      placeholder={`Ej: ${form.frequencyRx || "146.52000"} (Vacío = Igual a RX)`}
                      className={`w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-base font-mono font-bold ${
                        form.shiftType === "simplex" ? "text-slate-400" : "text-blue-400"
                      } focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      {form.shiftType !== "simplex" && form.shiftType !== "custom" ? (
                        <span className="text-blue-300">⚡ Calculado con desplazamiento {form.shiftType}</span>
                      ) : (
                        <span>💡 Si lo dejas vacío, se asume la misma que RX (Simplex)</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 4: Separated TX and RX Tones (CRITICAL REQUIREMENT FROM PROMPT) */}
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      Tonos de Transmisión (TX) y Recepción (RX) Separados
                    </span>
                  </div>
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full font-semibold">
                    ¡Imprescindible para repetidores!
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* RX Tone */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Tono RX (En Recepción)
                    </label>
                    <select
                      value={form.toneRx}
                      onChange={(e) => setForm({ ...form, toneRx: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                    >
                      {CTCSS_TONES.map((t) => (
                        <option key={t} value={t}>
                          {t === "OFF" ? "🔴 OFF (Sin tono en escucha / Escuchar a todos)" : t}
                        </option>
                      ))}
                    </select>
                    {form.toneRx === "Otro / Custom" && (
                      <input
                        type="text"
                        value={form.customToneRxInput}
                        onChange={(e) => setForm({ ...form, customToneRxInput: e.target.value })}
                        placeholder="Escribe tono personalizado (Ej: 151.4 Hz)..."
                        className="w-full mt-1 bg-slate-900 border border-amber-500/50 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    )}
                  </div>

                  {/* TX Tone */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Tono TX (Para Salir / Abrir Repetidor)
                    </label>
                    <select
                      value={form.toneTx}
                      onChange={(e) => setForm({ ...form, toneTx: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono font-bold text-amber-300"
                    >
                      {CTCSS_TONES.map((t) => (
                        <option key={t} value={t}>
                          {t === "OFF" ? "🔴 OFF (Sin tono en transmisión)" : t === "88.5 Hz CTCSS" ? "⭐ 88.5 Hz CTCSS (Más habitual en repetidores)" : t}
                        </option>
                      ))}
                    </select>
                    {form.toneTx === "Otro / Custom" && (
                      <input
                        type="text"
                        value={form.customToneTxInput}
                        onChange={(e) => setForm({ ...form, customToneTxInput: e.target.value })}
                        placeholder="Escribe tono personalizado TX..."
                        className="w-full mt-1 bg-slate-900 border border-amber-500/50 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Row 5: Power, Favorite & Signal Report */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Potencia Recomendada
                  </label>
                  <select
                    value={form.power}
                    onChange={(e) => setForm({ ...form, power: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium"
                  >
                    <option value="Baja (1W-5W)">🟢 Baja (1W - 5W Portátil)</option>
                    <option value="Media (5W-25W)">🟡 Media (5W - 25W Móvil)</option>
                    <option value="Alta (25W-100W+)">🔴 Alta (25W - 100W+ Base)</option>
                    <option value="QRP (<5W)">⚡ QRP (Muy baja potencia &lt;5W)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Reporte de Señal habitual
                  </label>
                  <input
                    type="text"
                    value={form.signalReport}
                    onChange={(e) => setForm({ ...form, signalReport: e.target.value })}
                    placeholder="Ej: 59+ Fuerte y Clara"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center space-x-3 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 w-full cursor-pointer hover:border-amber-500/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={form.favorite}
                      onChange={(e) => setForm({ ...form, favorite: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700"
                    />
                    <span className="text-xs font-bold text-amber-400">★ Marcar en Favoritos</span>
                  </label>
                </div>
              </div>

              {/* Row 6: Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Notas / Consejos de Operación
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ej: Rueda de aficionados de lunes a viernes a las 20:00 hrs. Antena recomendada direccional si estás lejos..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                ></textarea>
              </div>

              {/* Submit buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
                >
                  {loading ? (
                    <span>Guardando...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>{editingItem ? "Actualizar Frecuencia" : "Guardar Frecuencia"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
