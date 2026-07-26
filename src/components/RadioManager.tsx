"use client";

import React, { useState, useEffect } from "react";
import { Radio, Copy, Plus, Edit3, Trash2, Download, Printer, Search, ArrowRight, Shield, Zap, Check, X, RefreshCw, Star, Layers, Filter } from "lucide-react";
import { FrequencyItem } from "./FrequencyBook";

export interface ChannelItem {
  id: number;
  radioProfileId: number;
  channelNumber: number;
  frequencyId?: number | null;
  customName: string;
  customFreqRx: string;
  customFreqTx: string;
  customMode: string;
  customToneRx: string;
  customToneTx: string;
  power: string;
  bandwidth: string;
  scanAdd: boolean;
  notes: string;
  effectiveName?: string;
  effectiveFreqRx?: string;
  effectiveFreqTx?: string;
  effectiveMode?: string;
  effectiveToneRx?: string;
  effectiveToneTx?: string;
  linkedFrequencyName?: string | null;
  linkedFrequencyCategory?: string | null;
}

export interface RadioProfile {
  id: number;
  name: string;
  model: string;
  totalMemories: number;
  description: string;
  color: string;
  assignedChannelsCount?: number;
  channels?: ChannelItem[];
}

interface RadioManagerProps {
  radios: RadioProfile[];
  frequencies: FrequencyItem[];
  onRefresh: () => void;
}

const RADIO_COLORS = [
  { label: "Azul Pro", value: "#3B82F6", class: "bg-blue-500 border-blue-400" },
  { label: "Esmeralda", value: "#10B981", class: "bg-emerald-500 border-emerald-400" },
  { label: "Ámbar", value: "#F59E0B", class: "bg-amber-500 border-amber-400" },
  { label: "Púrpura", value: "#8B5CF6", class: "bg-purple-500 border-purple-400" },
  { label: "Rojo Alerta", value: "#EF4444", class: "bg-rose-500 border-rose-400" },
  { label: "Cian Táctico", value: "#06B6D4", class: "bg-cyan-500 border-cyan-400" },
];

