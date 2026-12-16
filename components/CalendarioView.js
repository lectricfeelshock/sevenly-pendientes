"use client";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { C, R, SH, FONT_SERIF } from "@/lib/theme";

// CHANGES.md #20: vista en Calendario dentro de Pendientes — estilo Google
// Calendar (rejilla con líneas finas, número del día en círculo, eventos en
// "pills" sólidas), coloreada según qué tan cerca está el deadline de cada
// pendiente. Reemplaza, para esta vista, la lista de siempre — Lista y
// Cronograma siguen siendo las otras dos opciones del switcher.
const DONE = ["Entregado", "Finalizado"];
const WEEKDAYS = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

function toISO(d) { return d.toISOString().slice(0, 10); }
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }

// Lunes=0..Domingo=6 (en vez del domingo=0 de getDay()).
function mondayIndex(date) { return (date.getDay() + 6) % 7; }

function proximityColor(deadlineISO) {
  const today = toISO(new Date());
  if (deadlineISO < today) return { bg: C.ink, text: C.paper };
  if (deadlineISO === today) return { bg: C.urgent, text: "#fff" };
  const days = Math.round((new Date(deadlineISO) - new Date(today)) / 86400000);
  if (days <= 2) return { bg: C.amber, text: "#fff" };
  return { bg: C.signal, text: "#fff" };
}

