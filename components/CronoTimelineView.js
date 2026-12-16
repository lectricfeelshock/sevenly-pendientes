"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Share2, X, Copy, Check } from "lucide-react";
import { C, R, SH, FONT_SERIF } from "@/lib/theme";
import { supabase } from "@/lib/supabaseClient";

// CHANGES.md #20: vista en Cronograma — acomoda tus pendientes de hoy en
// bloques de tiempo. Simplificación consciente frente al mockup: en vez de
// arrastrar una tarjeta desde "sin acomodar" directo al timeline, se agenda
// con un botón ("Agendar" → aparece a la hora actual, 30 min) y de ahí sí se
// arrastra verticalmente para moverla o se redimensiona desde su borde
// inferior — ambas acciones ya quedan guardadas en la tabla `schedule_blocks`.
const DONE = ["Entregado", "Finalizado"];
const HOUR_START = 6;
const HOUR_END = 22;
const PX_PER_MIN = 720 / ((HOUR_END - HOUR_START) * 60);
const SNAP_MIN = 15;

function todayISO() { return new Date().toISOString().slice(0, 10); }
function nowMinutes() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function fmtHM(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  const ampm = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}
function clampMinutes(m) {
  const min = HOUR_START * 60, max = HOUR_END * 60 - SNAP_MIN;
  return Math.max(min, Math.min(max, m));
}
function snap(m) { return Math.round(m / SNAP_MIN) * SNAP_MIN; }

export default function CronoTimelineView({ profile, tasks, onOpenTask }) {
  const [blocks, setBlocks] = useState([]); // filas de schedule_blocks de hoy
  const [loading, setLoading] = useState(true);
  const [showShare, setShowShare] = useState(false);
  const dragRef = useRef(null); // { id, mode: "move"|"resize", startY, startMinutes, startDuration }

  const myOpenTasks = useMemo(
    () => (tasks || []).filter((t) => !DONE.includes(t.status)),
    [tasks]
  );

  const load = async () => {
    if (!profile?.id) return;
    const { data } = await supabase.from("schedule_blocks").select("*").eq("user_id", profile.id).eq("date", todayISO());
    setBlocks(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [profile?.id]);

  const scheduledTaskIds = new Set(blocks.map((b) => b.task_id));
  const unscheduled = myOpenTasks.filter((t) => !scheduledTaskIds.has(t.id));

  const taskById = (id) => myOpenTasks.find((t) => t.id === id);

  const schedule = async (task) => {
    const start = snap(clampMinutes(nowMinutes()));
    const { data, error } = await supabase
      .from("schedule_blocks")
      .insert({ user_id: profile.id, task_id: task.id, date: todayISO(), start_minutes: start, duration_minutes: 30 })
      .select()
      .single();
    if (!error && data) setBlocks((b) => [...b, data]);
  };

  const unschedule = async (block) => {
    setBlocks((b) => b.filter((x) => x.id !== block.id));
    await supabase.from("schedule_blocks").delete().eq("id", block.id);
  };

  const persist = async (id, patch) => {
    await supabase.from("schedule_blocks").update(patch).eq("id", id);
  };

  const onBlockPointerDown = (e, block, mode) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { id: block.id, mode, startY: e.clientY, startMinutes: block.start_minutes, startDuration: block.duration_minutes };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const deltaMin = (e.clientY - d.startY) / PX_PER_MIN;
    setBlocks((prev) => prev.map((b) => {
      if (b.id !== d.id) return b;
      if (d.mode === "move") {
        return { ...b, start_minutes: clampMinutes(snap(d.startMinutes + deltaMin)) };
      }
      const newDuration = Math.max(SNAP_MIN, snap(d.startDuration + deltaMin));
      return { ...b, duration_minutes: Math.min(newDuration, HOUR_END * 60 - b.start_minutes) };
    }));
  };
  const onPointerUp = () => {
    const d = dragRef.current;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    dragRef.current = null;
    if (!d) return;
    setBlocks((prev) => {
      const b = prev.find((x) => x.id === d.id);
      if (b) persist(b.id, { start_minutes: b.start_minutes, duration_minutes: b.duration_minutes });
      return prev;
    });
  };

  const hours = [];
  for (let h = HOUR_START; h <= HOUR_END; h++) hours.push(h);
  const nowOffset = (nowMinutes() - HOUR_START * 60) * PX_PER_MIN;
  const showNowLine = nowMinutes() >= HOUR_START * 60 && nowMinutes() <= HOUR_END * 60;

  return (
    <div className="px-5 pt-4">
      <div className="flex items-start justify-between mb-5 gap-3">
        <div>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 20, color: C.ink }}>Cronograma de hoy</span>
          <p className="text-[12.5px] mt-0.5" style={{ color: C.inkSoft }}>Acomoda tus pendientes de hoy en bloques de tiempo — arrástralos para moverlos o cambiar cuánto duran.</p>
        </div>
        <button onClick={() => setShowShare(true)} style={{ background: C.signalSoft, color: C.signal }} className="text-[12.5px] font-bold flex items-center gap-1.5 px-3.5 py-2 rounded-full flex-shrink-0">
          <Share2 size={14} /> Compartir
        </button>
      </div>

      <div className="grid md:grid-cols-[200px_1fr] gap-5 items-start">
        <div>
          <div className="text-[11px] font-bold tracking-[0.09em] mb-2.5" style={{ color: C.inkSoft }}>SIN ACOMODAR</div>
          <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
            {!loading && unscheduled.length === 0 && <p className="text-xs" style={{ color: C.inkFaint }}>Todo acomodado.</p>}
            {unscheduled.map((t) => (
              <button key={t.id} onClick={() => schedule(t)} style={{ background: C.panel, boxShadow: SH.soft }} className="text-left px-3 py-2.5 rounded-[12px] flex-shrink-0 min-w-[160px] md:min-w-0 md:w-full">
                <div className="text-[13px] font-semibold truncate" style={{ color: C.ink }}>{t.title}</div>
                <div className="text-[11px] mt-0.5" style={{ color: C.signal }}>+ Agendar</div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] p-4 relative" style={{ background: C.panel, boxShadow: SH.card }}>
          <div className="flex" style={{ paddingLeft: 46 }}>
            <div className="relative flex-1" style={{ height: 720 }}>
              <div className="absolute inset-0">
                {hours.map((h, i) => (
                  <div key={h} style={{ position: "absolute", top: i * 45, left: 0, right: 0, borderTop: `1px solid ${C.hairlineSoft}` }} />
                ))}
              </div>
              <div className="absolute" style={{ left: -46, top: 0, width: 40 }}>
                {hours.map((h, i) => (
                  <span key={h} style={{ position: "absolute", top: i * 45 - 6, color: C.inkFaint, fontSize: 10.5, fontWeight: 600 }}>{h}:00</span>
                ))}
              </div>
              {showNowLine && (
                <div style={{ position: "absolute", left: 0, right: 0, top: nowOffset, height: 0, borderTop: `2px solid ${C.urgent}` }}>
                  <span style={{ position: "absolute", left: -4, top: -5, width: 9, height: 9, borderRadius: R.pill, background: C.urgent }} />
                </div>
              )}
              {blocks.map((b) => {
                const task = taskById(b.task_id);
                if (!task) return null;
                const top = (b.start_minutes - HOUR_START * 60) * PX_PER_MIN;
                const height = Math.max(20, b.duration_minutes * PX_PER_MIN);
                return (
                  <div
                    key={b.id}
                    style={{ position: "absolute", left: 4, right: 4, top, height, background: C.signalSoft, borderLeft: `3px solid ${C.signal}`, borderRadius: 8, cursor: "grab", overflow: "hidden" }}
                    onPointerDown={(e) => onBlockPointerDown(e, b, "move")}
                  >
                    <div className="px-2.5 py-1.5 flex items-start justify-between gap-1 h-full">
                      <button onClick={(e) => { e.stopPropagation(); onOpenTask?.(task); }} className="text-left flex-1 min-w-0">
                        <div className="text-[12px] font-bold truncate" style={{ color: C.signal }}>{task.title}</div>
                        <div className="text-[10.5px]" style={{ color: C.inkMedium }}>{fmtHM(b.start_minutes)} · {b.duration_minutes} min</div>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); unschedule(b); }} className="flex-shrink-0 opacity-60"><X size={13} style={{ color: C.signal }} /></button>
                    </div>
                    <div
                      onPointerDown={(e) => onBlockPointerDown(e, b, "resize")}
                      style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, cursor: "ns-resize" }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showShare && <ShareModal profile={profile} onClose={() => setShowShare(false)} />}
    </div>
  );
}