export const RadioManager: React.FC<RadioManagerProps> = ({ radios, frequencies, onRefresh }) => {
  const [selectedRadioId, setSelectedRadioId] = useState<number | null>(null);
  const [radioDetails, setRadioDetails] = useState<RadioProfile | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Filters for memory grid
  const [showEmptyChannels, setShowEmptyChannels] = useState(false);
  const [channelSearch, setChannelSearch] = useState("");
  const [jumpToChannel, setJumpToChannel] = useState("");

  // Modals
  const [isRadioModalOpen, setIsRadioModalOpen] = useState(false);
  const [editingRadio, setEditingRadio] = useState<RadioProfile | null>(null);
  const [radioForm, setRadioForm] = useState({
    name: "",
    model: "Radtel RT-560 / Tribanda",
    totalMemories: 250,
    description: "",
    color: "#3B82F6",
  });

  // Duplicate Modal
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [duplicateName, setDuplicateName] = useState("");
  const [duplicateColor, setDuplicateColor] = useState("#10B981");

  // Program Channel Modal
  const [isChannelModalOpen, setIsChannelModalOpen] = useState(false);
  const [targetChannelNum, setTargetChannelNum] = useState<number>(1);
  const [selectedFreqId, setSelectedFreqId] = useState<string>("");
  const [channelForm, setChannelForm] = useState({
    customName: "",
    customFreqRx: "",
    customFreqTx: "",
    customMode: "FM",
    customToneRx: "OFF",
    customToneTx: "OFF",
    power: "High",
    bandwidth: "Wide (25kHz)",
    scanAdd: true,
    notes: "",
  });

  // Auto-fill modal
  const [isAutoFillOpen, setIsAutoFillOpen] = useState(false);
  const [startChannelAuto, setStartChannelAuto] = useState<number>(1);

  // When radios change or selectedRadioId changes, fetch details
  useEffect(() => {
    if (radios.length > 0 && !selectedRadioId) {
      setSelectedRadioId(radios[0].id);
    }
  }, [radios]);

  useEffect(() => {
    if (selectedRadioId) {
      fetchRadioDetails(selectedRadioId);
    } else {
      setRadioDetails(null);
    }
  }, [selectedRadioId]);

  const fetchRadioDetails = async (id: number) => {
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/radios/${id}`);
      if (res.ok) {
        const data = await res.json();
        setRadioDetails(data);
      }
    } catch (err) {
      console.error("Error fetching radio details:", err);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Open create radio
  const openCreateRadio = () => {
    setEditingRadio(null);
    setRadioForm({
      name: "",
      model: "Radtel RT-560 (Tribanda + AM Aviación)",
      totalMemories: 250, // 250 as prompt example
      description: "Perfil de memorias programables para mi equipo.",
      color: "#3B82F6",
    });
    setIsRadioModalOpen(true);
  };

  const openEditRadio = (r: RadioProfile) => {
    setEditingRadio(r);
    setRadioForm({
      name: r.name,
      model: r.model || "Radtel RT-560",
      totalMemories: r.totalMemories || 250,
      description: r.description || "",
      color: r.color || "#3B82F6",
    });
    setIsRadioModalOpen(true);
  };

  const handleSaveRadio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!radioForm.name) return;
    try {
      if (editingRadio) {
        await fetch(`/api/radios/${editingRadio.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(radioForm),
        });
      } else {
        const res = await fetch("/api/radios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(radioForm),
        });
        if (res.ok) {
          const newR = await res.json();
          setSelectedRadioId(newR.id);
        }
      }
      setIsRadioModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRadio = async (id: number, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar el perfil de radio "${name}" y todos sus canales programados?`)) return;
    try {
      await fetch(`/api/radios/${id}`, { method: "DELETE" });
      if (selectedRadioId === id) {
        setSelectedRadioId(radios.find((r) => r.id !== id)?.id || null);
      }
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const openDuplicateModal = () => {
    if (!radioDetails) return;
    setDuplicateName(`${radioDetails.name} (Copia Montaña/Viaje)`);
    setDuplicateColor("#10B981");
    setIsDuplicateModalOpen(true);
  };

  const handleDuplicateRadio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!radioDetails) return;
    try {
      const res = await fetch(`/api/radios/${radioDetails.id}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newName: duplicateName, color: duplicateColor }),
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "¡Copia creada con éxito!");
        setIsDuplicateModalOpen(false);
        onRefresh();
        setSelectedRadioId(data.newRadio.id);
      }
    } catch (err) {
      console.error(err);
      alert("Error al duplicar el radio");
    }
  };

  // Channel programming
  const openProgramChannel = (chNum: number, existingCh?: ChannelItem) => {
    setTargetChannelNum(chNum);
    if (existingCh) {
      setSelectedFreqId(existingCh.frequencyId ? String(existingCh.frequencyId) : "");
      setChannelForm({
        customName: existingCh.customName || "",
        customFreqRx: existingCh.customFreqRx || existingCh.effectiveFreqRx || "",
        customFreqTx: existingCh.customFreqTx || existingCh.effectiveFreqTx || "",
        customMode: existingCh.customMode || existingCh.effectiveMode || "FM",
        customToneRx: existingCh.customToneRx || existingCh.effectiveToneRx || "OFF",
        customToneTx: existingCh.customToneTx || existingCh.effectiveToneTx || "OFF",
        power: existingCh.power || "High",
        bandwidth: existingCh.bandwidth || "Wide (25kHz)",
        scanAdd: existingCh.scanAdd !== undefined ? existingCh.scanAdd : true,
        notes: existingCh.notes || "",
      });
    } else {
      setSelectedFreqId("");
      setChannelForm({
        customName: `CH-${chNum}`,
        customFreqRx: "",
        customFreqTx: "",
        customMode: "FM",
        customToneRx: "OFF",
        customToneTx: "OFF",
        power: "High",
        bandwidth: "Wide (25kHz)",
        scanAdd: true,
        notes: "",
      });
    }
    setIsChannelModalOpen(true);
  };

  const handleQuickAddMemory = () => {
    if (!radioDetails) {
      alert("Por favor selecciona o crea primero un perfil de radio.");
      return;
    }
    const total = radioDetails.totalMemories || 250;
    const usedSlots = new Set(radioDetails.channels?.map((c) => c.channelNumber) || []);
    let nextEmpty = 1;
    for (let i = 1; i <= total; i++) {
      if (!usedSlots.has(i)) {
        nextEmpty = i;
        break;
      }
    }
    openProgramChannel(nextEmpty);
  };

  const handleFreqSelectChange = (freqIdStr: string) => {
    setSelectedFreqId(freqIdStr);
    if (!freqIdStr) return;
    const found = frequencies.find((f) => String(f.id) === freqIdStr);
    if (found) {
      setChannelForm({
        customName: found.name.slice(0, 10).toUpperCase(),
        customFreqRx: found.frequencyRx,
        customFreqTx: found.frequencyTx,
        customMode: found.mode,
        customToneRx: found.toneRx,
        customToneTx: found.toneTx,
        power: found.power.includes("Baja") || found.power.includes("QRP") ? "Low" : "High",
        bandwidth: found.mode === "NFM" ? "Narrow (12.5kHz)" : "Wide (25kHz)",
        scanAdd: true,
        notes: found.notes || "",
      });
    }
  };

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRadioId) return;
    try {
      const finalFreqTx = (channelForm.customFreqTx && channelForm.customFreqTx.trim() !== "") ? channelForm.customFreqTx : channelForm.customFreqRx;
      const payload = {
        channelNumber: targetChannelNum,
        frequencyId: selectedFreqId ? parseInt(selectedFreqId, 10) : null,
        ...channelForm,
        customFreqTx: finalFreqTx,
      };

      await fetch(`/api/radios/${selectedRadioId}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setIsChannelModalOpen(false);
      fetchRadioDetails(selectedRadioId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearChannel = async (chId: number, chNum: number) => {
    if (!confirm(`¿Deseas vaciar la memoria del Canal ${chNum}?`)) return;
    try {
      await fetch(`/api/radios/${selectedRadioId}/channels/${chId}`, { method: "DELETE" });
      if (selectedRadioId) fetchRadioDetails(selectedRadioId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAutoFillFavorites = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRadioId) return;
    try {
      const res = await fetch(`/api/radios/${selectedRadioId}/channels/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auto_fill_favorites", startChannel: startChannelAuto }),
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "¡Auto-asignación completada!");
        setIsAutoFillOpen(false);
        fetchRadioDetails(selectedRadioId);
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || "Error en auto-asignación");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Export CHIRP / Radtel CSV
  const handleExportCSV = () => {
    if (!radioDetails || !radioDetails.channels) return;
    const total = radioDetails.totalMemories || 250;
    const mapChannels = new Map(radioDetails.channels.map((ch) => [ch.channelNumber, ch]));

    // We build a CHIRP/Radtel compatible CSV header
    let csvContent = "Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,RxDtcsCode,Mode,Power,Scan,Comment\n";

    for (let i = 1; i <= total; i++) {
      const ch = mapChannels.get(i);
      if (!ch) {
        // Empty channel row for complete Radtel 250 memory dump if needed, or skip. Let's only output programmed or empty formatted
        continue;
      }

      const loc = i;
      const name = `"${(ch.customName || ch.effectiveName || "").replace(/"/g, '""')}"`;
      const freqRxVal = parseFloat(ch.customFreqRx || ch.effectiveFreqRx || "0");
      const freqTxVal = parseFloat(ch.customFreqTx || ch.effectiveFreqTx || "0");
      const mode = ch.customMode || ch.effectiveMode || "FM";
      const power = ch.power || "High";
      const scan = ch.scanAdd ? "S" : "";
      const comment = `"${(ch.notes || "").replace(/"/g, '""')}"`;

      // Calculate Duplex & Offset
      let duplex = "";
      let offset = "0.00000";
      if (freqTxVal > freqRxVal) {
        duplex = "+";
        offset = (freqTxVal - freqRxVal).toFixed(5);
      } else if (freqTxVal < freqRxVal) {
        duplex = "-";
        offset = (freqRxVal - freqTxVal).toFixed(5);
      }

      // Calculate Tone fields
      const toneRxStr = ch.customToneRx || ch.effectiveToneRx || "OFF";
      const toneTxStr = ch.customToneTx || ch.effectiveToneTx || "OFF";

      let toneMode = "";
      let rToneFreq = "88.5";
      let cToneFreq = "88.5";
      let dtcsCode = "023";
      let rxDtcsCode = "023";

      const extractHz = (str: string) => {
        const match = str.match(/([0-9.]+)\s*Hz/i);
        return match ? match[1] : "88.5";
      };
      const extractDcs = (str: string) => {
        const match = str.match(/D([0-9]+)[NNI]/i);
        return match ? match[1] : "023";
      };

      if (toneTxStr.includes("CTCSS") && toneRxStr.includes("CTCSS")) {
        toneMode = "TSQL"; // TX and RX CTCSS
        cToneFreq = extractHz(toneTxStr);
        rToneFreq = extractHz(toneRxStr);
      } else if (toneTxStr.includes("CTCSS") && (toneRxStr === "OFF" || !toneRxStr)) {
        toneMode = "Tone"; // TX only CTCSS
        cToneFreq = extractHz(toneTxStr);
      } else if (toneTxStr.includes("DCS") || toneRxStr.includes("DCS")) {
        toneMode = "DTCS";
        dtcsCode = extractDcs(toneTxStr !== "OFF" ? toneTxStr : toneRxStr);
        rxDtcsCode = extractDcs(toneRxStr !== "OFF" ? toneRxStr : toneTxStr);
      }

      csvContent += `${loc},${name},${freqRxVal.toFixed(6)},${duplex},${offset},${toneMode},${rToneFreq},${cToneFreq},${dtcsCode},${rxDtcsCode},${mode},${power},${scan},${comment}\n`;
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${radioDetails.name.replace(/\s+/g, "_")}_Memories_CHIRP.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Printable pocket table
  const handlePrintTable = () => {
    window.print();
  };

  // Build the channels display array (1 up to totalMemories)
  const allChannelsMap = new Map((radioDetails?.channels || []).map((c) => [c.channelNumber, c]));
  const totalSlots = radioDetails?.totalMemories || 250;

  let slotsToRender: { chNum: number; data?: ChannelItem }[] = [];
  for (let i = 1; i <= totalSlots; i++) {
    const existing = allChannelsMap.get(i);
    if (!showEmptyChannels && !existing) {
      // If hiding empty and this slot is empty, skip unless user searched specifically for this number
      if (jumpToChannel && parseInt(jumpToChannel, 10) === i) {
        // include
      } else {
        continue;
      }
    }

    // Filter by search
    if (channelSearch) {
      const q = channelSearch.toLowerCase();
      const matchNum = String(i).includes(q);
      const nameStr = existing?.customName || existing?.effectiveName || "";
      const matchName = nameStr.toLowerCase().includes(q);
      const matchFreq = (existing?.customFreqRx || "").includes(q) || (existing?.customFreqTx || "").includes(q);
      const matchNotes = (existing?.notes || "").toLowerCase().includes(q);
      if (!matchNum && !matchName && !matchFreq && !matchNotes) continue;
    }

    slotsToRender.push({ chNum: i, data: existing });
  }

  return (
    <div className="space-y-6 min-w-0 max-w-full overflow-hidden">
      {/* Top Bar: Radio Selector & Actions */}
      <div className="bg-slate-800/90 rounded-3xl p-4 sm:p-5 border border-slate-700 shadow-xl print:hidden min-w-0 max-w-full">
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 min-w-0 max-w-full">
          {/* Radio Pills Selector */}
          <div className="flex items-center space-x-2 overflow-x-auto w-full xl:w-auto pb-2 xl:pb-0 max-w-full scrollbar-none">
            {radios.map((r) => {
              const isSelected = r.id === selectedRadioId;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRadioId(r.id)}
                  className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border shrink-0 ${
                    isSelected
                      ? "bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-600/30 scale-105"
                      : "bg-slate-900/80 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shadow-sm"
                    style={{ backgroundColor: r.color || "#3B82F6" }}
                  ></span>
                  <span>{r.name}</span>
                  <span className="text-[10px] bg-black/30 px-1.5 py-0.5 rounded-full text-slate-300">
                    {r.assignedChannelsCount || 0}/{r.totalMemories || 250} CH
                  </span>
                </button>
              );
            })}

            {/* Create New Radio Button */}
            <button
              onClick={openCreateRadio}
              className="flex items-center space-x-1 px-3 py-2.5 rounded-2xl bg-slate-900 text-blue-400 border border-blue-500/30 hover:bg-blue-600/10 hover:border-blue-500 text-xs font-bold transition-all shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Nuevo Radio</span>
            </button>
          </div>

          {/* Actions for Selected Radio */}
          {radioDetails && (
            <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-start xl:justify-end max-w-full">
              {/* Duplicate / Clone Button (Fulfills prompt: generar varias copias que pueda renombrar) */}
              <button
                onClick={openDuplicateModal}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                title="Clonar este perfil y todas sus 250 memorias a un nuevo radio"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicar y Renombrar</span>
              </button>

              {/* Auto Fill Favorites */}
              <button
                onClick={() => setIsAutoFillOpen(true)}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 text-xs font-bold transition-all"
                title="Autocompletar canales con tus frecuencias favoritas"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Auto-Asignar Favoritas</span>
              </button>

              {/* Export CHIRP CSV */}
              <button
                onClick={handleExportCSV}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-600 text-xs font-bold transition-all shrink-0"
                title="Descargar archivo CSV compatible con CHIRP o software de programación Radtel/Baofeng"
              >
                <Download className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Exportar CSV</span>
              </button>

              {/* Agregar Frecuencia / Memoria al Radio */}
              <button
                onClick={handleQuickAddMemory}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-all shrink-0"
                title="Programar nueva frecuencia en el siguiente canal disponible"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                <span>Agregar Frecuencia</span>
              </button>

              {/* Print Cheat Sheet */}
              <button
                onClick={handlePrintTable}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-bold transition-all"
                title="Imprimir tabla rápida de bolsillo"
              >
                <Printer className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Edit Radio */}
              <button
                onClick={() => openEditRadio(radioDetails)}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs transition-colors"
                title="Editar nombre, modelo o capacidad de memorias"
              >
                <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
              </button>

              {/* Delete Radio */}
              {radios.length > 1 && (
                <button
                  onClick={() => handleDeleteRadio(radioDetails.id, radioDetails.name)}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 text-xs transition-colors"
                  title="Eliminar este radio"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Selected Radio Details Summary */}
        {radioDetails && (
          <div className="mt-4 pt-4 border-t border-slate-700/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md font-black text-base"
                style={{ backgroundColor: radioDetails.color || "#3B82F6" }}
              >
                CH
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="font-extrabold text-white text-lg">{radioDetails.name}</h2>
                  <span className="text-xs bg-slate-900 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700 font-mono">
                    {radioDetails.model}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {radioDetails.description || `Configuración de memorias (Capacidad total: ${radioDetails.totalMemories} canales)`}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 bg-slate-950 px-4 py-2 rounded-2xl border border-slate-800">
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Capacidad Total</span>
                <span className="text-base font-black text-blue-400 font-mono">
                  {radioDetails.totalMemories} Memorias
                </span>
              </div>
              <div className="border-l border-slate-800 pl-4 text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Canales Programados</span>
                <span className="text-base font-black text-emerald-400 font-mono">
                  {radioDetails.channels?.length || 0} CH
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Memory Grid Controls: Search, Filter empty, Jump to Channel */}
      {radioDetails && (
        <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-1 items-center space-x-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={channelSearch}
                onChange={(e) => setChannelSearch(e.target.value)}
                placeholder="Buscar canal por nombre, MHz o CH#..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Jump to channel */}
            <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5">
              <span className="text-xs font-bold text-slate-400 uppercase">Ir a CH:</span>
              <input
                type="number"
                min="1"
                max={radioDetails.totalMemories}
                value={jumpToChannel}
                onChange={(e) => setJumpToChannel(e.target.value)}
                placeholder="Ej: 50"
                className="w-16 bg-transparent text-xs font-bold font-mono text-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 justify-end">
            <label className="flex items-center space-x-2 cursor-pointer bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors">
              <input
                type="checkbox"
                checked={showEmptyChannels}
                onChange={(e) => setShowEmptyChannels(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 bg-slate-950 border-slate-700 focus:ring-blue-500"
              />
              <span className="text-xs font-bold text-slate-300">
                Ver los {radioDetails.totalMemories} canales (Incluso Vacíos)
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Printable Cheat Sheet Title */}
      <div className="hidden print:block text-black">
        <h1 className="text-2xl font-bold">Guía de Canales de Memoria: {radioDetails?.name}</h1>
        <p className="text-sm text-gray-600">Modelo: {radioDetails?.model} - Total Canales: {radioDetails?.totalMemories}</p>
        <hr className="my-3 border-gray-400" />
      </div>

      {/* Memory Channels Table / Cards */}
      {loadingDetails ? (
        <div className="bg-slate-800/40 rounded-3xl p-16 text-center border border-slate-800 text-slate-400 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
          <p className="text-sm font-semibold">Cargando memorias del radio...</p>
        </div>
      ) : !radioDetails ? (
        <div className="bg-slate-800/40 rounded-3xl p-16 text-center border border-slate-800 text-slate-400">
          Selecciona o crea un perfil de radio para empezar.
        </div>
      ) : slotsToRender.length === 0 ? (
        <div className="bg-slate-800/40 rounded-3xl p-12 text-center border border-slate-800 flex flex-col items-center justify-center space-y-4 print:hidden">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-slate-500">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No hay canales programados visibles</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Activa "Ver los {radioDetails.totalMemories} canales" para ver los espacios vacíos y empezar a programar (como en el Canal 1 o el Canal 50).
            </p>
          </div>
          <button
            onClick={() => setShowEmptyChannels(true)}
            className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-xs transition-colors"
          >
            Ver Canales Vacíos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {slotsToRender.map(({ chNum, data }) => {
            const isProgrammed = Boolean(data);
            const isSplit = isProgrammed && data?.customFreqRx !== data?.customFreqTx && data?.customFreqTx;
            const hasToneRx = isProgrammed && data?.customToneRx && data?.customToneRx !== "OFF";
            const hasToneTx = isProgrammed && data?.customToneTx && data?.customToneTx !== "OFF";

            return (
              <div
                key={chNum}
                onClick={() => openProgramChannel(chNum, data)}
                className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between relative ${
                  isProgrammed
                    ? "bg-slate-800/90 hover:bg-slate-800 border-slate-700/80 hover:border-blue-500/60 shadow-md group"
                    : "bg-slate-900/40 hover:bg-slate-900/70 border-slate-800/80 hover:border-slate-700 border-dashed text-slate-500"
                }`}
              >
                {/* Top Badge: CH Number & Mode / Empty indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-xl font-mono shadow-inner ${
                        isProgrammed
                          ? "bg-blue-600 text-white border border-blue-400"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      CH-{String(chNum).padStart(3, "0")}
                    </span>

                    {data && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-indigo-300 border border-indigo-500/30">
                        {data.customMode || "FM"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1">
                    {data ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (data?.id) handleClearChannel(data.id, chNum);
                        }}
                        title="Vaciar memoria de este canal"
                        className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100 print:hidden"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        Vacío / Disponible
                      </span>
                    )}
                  </div>
                </div>

                {/* Center: Name and Frequency */}
                <div className="mt-3">
                  {data ? (
                    <>
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-white text-sm truncate tracking-tight group-hover:text-blue-400 transition-colors">
                          {data.customName || `CANAL ${chNum}`}
                        </h4>
                        {data.linkedFrequencyName && (
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.2 rounded truncate max-w-[100px]">
                            🔗 {data.linkedFrequencyName}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 bg-slate-950/80 p-2.5 rounded-xl border border-slate-700/60 font-mono">
                        <div className="flex items-baseline justify-between text-white">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">RX MHz</span>
                            <span className="text-base font-black text-emerald-400 tracking-tight">
                              {data.customFreqRx}
                            </span>
                          </div>

                          {isSplit && (
                            <div className="text-right border-l border-slate-800 pl-2">
                              <span className="text-[9px] font-bold text-slate-400 block uppercase">TX MHz (Split)</span>
                              <span className="text-sm font-bold text-blue-300">{data.customFreqTx}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-4 text-center">
                      <p className="text-xs text-slate-500 font-medium">Pulsa para programar canal {chNum}</p>
                      <span className="inline-block mt-1 text-[10px] text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        + Asignar Frecuencia
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom: Separated Tones & Power */}
                {data && (
                  <div className="mt-3 pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center space-x-2 truncate">
                      <span className={hasToneRx ? "text-amber-300 font-mono font-bold" : "text-slate-500"}>
                        RX: {hasToneRx ? data.customToneRx.split(" ")[0] : "OFF"}
                      </span>
                      <span className="text-slate-600">/</span>
                      <span className={hasToneTx ? "text-blue-300 font-mono font-bold" : "text-slate-500"}>
                        TX: {hasToneTx ? data.customToneTx.split(" ")[0] : "OFF"}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <span
                        className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${
                          data.power === "High"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {data.power === "High" ? "HIGH" : "LOW"}
                      </span>
                      {data.scanAdd && (
                        <span className="text-[9px] text-blue-400 font-bold bg-blue-500/10 px-1 rounded border border-blue-500/20">
                          SCAN
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create / Edit Radio Profile */}
      {isRadioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-white text-base">
                {editingRadio ? "Editar Configuración de Radio" : "Nuevo Perfil de Radio"}
              </h3>
              <button onClick={() => setIsRadioModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRadio} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Nombre del Perfil <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={radioForm.name}
                  onChange={(e) => setRadioForm({ ...radioForm, name: e.target.value })}
                  placeholder="Ej: Radtel 560 - Viaje Montaña, Baofeng UV-5R Club..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Modelo / Equipo
                  </label>
                  <input
                    type="text"
                    value={radioForm.model}
                    onChange={(e) => setRadioForm({ ...radioForm, model: e.target.value })}
                    placeholder="Ej: Radtel RT-560"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">
                    Capacidad de Memorias <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="5000"
                    value={radioForm.totalMemories}
                    onChange={(e) => setRadioForm({ ...radioForm, totalMemories: parseInt(e.target.value) || 250 })}
                    className="w-full bg-slate-950 border border-blue-500/50 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-blue-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Ej: 250 para Radtel 560, 128 Baofeng</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Color Distintivo
                </label>
                <div className="flex items-center space-x-2">
                  {RADIO_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setRadioForm({ ...radioForm, color: c.value })}
                      className={`w-8 h-8 rounded-xl transition-all flex items-center justify-center border-2 ${
                        radioForm.color === c.value ? "scale-110 border-white shadow-md" : "border-transparent opacity-70"
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    >
                      {radioForm.color === c.value && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Descripción / Uso previsto
                </label>
                <textarea
                  rows={2}
                  value={radioForm.description}
                  onChange={(e) => setRadioForm({ ...radioForm, description: e.target.value })}
                  placeholder="Ej: Configuración especial para rescate y acampada con amigos."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsRadioModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30"
                >
                  {editingRadio ? "Actualizar Radio" : "Crear Radio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Duplicate Radio Profile */}
      {isDuplicateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-emerald-500/50 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-900/60 to-slate-800 px-6 py-4 border-b border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Copy className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">Duplicar & Renombrar Radio</h3>
              </div>
              <button onClick={() => setIsDuplicateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDuplicateRadio} className="p-6 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                Vas a generar una copia exacta de <strong>"{radioDetails?.name}"</strong> con todos sus canales de memoria clonados para que puedas personalizarla sin alterar el original.
              </p>

              <div>
                <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
                  Nuevo Nombre de la Copia <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={duplicateName}
                  onChange={(e) => setDuplicateName(e.target.value)}
                  placeholder="Ej: Radtel 560 - Respaldo Emergencias"
                  className="w-full bg-slate-950 border border-emerald-500/50 rounded-xl px-3.5 py-2.5 text-sm text-white font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Color para distinguir esta copia
                </label>
                <div className="flex items-center space-x-2">
                  {RADIO_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setDuplicateColor(c.value)}
                      className={`w-8 h-8 rounded-xl transition-all flex items-center justify-center border-2 ${
                        duplicateColor === c.value ? "scale-110 border-white shadow-md" : "border-transparent opacity-70"
                      }`}
                      style={{ backgroundColor: c.value }}
                    >
                      {duplicateColor === c.value && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsDuplicateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5"
                >
                  <Copy className="w-4 h-4" />
                  <span>Crear Copia Ahora</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Program Memory Slot (CH-001, CH-050...) */}
      {isChannelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-blue-500/40 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 font-mono font-black text-white flex items-center justify-center text-base shadow">
                  CH-{String(targetChannelNum).padStart(3, "0")}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    Programar Memoria: Canal {targetChannelNum}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Asigna una frecuencia de tu directorio o ingresa valores personalizados
                  </p>
                </div>
              </div>
              <button onClick={() => setIsChannelModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChannel} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Select from existing frequencies */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-blue-500/30">
                <label className="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>⚡ Opción Rápida: Elegir del Libro de Frecuencias</span>
                  <span className="text-[10px] text-slate-400 font-normal">Sincroniza nombre, MHz y tonos</span>
                </label>
                <select
                  value={selectedFreqId}
                  onChange={(e) => handleFreqSelectChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                >
                  <option value="">-- Ingresar datos manualmente / Personalizado --</option>
                  {frequencies.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.favorite ? "★ " : ""} {f.name} ({f.frequencyRx} MHz - {f.mode}) {f.toneTx !== "OFF" ? `[Tono: ${f.toneTx}]` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Channel number override & Screen Name */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Número Canal
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={radioDetails?.totalMemories || 250}
                    value={targetChannelNum}
                    onChange={(e) => setTargetChannelNum(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-amber-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Nombre en Pantalla <span className="text-[10px] font-normal text-slate-400">(Max 10 letras)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={12}
                    required
                    value={channelForm.customName}
                    onChange={(e) => setChannelForm({ ...channelForm, customName: e.target.value.toUpperCase() })}
                    placeholder="Ej: REPCLUB, NOAA1..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono font-bold text-white focus:ring-2 focus:ring-blue-500 focus:outline-none uppercase"
                  />
                </div>
              </div>

              {/* Frequencies RX / TX */}
              <div className="grid grid-cols-2 gap-3 bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/60 font-mono">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-400 uppercase mb-1">
                    RX MHz (Recepción)
                  </label>
                  <input
                    type="text"
                    required
                    value={channelForm.customFreqRx}
                    onChange={(e) => setChannelForm({ ...channelForm, customFreqRx: e.target.value })}
                    placeholder="Ej: 146.52000 o 433.50000"
                    className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-1.5 text-sm font-bold text-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-blue-400 uppercase mb-1">
                    TX MHz <span className="text-[9px] font-normal text-slate-400">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={channelForm.customFreqTx}
                    onChange={(e) => setChannelForm({ ...channelForm, customFreqTx: e.target.value })}
                    placeholder={`Ej: ${channelForm.customFreqRx || "146.52000"} (Vacío = Igual a RX)`}
                    className="w-full bg-slate-950 border border-blue-500/40 rounded-xl px-3 py-1.5 text-sm font-bold text-blue-300 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">💡 Vacío = Simplex (asume misma que RX)</p>
                </div>
              </div>

              {/* Modulation & Bandwidth */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Modo / Modulación
                  </label>
                  <select
                    value={channelForm.customMode}
                    onChange={(e) => setChannelForm({ ...channelForm, customMode: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold"
                  >
                    <option value="FM">FM (Habitual VHF/UHF)</option>
                    <option value="NFM">NFM (Banda Estrecha / PMR)</option>
                    <option value="AM">AM (Aviación / CB)</option>
                    <option value="LSB">LSB (HF 40m/80m)</option>
                    <option value="USB">USB (HF 20m/10m)</option>
                    <option value="DMR">DMR (Digital)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Ancho de Banda
                  </label>
                  <select
                    value={channelForm.bandwidth}
                    onChange={(e) => setChannelForm({ ...channelForm, bandwidth: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-medium"
                  >
                    <option value="Wide (25kHz)">Wide - Ancha (25 kHz estándar)</option>
                    <option value="Narrow (12.5kHz)">Narrow - Estrecha (12.5 kHz)</option>
                  </select>
                </div>
              </div>

              {/* Tones TX / RX */}
              <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-amber-500/30">
                <div>
                  <label className="block text-[11px] font-bold text-amber-300 uppercase mb-1">
                    Tono RX (Escucha)
                  </label>
                  <input
                    type="text"
                    value={channelForm.customToneRx}
                    onChange={(e) => setChannelForm({ ...channelForm, customToneRx: e.target.value })}
                    placeholder="OFF o 88.5 Hz"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-amber-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-400 uppercase mb-1">
                    Tono TX (Para Salir)
                  </label>
                  <input
                    type="text"
                    value={channelForm.customToneTx}
                    onChange={(e) => setChannelForm({ ...channelForm, customToneTx: e.target.value })}
                    placeholder="OFF o 88.5 Hz"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Power & Scan */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Potencia en Radio
                  </label>
                  <select
                    value={channelForm.power}
                    onChange={(e) => setChannelForm({ ...channelForm, power: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold"
                  >
                    <option value="High">🔴 HIGH (Alta - Máximo alcance)</option>
                    <option value="Med">🟡 MED (Media)</option>
                    <option value="Low">🟢 LOW (Baja - Ahorro batería / Repetidor cercano)</option>
                  </select>
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center space-x-2.5 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 w-full cursor-pointer hover:border-blue-500/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={channelForm.scanAdd}
                      onChange={(e) => setChannelForm({ ...channelForm, scanAdd: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700 focus:ring-blue-500"
                    />
                    <span className="text-xs font-bold text-blue-300">⚡ Incluir en Escaneo (Scan)</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsChannelModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30"
                >
                  Guardar en Canal {targetChannelNum}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Auto Fill Favorites */}
      {isAutoFillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-amber-500/50 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-amber-900/60 to-slate-800 px-6 py-4 border-b border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="font-bold text-white text-base">Auto-Asignar Favoritas</h3>
              </div>
              <button onClick={() => setIsAutoFillOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAutoFillFavorites} className="p-6 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                Esta herramienta tomará todas tus frecuencias marcadas como <strong>★ Favoritas</strong> y las programará automáticamente en los canales de tu <strong>{radioDetails?.name}</strong> en orden numérico.
              </p>

              <div>
                <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
                  Canal de Inicio <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max={radioDetails?.totalMemories || 250}
                  required
                  value={startChannelAuto}
                  onChange={(e) => setStartChannelAuto(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-amber-500/50 rounded-xl px-3.5 py-2 text-base font-mono font-bold text-amber-400 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Ej: 1 para empezar en el canal 1, o 50 para empezar desde el canal 50.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAutoFillOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-sm shadow-lg shadow-amber-600/30 flex items-center space-x-1.5"
                >
                  <Zap className="w-4 h-4" />
                  <span>Programar Ahora</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