export default function CalendarioView({ tasks, accounts = [], onOpenTask }) {
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(toISO(new Date()));
  const [accountId, setAccountId] = useState(null);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const pending = useMemo(
    () => (tasks || []).filter((t) => t.deadline && !DONE.includes(t.status)),
    [tasks]
  );
  const filtered = useMemo(() => {
    if (!accountId) return pending;
    return pending.filter((t) => (t.account_ids?.length ? t.account_ids : [t.account_id]).includes(accountId));
  }, [pending, accountId]);

  const byDay = useMemo(() => {
    const map = {};
    for (const t of filtered) {
      (map[t.deadline] = map[t.deadline] || []).push(t);
    }
    return map;
  }, [filtered]);

  const cells = useMemo(() => {
    const first = startOfMonth(month);
    const firstIdx = mondayIndex(first);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const total = Math.ceil((firstIdx + daysInMonth) / 7) * 7;
    const out = [];
    for (let i = 0; i < total; i++) {
      const dayNum = i - firstIdx + 1;
      const date = new Date(month.getFullYear(), month.getMonth(), dayNum);
      out.push({ date, inMonth: dayNum >= 1 && dayNum <= daysInMonth, iso: toISO(date) });
    }
    return out;
  }, [month]);

  const monthLabel = month.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  const dayLabel = new Date(selectedDay + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
  const todayIso = toISO(new Date());

  return (
    <div className="px-5 pt-4">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <div className="flex items-center gap-2 relative">
            <button onClick={() => accounts.length > 0 && setShowAccountMenu((v) => !v)} className="flex items-center gap-1.5">
              <span style={{ color: C.ink, fontFamily: FONT_SERIF, fontSize: 20, fontWeight: 500 }}>
                {accountId ? accounts.find((a) => a.id === accountId)?.name || "Todas las cuentas" : "Todas las cuentas"}
              </span>
              {accounts.length > 0 && <ChevronDown size={16} style={{ color: C.inkSoft, transform: showAccountMenu ? "rotate(180deg)" : "none" }} />}
            </button>
            {showAccountMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowAccountMenu(false)} />
                <div style={{ background: C.panel, borderRadius: R.lg, boxShadow: SH.card }} className="absolute left-0 top-full mt-1.5 z-30 min-w-[180px] py-1.5">
                  <button onClick={() => { setAccountId(null); setShowAccountMenu(false); }} style={{ color: !accountId ? C.signal : C.ink }} className="w-full text-left px-3.5 py-2 text-sm">Todas las cuentas</button>
                  {accounts.map((a) => (
                    <button key={a.id} onClick={() => { setAccountId(a.id); setShowAccountMenu(false); }} style={{ color: accountId === a.id ? C.signal : C.ink }} className="w-full text-left px-3.5 py-2 text-sm">{a.name}</button>
                  ))}
                </div>
              </>
            )}
          </div>
          <p className="text-[12.5px] mt-0.5" style={{ color: C.inkSoft }}>Qué tan saturada está cada semana, según cuándo vencen tus pendientes.</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setMonth((m) => addMonths(m, -1))} style={{ background: C.subtle }} className="w-7 h-7 rounded-full flex items-center justify-center"><ChevronLeft size={15} style={{ color: C.inkMedium }} /></button>
          <span className="capitalize" style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink }}>{monthLabel}</span>
          <button onClick={() => setMonth((m) => addMonths(m, 1))} style={{ background: C.subtle }} className="w-7 h-7 rounded-full flex items-center justify-center"><ChevronRight size={15} style={{ color: C.inkMedium }} /></button>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[10.5px] font-semibold" style={{ color: C.inkSoft }}>
          <span className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: R.pill, background: C.signal }} />varios días</span>
          <span className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: R.pill, background: C.amber }} />1-2 días</span>
          <span className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: R.pill, background: C.urgent }} />hoy</span>
          <span className="flex items-center gap-1.5"><span style={{ width: 8, height: 8, borderRadius: R.pill, background: C.ink }} />vencido</span>
        </div>
      </div>

      <div className="rounded-[10px] overflow-hidden" style={{ background: C.panel, border: `1px solid ${C.hairline}` }}>
        <div className="grid grid-cols-7" style={{ borderBottom: `1px solid ${C.hairline}` }}>
          {WEEKDAYS.map((d) => <span key={d} className="text-[10.5px] font-bold text-center py-2" style={{ color: C.inkFaint }}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7">
          {cells.map(({ date, inMonth, iso }) => {
            const dayTasks = byDay[iso] || [];
            const isToday = iso === todayIso;
            const isSelected = iso === selectedDay;
            return (
              <button
                key={iso}
                onClick={() => setSelectedDay(iso)}
                style={{
                  minHeight: 96, borderRight: `1px solid ${C.hairline}`, borderBottom: `1px solid ${C.hairline}`,
                  background: isSelected ? C.subtle : "transparent", opacity: inMonth ? 1 : 0.4,
                }}
                className="flex flex-col items-start p-1.5 text-left align-top"
              >
                <span
                  style={isToday ? { background: C.signal, color: "#fff" } : { color: C.ink }}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-semibold mb-1"
                >
                  {date.getDate()}
                </span>
                <div className="flex flex-col gap-0.5 w-full">
                  {dayTasks.slice(0, 3).map((t) => {
                    const col = proximityColor(t.deadline);
                    return (
                      <span key={t.id} style={{ background: col.bg, color: col.text }} className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px] truncate w-full">{t.title}</span>
                    );
                  })}
                  {dayTasks.length > 3 && <span className="text-[10px] font-semibold" style={{ color: C.inkFaint }}>+{dayTasks.length - 3} más</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <div className="text-[11.5px] font-bold tracking-[0.07em] mb-2.5 capitalize" style={{ color: C.inkSoft }}>{dayLabel}</div>
        <div className="flex flex-col gap-2.5">
          {(byDay[selectedDay] || []).length === 0 && (
            <p className="text-sm" style={{ color: C.inkSoft }}>Nada vence este día.</p>
          )}
          {(byDay[selectedDay] || []).map((t) => {
            const col = proximityColor(t.deadline);
            return (
              <button key={t.id} onClick={() => onOpenTask?.(t)} style={{ background: C.panel, boxShadow: SH.soft }} className="flex items-center gap-3 px-4 py-3 rounded-[14px] text-left">
                <span style={{ width: 8, height: 8, borderRadius: R.pill, background: col.bg, flexShrink: 0 }} />
                <span className="flex-1 min-w-0 truncate text-sm font-semibold" style={{ color: C.ink }}>{t.title}</span>
                <span className="text-[11.5px] font-semibold flex-shrink-0" style={{ color: C.inkSoft }}>{t.status}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
