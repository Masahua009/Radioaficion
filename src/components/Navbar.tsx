"use client";

import React from "react";
import { Radio, Database, BookOpen, Compass, RotateCcw, Activity, Award } from "lucide-react";

interface NavbarProps {
  activeTab: "frequencies" | "radios" | "qsos" | "tools";
  setActiveTab: (tab: "frequencies" | "radios" | "qsos" | "tools") => void;
  onRefreshAll: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onRefreshAll }) => {
  const [seeding, setSeeding] = React.useState(false);

  const handleSeed = async () => {
    if (!confirm("¿Deseas recargar / verificar los datos iniciales de ejemplo (Radtel 560 y frecuencias)?")) return;
    setSeeding(true);
    try {
      await fetch("/api/seed", { method: "POST" });
      onRefreshAll();
      alert("¡Datos iniciales verificados y listos!");
    } catch (e) {
      console.error(e);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between py-2.5 lg:h-16 gap-3">
          {/* Logo and Title */}
          <div className="flex items-center justify-between w-full lg:w-auto">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 flex-wrap">
                  <span className="font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent truncate">
                    CQ-Log & Radio Manager
                  </span>
                  <span className="text-[9px] uppercase font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 shrink-0">
                    Amateur
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block truncate">
                  Registro de Frecuencias, Radios y Memorias (AM, FM, SSB, DCS/CTCSS)
                </p>
              </div>
            </div>

            {/* Seed button mobile / top-right */}
            <button
              onClick={handleSeed}
              disabled={seeding}
              title="Cargar datos de ejemplo de Radtel 560 y frecuencias amateur"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-700 transition-colors flex items-center space-x-1 text-xs shrink-0 lg:hidden ml-2"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${seeding ? "animate-spin text-blue-400" : ""}`} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center justify-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/50 w-full lg:w-auto">
            <button
              onClick={() => setActiveTab("frequencies")}
              className={`flex items-center justify-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === "frequencies"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}
            >
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span>Frecuencias</span>
            </button>

            <button
              onClick={() => setActiveTab("radios")}
              className={`flex items-center justify-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === "radios"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Radios & Memorias</span>
            </button>

            <button
              onClick={() => setActiveTab("qsos")}
              className={`flex items-center justify-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === "qsos"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <span>Bitácora QSO</span>
            </button>

            <button
              onClick={() => setActiveTab("tools")}
              className={`flex items-center justify-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex-1 sm:flex-initial whitespace-nowrap ${
                activeTab === "tools"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/60"
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Guía & Herramientas</span>
            </button>
          </nav>

          {/* Seed / Reload Button desktop */}
          <div className="hidden lg:flex items-center space-x-2 shrink-0">
            <button
              onClick={handleSeed}
              disabled={seeding}
              title="Cargar datos de ejemplo de Radtel 560 y frecuencias amateur"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-700 transition-colors flex items-center space-x-1.5 text-xs"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${seeding ? "animate-spin text-blue-400" : ""}`} />
              <span className="text-slate-300">Datos Ejemplo</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
