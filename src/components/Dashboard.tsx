"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "./Navbar";
import { FrequencyBook, FrequencyItem } from "./FrequencyBook";
import { RadioManager, RadioProfile } from "./RadioManager";
import { QsoLogbook, QsoItem } from "./QsoLogbook";
import { HamToolsGuide } from "./HamToolsGuide";
import { Radio, Database, Sparkles, BookOpen, ChevronRight, HelpCircle, Shield, Award, RotateCcw } from "lucide-react";

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"frequencies" | "radios" | "qsos" | "tools">("frequencies");
  const [frequencies, setFrequencies] = useState<FrequencyItem[]>([]);
  const [radios, setRadios] = useState<RadioProfile[]>([]);
  const [qsos, setQsos] = useState<QsoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [freqRes, radioRes, qsoRes] = await Promise.all([
        fetch("/api/frequencies"),
        fetch("/api/radios"),
        fetch("/api/qsos"),
      ]);

      if (freqRes.ok) {
        const fData = await freqRes.json();
        setFrequencies(fData);
      }
      if (radioRes.ok) {
        const rData = await radioRes.json();
        setRadios(rData);
      }
      if (qsoRes.ok) {
        const qData = await qsoRes.json();
        setQsos(qData);
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSeedIfEmpty = async () => {
    try {
      await fetch("/api/seed", { method: "POST" });
      fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100 min-w-0 max-w-full overflow-x-hidden">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onRefreshAll={fetchAllData} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 min-w-0 max-w-full overflow-x-hidden">
        {/* Beginner Welcome Banner */}
        {showWelcome && (
          <div className="bg-gradient-to-r from-blue-900/60 via-indigo-900/60 to-purple-900/60 rounded-3xl p-6 border border-blue-500/30 shadow-2xl relative overflow-hidden print:hidden animate-in fade-in duration-300">
            <div className="absolute -right-10 -top-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-3xl">
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-black flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>¡Bienvenido a la Radioafición! 73</span>
                  </span>
                  <span className="text-xs text-slate-400 hidden sm:inline">Guía & Gestión Completa</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Organiza tus Frecuencias, Memorias y Tonos de TX/RX
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Esta aplicación está diseñada especialmente para iniciarse en la radioafición. Aquí podrás registrar cada frecuencia que descubras (con modos <strong>AM, FM, SSB, DMR</strong>), configurar los tonos de recepción y transmisión por separado para repetidores, y programar las memorias de tu radio (como el <strong>Radtel 560</strong> con 250 canales o el <strong>Baofeng UV-5R</strong>), clonando perfiles y descargando archivos CSV listos.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2 w-full lg:w-auto shrink-0">
                {frequencies.length === 0 && (
                  <button
                    onClick={handleSeedIfEmpty}
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-xs shadow-lg shadow-amber-500/30 flex items-center justify-center space-x-2 transform hover:scale-105 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Cargar Datos de Ejemplo (Radtel 560 + Frecuencias)</span>
                  </button>
                )}
                <button
                  onClick={() => setActiveTab("radios")}
                  className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all"
                >
                  <Radio className="w-4 h-4" />
                  <span>Ver Memorias Radtel 560</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowWelcome(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-slate-400 hover:text-white text-xs text-center border border-slate-700/60 transition-colors"
                >
                  Ocultar este mensaje de bienvenida
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content Display */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 animate-bounce">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <p className="text-sm font-semibold text-slate-400">Cargando base de datos y memorias de radio...</p>
          </div>
        ) : (
          <div className="transition-all">
            {activeTab === "frequencies" && (
              <FrequencyBook frequencies={frequencies} onRefresh={fetchAllData} />
            )}
            {activeTab === "radios" && (
              <RadioManager radios={radios} frequencies={frequencies} onRefresh={fetchAllData} />
            )}
            {activeTab === "qsos" && (
              <QsoLogbook qsos={qsos} onRefresh={fetchAllData} />
            )}
            {activeTab === "tools" && (
              <HamToolsGuide />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 mt-12 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Radio className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-400">CQ-Log & Radio Manager — 73 y Buenos Contactos!</span>
          </div>
          <p>
            Diseñado para principiantes y operadores avanzados en Radioafición (AM, FM, SSB, DMR • DCS/CTCSS Separados).
          </p>
        </div>
      </footer>
    </div>
  );
};
