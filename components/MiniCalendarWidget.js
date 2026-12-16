"use client";
import { useMemo, useState } from "react";
import { Plus, Check } from "lucide-react";
import { C, R, SH } from "@/lib/theme";

// CHANGES.md #17: widget chico "Pendientes en calendario" — vive en
// Comunidad y, si se agrega, se repite igual en Perfil. Usa datos reales
// (no de muestra): los pendientes de quien lo ve.
const DONE = ["Entregado", "Finalizado"];
const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];

function toISO(d) { return d.toISOString().slice(0, 10); }
function mondayIndex(date) { return (date.getDay() + 6) % 7; }

export default function MiniCalendarWidget({ tasks, added, onToggleAdd, onOpenTask }) {
  const [month] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(toISO(new Date()));
  const todayIso = toISO(new Date());

  const byDay = useMemo(() => {
    const map = {};
    for (const t of tasks || []) {
      if (!t.deadline || DONE.includes(t.status)) continue;
      (map[t.deadline] = map[t.deadline] || []).push(t);
    }
    return map;
  }, [tasks]);

  const cells = useMemo(() => {
    const firstIdx = mondayIndex(month);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const total = Math.ceil((firstIdx + daysInMonth) / 7) * 7;
    const out = [];
    for (let i = 0; i < total; i++) {
      const dayNum = i - firstIdx + 1;
      const date = new Date(month.getFullYear(), month.getMonth(), dayNum);
      out.push({ inMonth: dayNum >= 1 && dayNum <= daysInMonth, iso: toISO(date), day: date.getDate() });
    }
    return out;
  }, [month]);

  const monthLabel = month.toLocaleDateString("es-MX", { month: "long" });

  return (
    <div style={{ background: C.panel, boxShadow: SH.card, borderRadius: R.xl }} className="p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>PENDIENTES EN CALENDARIO</span>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold capitalize" style={{ color: C.ink }}>{monthLabel}</span>
          {onToggleAdd && (
            <button onClick={onToggleAdd} title={added ? "Quitar de mi perfil" : "Agregar widget a mi perfil"} style={{ background: C.subtle, color: C.inkMedium }} className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
              {added ? <Check size={14} /> : <Plus size={14} />}
            </button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center mb-1.5">
        {WEEKDAYS.map((d, i) => <span key={i} className="text-[10px] font-bold" style={{ color: C.inkFaint }}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1 mb-4">
        {cells.map(({ inMonth, iso, day }) => {
          const has = (byDay[iso] || []).length > 0;
          const isToday = iso === todayIso;
          const isSelected = iso === selectedDay;
          return (
            <button key={iso} onClick={() => setSelectedDay(iso)} className="flex flex-col items-center gap-0.5 py-0.5" style={{ opacity: inMonth ? 1 : 0.35 }}>
              <span
                style={isToday ? { background: C.signal, color: "#fff" } : isSelected ? { background: C.subtle, color: C.ink } : { color: C.ink }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold"
              >{day}</span>
              <span style={{ width: 4, height: 4, borderRadius: R.pill, background: has ? C.signal : "transparent" }} />
            </button>
          );
        })}
      </div>
      <div className="pt-3" style={{ boxShadow: `inset 0 1px 0 ${C.hairlineSoft}` }}>
        <div className="text-[11px] font-bold tracking-[0.07em] mb-2" style={{ color: C.inkSoft }}>
          {new Date(selectedDay + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric" })}
        </div>
        <div className="flex flex-col gap-1.5">
          {(byDay[selectedDay] || []).length === 0 && <p className="text-[12px]" style={{ color: C.inkFaint }}>Nada vence este día.</p>}
          {(byDay[selectedDay] || []).map((t) => (
            <button key={t.id} onClick={() => onOpenTask?.(t)} className="text-left text-[12px] font-semibold truncate" style={{ color: C.ink }}>
              · {t.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
