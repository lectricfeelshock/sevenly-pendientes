"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Plus, Check } from "lucide-react";
import { C, R, SH } from "@/lib/theme";

// CHANGES.md #17: widget de Pomodoro — vive en Comunidad y, si se agrega, se
// repite igual en Perfil. A propósito sin persistencia en Supabase: es un
// cronómetro de la sesión, no un registro que tenga que sobrevivir entre
// dispositivos o pestañas.
const WORK_MIN = 25;
const BREAK_MIN = 5;
const CYCLES = 4;

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {}
}

export default function PomodoroWidget({ added, onToggleAdd }) {
  const [cycle, setCycle] = useState(1);
  const [mode, setMode] = useState("work"); // "work" | "break"
  const [secondsLeft, setSecondsLeft] = useState(WORK_MIN * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const totalSeconds = (mode === "work" ? WORK_MIN : BREAK_MIN) * 60;

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          beep();
          if (mode === "work") {
            if (cycle >= CYCLES) { setRunning(false); setMode("work"); setCycle(1); return WORK_MIN * 60; }
            setMode("break");
            return BREAK_MIN * 60;
          }
          setMode("work");
          setCycle((c) => c + 1);
          return WORK_MIN * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, mode, cycle]);

  const reset = () => { setRunning(false); setMode("work"); setCycle(1); setSecondsLeft(WORK_MIN * 60); };
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const pct = 1 - secondsLeft / totalSeconds;
  const circumference = 2 * Math.PI * 52;

  return (
    <div style={{ background: C.panel, boxShadow: SH.card, borderRadius: R.xl }} className="p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>POMODORO</span>
        <div className="flex items-center gap-2">
          <span style={{ background: C.signalSoft, color: C.signal }} className="text-[11px] font-bold px-2 py-0.5 rounded-full">{mode === "work" ? "Trabajo" : "Descanso"}</span>
          {onToggleAdd && (
            <button onClick={onToggleAdd} title={added ? "Quitar de mi perfil" : "Agregar widget a mi perfil"} style={{ background: C.subtle, color: C.inkMedium }} className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
              {added ? <Check size={14} /> : <Plus size={14} />}
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center my-2">
        <div className="relative" style={{ width: 152, height: 152 }}>
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke={C.subtle} strokeWidth="10" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={C.signal} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={circumference * pct}
              style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-nums" style={{ fontSize: 30, fontWeight: 500, fontFamily: "Newsreader, Georgia, serif" }}>{mm}:{ss}</span>
            <span style={{ fontSize: 10.5, color: C.inkFaint }}>ciclo {cycle} de {CYCLES}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 mb-3">
        {Array.from({ length: CYCLES }).map((_, i) => (
          <span key={i} style={{ width: 7, height: 7, borderRadius: R.pill, background: i < cycle ? C.signal : C.hairline }} />
        ))}
      </div>
      <div className="flex gap-2">
        <button onClick={() => setRunning((r) => !r)} style={{ background: C.ink, color: C.paper }} className="flex-1 h-11 rounded-full text-sm font-bold flex items-center justify-center gap-1.5">
          {running ? <Pause size={14} /> : <Play size={14} />} {running ? "Pausar" : "Iniciar"}
        </button>
        <button onClick={reset} style={{ background: C.subtle, color: C.inkMedium }} className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"><RotateCcw size={16} /></button>
      </div>
    </div>
  );
}