function ShareModal({ profile, onClose }) {
  const [includeBreakdown, setIncludeBreakdown] = useState(false);
  const [link, setLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    const { data, error } = await supabase
      .from("share_links")
      .insert({ owner_id: profile.id, include_breakdown: includeBreakdown })
      .select()
      .single();
    setBusy(false);
    if (error || !data) return;
    setLink(`${window.location.origin}/compartido/${data.token}`);
  };
  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(27,30,36,0.55)" }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-[24px]" style={{ background: C.panel }} onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 flex items-center justify-between gap-3" style={{ boxShadow: `inset 0 -1px 0 ${C.hairline}` }}>
          <span className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>COMPARTIR CRONOGRAMA</span>
          <button onClick={onClose} style={{ background: C.subtle, color: C.inkMedium }} className="w-[30px] h-[30px] rounded-full flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <p className="text-[13px]" style={{ color: C.inkMedium }}>Genera una liga de solo lectura con lo que acomodaste hoy en tu cronograma — para que tu equipo o tu jefatura vean en qué estás enfocado, sin tener que preguntarte.</p>
          <label className="flex items-center gap-2.5 rounded-[14px] p-3" style={{ background: C.paper }}>
            <input type="checkbox" checked={includeBreakdown} onChange={(e) => setIncludeBreakdown(e.target.checked)} className="w-4 h-4 flex-shrink-0" />
            <span className="text-[12.5px] font-semibold flex-1" style={{ color: C.ink }}>Permitir ver el desglose de cada pendiente</span>
          </label>
          {link && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 rounded-[14px] px-3.5 py-2.5" style={{ background: C.paper }}>
                <span className="flex-1 text-[12px] font-semibold truncate" style={{ color: C.ink }}>{link}</span>
                <button onClick={copy} style={{ background: C.ink, color: C.paper }} className="text-[11.5px] font-bold px-2.5 py-1.5 rounded-full flex-shrink-0 flex items-center gap-1">
                  {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "¡Copiada!" : "Copiar"}
                </button>
              </div>
              <p className="text-[11px] font-semibold" style={{ color: C.inkFaint }}>Expira en 24 horas · solo lectura · solo el día de hoy.</p>
            </div>
          )}
          {!link && (
            <button onClick={generate} disabled={busy} style={{ background: C.ink, color: C.paper }} className="h-11 rounded-full text-sm font-bold flex items-center justify-center gap-1.5 disabled:opacity-60">
              {busy ? "Generando..." : "Generar liga para compartir"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
