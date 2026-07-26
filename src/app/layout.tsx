import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CQ-Log & Radio Manager — Frecuencias y Memorias Amateur",
  description: "Registro de frecuencias, gestión de radios (Radtel, Baofeng), tonos de TX/RX separados y bitácora QSO para principiantes en radioafición.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="dark overflow-x-hidden max-w-full">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen overflow-x-hidden max-w-full w-full selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
