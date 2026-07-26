"use client";

import React, { useState } from "react";
import { Compass, Calculator, Radio, Volume2, HelpCircle, Shield, Wifi, Award, ArrowRight } from "lucide-react";

export const HamToolsGuide: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<"bandplan" | "phonetic" | "qcodes" | "antenna" | "satellites">("bandplan");

  // Antenna calculator state
  const [antennaFreq, setAntennaFreq] = useState("146.520");

  const calcWavelength = (mhzStr: string) => {
    const f = parseFloat(mhzStr) || 146.52;
    const fullWaveM = 300 / f;
    const halfWaveM = (300 / f) * 0.475; // Con factor de velocidad típico del dipolo
    const quarterWaveM = (300 / f) * 0.2375;
    return {
      full: fullWaveM.toFixed(2),
      halfM: halfWaveM.toFixed(2),
      halfCm: (halfWaveM * 100).toFixed(1),
      quarterM: quarterWaveM.toFixed(2),
      quarterCm: (quarterWaveM * 100).toFixed(1),
    };
  };

  const antRes = calcWavelength(antennaFreq);

  return (
    <div className="space-y-6">
      {/* Sub-tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-800/80 p-2 rounded-2xl border border-slate-700/60 shadow-md">
        <button
          onClick={() => setActiveSubTab("bandplan")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSubTab === "bandplan"
              ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
              : "text-slate-300 hover:text-white hover:bg-slate-700/60"
          }`}
        >
          <Wifi className="w-4 h-4" />
          <span>Plan de Bandas & Repetidores</span>
        </button>

        <button
          onClick={() => setActiveSubTab("phonetic")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSubTab === "phonetic"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-300 hover:text-white hover:bg-slate-700/60"
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Alfabeto Fonético OTAN</span>
        </button>

        <button
          onClick={() => setActiveSubTab("qcodes")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSubTab === "qcodes"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
              : "text-slate-300 hover:text-white hover:bg-slate-700/60"
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Códigos Q Básicos</span>
        </button>

        <button
          onClick={() => setActiveSubTab("antenna")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSubTab === "antenna"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "text-slate-300 hover:text-white hover:bg-slate-700/60"
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculadora de Antenas</span>
        </button>

        <button
          onClick={() => setActiveSubTab("satellites")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSubTab === "satellites"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "text-slate-300 hover:text-white hover:bg-slate-700/60"
          }`}
        >
          <Radio className="w-4 h-4 text-indigo-300" />
          <span>Frecuencias Célebres (ISS, NOAA...)</span>
        </button>
      </div>

      {/* 1. Band Plan & Repeater Guide */}
      {activeSubTab === "bandplan" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-amber-900/40 to-slate-800 p-6 rounded-3xl border border-amber-500/30">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Compass className="w-5 h-5 text-amber-400" />
              <span>Guía de Bandas y Desplazamientos de Repetidores para Principiantes</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              En radioafición cada banda tiene sus reglas de modulación (AM, FM, SSB) y desplazamientos estándar de transmisión (Offset/Shift) para poder utilizar repetidores sin causar interferencias.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 2m VHF */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-blue-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-blue-400 bg-blue-500/10 px-3 py-1 rounded-xl border border-blue-500/20">
                  Banda 2 Metros (VHF)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">144 - 148 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Modos habituales:</strong> FM, DMR, C4FM, SSB, CW</li>
                <li><strong>Llamada Simplex:</strong> <span className="font-mono text-emerald-400 font-bold">146.520 MHz</span> (USA/Latam) o 145.500 MHz (Europa)</li>
                <li><strong>Desplazamiento Repetidor:</strong> <span className="font-mono text-amber-300 font-bold">±600 kHz (0.6 MHz)</span></li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ <em>Ejemplo:</em> Si escuchas el repetidor en 147.030 MHz, tu radio transmite en 147.630 (+600).
                </li>
              </ul>
            </div>

            {/* 70cm UHF */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-emerald-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/20">
                  Banda 70 Centímetros (UHF)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">420 - 450 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Modos habituales:</strong> FM, DMR, D-STAR, Satélite</li>
                <li><strong>Llamada Simplex:</strong> <span className="font-mono text-emerald-400 font-bold">432.100 MHz</span> o 446.000 MHz</li>
                <li><strong>Desplazamiento Repetidor:</strong> <span className="font-mono text-amber-300 font-bold">-5 MHz (-5.000 MHz)</span></li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ <em>Ejemplo:</em> Repetidor en 438.800 MHz, tu radio transmite en 433.800 (-5 MHz).
                </li>
              </ul>
            </div>

            {/* Airband AM */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-amber-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                  Banda Aérea (Aviación)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">118 - 136 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Modo obligatorio:</strong> <span className="font-bold text-amber-300">AM (Amplitud Modulada)</span></li>
                <li><strong>Uso permitido:</strong> Solo Radioescucha (SWL) para civiles.</li>
                <li><strong>Emergencia Aérea:</strong> <span className="font-mono text-rose-400 font-bold">121.500 MHz AM</span></li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ Radios como el <strong>Radtel 560</strong> permiten recibir esta banda en AM con excelente calidad.
                </li>
              </ul>
            </div>

            {/* PMR446 */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-purple-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-purple-300 bg-purple-500/10 px-3 py-1 rounded-xl border border-purple-500/20">
                  PMR446 (Uso Libre)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">446.0 - 446.2 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Modo habitual:</strong> NFM (FM Banda Estrecha 12.5kHz)</li>
                <li><strong>Potencia legal:</strong> 0.5W (QRP / Low)</li>
                <li><strong>Canal 1:</strong> <span className="font-mono text-purple-300 font-bold">446.00625 MHz</span></li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ Ideal para comunicarse en excursiones o campamentos con walkies comerciales sin licencia.
                </li>
              </ul>
            </div>

            {/* CB 11m */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-cyan-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-cyan-300 bg-cyan-500/10 px-3 py-1 rounded-xl border border-cyan-500/20">
                  CB (Banda Ciudadana 11m)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">26.965 - 27.405 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Modos habituales:</strong> AM, FM y LSB/USB en DX</li>
                <li><strong>Canal 19 (Carretera):</strong> <span className="font-mono text-cyan-300 font-bold">27.185 MHz AM/FM</span></li>
                <li><strong>Canal 9 (Emergencias):</strong> <span className="font-mono text-rose-400 font-bold">27.065 MHz</span></li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ Tradicional banda de 40 canales utilizada por camioneros y viajeros en carretera.
                </li>
              </ul>
            </div>

            {/* HF 40m & 20m */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-rose-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-rose-300 bg-rose-500/10 px-3 py-1 rounded-xl border border-rose-500/20">
                  Banda 40m & 20m (HF DX)
                </span>
                <span className="text-xs font-mono text-slate-400 font-bold">7 MHz y 14 MHz</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><strong>Regla de oro SSB:</strong> LSB por debajo de 10 MHz (40m, 80m). USB por encima de 10 MHz (20m, 15m, 10m).</li>
                <li><strong>Alcance:</strong> Regional de día en 40m, mundial por onda de cielo (DX) en 20m.</li>
                <li className="text-[11px] text-slate-400 pt-1 border-t border-slate-700">
                  ⚡ Requiere antenas más largas (dipolos, hilos largos) y equipos de HF dedicados.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 2. Phonetic Alphabet */}
      {activeSubTab === "phonetic" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-blue-900/40 to-slate-800 p-6 rounded-3xl border border-blue-500/30">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-blue-400" />
              <span>Alfabeto Fonético OTAN / ICAO</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              En radioafición es fundamental deletrear tu indicativo de llamada usando palabras universales para evitar confusiones por ruido o acentos. Ejemplo: <strong>XE1ABC</strong> se dice <em>"X-ray Echo Uno Alpha Bravo Charlie"</em>.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { l: "A", word: "Alpha", pron: "AL-fa" },
              { l: "B", word: "Bravo", pron: "BRA-vo" },
              { l: "C", word: "Charlie", pron: "CHAR-li" },
              { l: "D", word: "Delta", pron: "DEL-ta" },
              { l: "E", word: "Echo", pron: "E-co" },
              { l: "F", word: "Foxtrot", pron: "FOX-trot" },
              { l: "G", word: "Golf", pron: "GOLF" },
              { l: "H", word: "Hotel", pron: "ho-TEL" },
              { l: "I", word: "India", pron: "IN-di-a" },
              { l: "J", word: "Juliet", pron: "JU-li-et" },
              { l: "K", word: "Kilo", pron: "KI-lo" },
              { l: "L", word: "Lima", pron: "LI-ma" },
              { l: "M", word: "Mike", pron: "MAIK" },
              { l: "N", word: "November", pron: "no-VEM-ber" },
              { l: "O", word: "Oscar", pron: "OS-car" },
              { l: "P", word: "Papa", pron: "pa-PA" },
              { l: "Q", word: "Quebec", pron: "ke-BEC" },
              { l: "R", word: "Romeo", pron: "RO-me-o" },
              { l: "S", word: "Sierra", pron: "si-E-ra" },
              { l: "T", word: "Tango", pron: "TAN-go" },
              { l: "U", word: "Uniform", pron: "YU-ni-form" },
              { l: "V", word: "Victor", pron: "VIC-tor" },
              { l: "W", word: "Whiskey", pron: "UIS-ki" },
              { l: "X", word: "X-ray", pron: "EX-rei" },
              { l: "Y", word: "Yankee", pron: "IAN-ki" },
              { l: "Z", word: "Zulu", pron: "ZU-lu" },
            ].map((item) => (
              <div key={item.l} className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/80 hover:border-blue-500/50 transition-colors">
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-black text-blue-400 font-mono">{item.l}</span>
                  <span className="text-[10px] text-slate-500 uppercase">{item.pron}</span>
                </div>
                <div className="text-sm font-extrabold text-white mt-1">{item.word}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Q Codes */}
      {activeSubTab === "qcodes" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-purple-900/40 to-slate-800 p-6 rounded-3xl border border-purple-500/30">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-purple-400" />
              <span>Códigos Q Esenciales en Radioafición</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              El código Q nació con la telegrafía para ahorrar tiempo al transmitir preguntas y respuestas frecuentes. Hoy en día se utilizan en todo el mundo en conversaciones de voz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { code: "QTH", mean: "Ubicación / Posición geográfica", ex: 'Mi QTH actual es Madrid centro o "en móvil".' },
              { code: "QRM", mean: "Interferencia provocada por otras estaciones", ex: "Hay mucho QRM en esta frecuencia, pasemos a otro canal." },
              { code: "QRN", mean: "Ruido estático / Atmosférico (tormentas)", ex: "Escucho leve ruido QRN por la tormenta cercana." },
              { code: "QRT", mean: "Cerrar estación / Dejar de transmitir", ex: "Paso QRT por hoy, muy buenas noches a todos (73)." },
              { code: "QSO", mean: "Contacto o comunicación por radio", ex: "¡Muchas gracias por el QSO! Un placer saludarte." },
              { code: "QSL", mean: "Confirmado / Entendido / Tarjeta de confirmación", ex: '"QSL, todo comprendido al 100%" o "Enviaré tarjeta QSL".' },
              { code: "QRV", mean: "Listo para operar / Atento a la frecuencia", ex: "Me quedo QRV a la escucha por si alguien llama." },
              { code: "QSY", mean: "Cambiar de frecuencia", ex: "Hagamos QSY a 146.550 para dejar libre el canal de llamada." },
              { code: "QAP", mean: "Permanecer a la escucha / En espera", ex: "Estoy QAP en el canal 50 del club mientras trabajo." },
            ].map((q) => (
              <div key={q.code} className="bg-slate-800/80 p-5 rounded-2xl border border-purple-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-purple-300 font-mono bg-purple-500/10 px-3 py-1 rounded-xl border border-purple-500/20">
                    {q.code}
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm mt-1">{q.mean}</h4>
                <p className="text-xs text-slate-400 italic pt-2 border-t border-slate-700/50">
                  💬 {q.ex}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Antenna Calculator */}
      {activeSubTab === "antenna" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-emerald-900/40 to-slate-800 p-6 rounded-3xl border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Calculator className="w-5 h-5 text-emerald-400" />
                <span>Calculadora de Antenas (Dipolos y 1/4 de Onda)</span>
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                ¿Quieres fabricar tu propia antena de hilo o látigo? Ingresa la frecuencia objetivo en MHz y obtén la longitud exacta en centímetros para cortar el cable.
              </p>
            </div>

            <div className="bg-slate-900 p-4 rounded-2xl border border-emerald-500/40 flex items-center space-x-3 w-full md:w-auto shrink-0">
              <span className="text-xs font-bold text-emerald-400 uppercase">Frecuencia MHz:</span>
              <input
                type="number"
                step="0.001"
                value={antennaFreq}
                onChange={(e) => setAntennaFreq(e.target.value)}
                className="w-28 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-base font-mono font-bold text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1/4 Wave */}
            <div className="bg-slate-800/90 p-6 rounded-3xl border border-emerald-500/40 shadow-lg flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  Antena Portátil / Látigo (1/4 de Onda)
                </span>
                <p className="text-xs text-slate-400 mt-3">
                  Es la longitud ideal para la varilla vertical de una antena de mano (Walkie Talkie) o antena de coche sobre techo metálico (plano de tierra).
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Longitud recomendada</span>
                <div className="text-3xl font-black text-white font-mono mt-1">
                  {antRes.quarterCm} <span className="text-sm font-normal text-emerald-400">cm</span>
                </div>
                <span className="text-xs text-slate-400 block mt-1">({antRes.quarterM} metros)</span>
              </div>
            </div>

            {/* 1/2 Wave Dipole */}
            <div className="bg-slate-800/90 p-6 rounded-3xl border border-blue-500/40 shadow-lg flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                  Dipolo de Media Onda (1/2 Onda)
                </span>
                <p className="text-xs text-slate-400 mt-3">
                  Longitud total de un dipolo simple de cable (con factor de velocidad del 95%). Se divide en dos brazos iguales de <strong className="text-blue-300">{(parseFloat(antRes.halfCm) / 2).toFixed(1)} cm</strong> cada uno.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Longitud total del Dipolo</span>
                <div className="text-3xl font-black text-white font-mono mt-1">
                  {antRes.halfCm} <span className="text-sm font-normal text-blue-400">cm</span>
                </div>
                <span className="text-xs text-slate-400 block mt-1">({antRes.halfM} metros)</span>
              </div>
            </div>

            {/* Full Wave */}
            <div className="bg-slate-800/90 p-6 rounded-3xl border border-slate-700 shadow-lg flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider bg-slate-700/50 px-3 py-1 rounded-full border border-slate-600">
                  Longitud de Onda Completa (1 Onda)
                </span>
                <p className="text-xs text-slate-400 mt-3">
                  Distancia que viaja la onda electromagnética en un ciclo completo a la velocidad de la luz (300 / MHz).
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Longitud 1 Onda (λ)</span>
                <div className="text-3xl font-black text-slate-300 font-mono mt-1">
                  {antRes.full} <span className="text-sm font-normal text-slate-400">metros</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Frecuencias Célebres & Satélites */}
      {activeSubTab === "satellites" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-indigo-900/50 via-blue-900/30 to-slate-800 p-6 rounded-3xl border border-indigo-500/40">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Radio className="w-5 h-5 text-indigo-400" />
              <span>🛰️ Catálogo de Frecuencias Célebres y Servicios Conocidos</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              En el dial existen frecuencias que todo radioaficionado y radioescucha debe conocer. Desde escuchar a los astronautas en la Estación Espacial Internacional (ISS) cuando pasan sobre tu ciudad hasta recibir mapas climáticos en tiempo real de los satélites NOAA.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* ISS Voz */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-indigo-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-xl border border-indigo-500/20">
                    🛰️ ISS / ARISS (Espacio)
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">145.800 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Estación Espacial Internacional (Voz)</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Es la frecuencia de bajada (Downlink) donde se puede escuchar la voz de los astronautas durante eventos escolares de ARISS y el repetidor cruzado.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Consejo:</strong> Solo se puede escuchar cuando la ISS sobrevuela tu ubicación (dura ~10 minutos). Modo: <strong className="text-white">FM Simplex / Split</strong>.
              </div>
            </div>

            {/* ISS Packet */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-blue-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-xl border border-blue-500/20">
                    🛰️ ISS APRS Packet
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">145.825 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Repetidor de Datos Espacial (Digipeater)</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Frecuencia de datos AX.25 a 1200 baudios. Puedes enviar tu posición GPS o mensajes cortos al espacio y ser repetido por toda tu región continental.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Consejo:</strong> Conecta el audio del radio a tu móvil o PC con apps como APRSDroid o SoundModem.
              </div>
            </div>

            {/* NOAA WX */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-amber-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20">
                    ⛈️ NOAA Meteorología
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">162.550 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Canal de Alertas Meteorológicas (WX-1)</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Red de transmisiones continuas 24/7 con el pronóstico del clima, mareas y alertas inmediatas de tornados o tormentas severas.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Satélites NOAA APT:</strong> 137.620 MHz (NOAA-15) y 137.9125 MHz (NOAA-18) para recibir fotos de nubes desde el espacio.
              </div>
            </div>

            {/* APRS Simplex Nacional */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-emerald-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20">
                    📍 APRS Terrestre
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">144.390 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Red de Geolocalización APRS (Norteamérica)</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Frecuencia donde miles de radioaficionados, vehículos y estaciones climáticas transmiten su posición en el mapa en tiempo real (en Europa es 144.800 MHz).
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Consejo:</strong> Puedes ver estos datos en vivo en el mapa web mundial <em>aprs.fi</em>.
              </div>
            </div>

            {/* Canal 16 Marina */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-cyan-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-xl border border-cyan-500/20">
                    ⛵ Marina Canal 16
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">156.800 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Socorro y Llamada Marítima Internacional</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Frecuencia universal obligatoria en todos los barcos para emergencias, socorro de vida en el mar y contacto inicial con la Guardia Costera.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Regla:</strong> Estrictamente prohibido transmitir sin emergencia real. Ideal para radioescucha en zonas costeras.
              </div>
            </div>

            {/* Emergencia Aérea 121.500 */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-rose-500/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-rose-300 bg-rose-500/10 px-2.5 py-1 rounded-xl border border-rose-500/20">
                    ✈️ Emergencia Aérea
                  </span>
                  <span className="text-xs font-mono font-bold text-rose-400">121.500 MHz</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-2">Canal Guard (Guardia Aérea AM)</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Frecuencia aeronáutica civil en Amplitud Modulada (AM) para socorro en vuelo y localización de balizas de emergencia (ELT).
                </p>
              </div>
              <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                ⚡ <strong>Regla:</strong> Monitoreado por pilotos comerciales y torres en todo el planeta.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
