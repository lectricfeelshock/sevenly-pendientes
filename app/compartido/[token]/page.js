"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { C, R, SH, FONT_SERIF } from "@/lib/theme";

// CHANGES.md #20: página pública (sin login) para la liga de "Compartir" de
// Cronograma — solo lectura, solo el día de hoy de esa persona.
function fmtHM(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  const ampm = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function CompartidoPage() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    fetch(`/api/compartido/${token}`)
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) return setState({ loading: false, error: body.error || "No se pudo cargar.", data: null });
        setState({ loading: false, error: null, data: body });
      })
      .catch(() => setState({ loading: false, error: "No se pudo cargar.", data: null }));
  }, [token]);

  return (
    <div style={{ background: C.paper, minHeight: "100vh" }} className="px-5 py-10">
      <div className="max-w-md mx-auto">
        <div className="text-[11px] font-bold tracking-[0.18em] mb-6" style={{ color: C.inkSoft }}>TERREGAL</div>

        {state.loading && <p className="text-sm" style={{ color: C.inkSoft }}>Cargando...</p>}

        {state.error && (
          <div style={{ background: C.panel, borderRadius: R.xl, boxShadow: SH.card }} className="p-6 text-center">
            <p className="text-sm font-semibold" style={{ color: C.urgent }}>{state.error}</p>
          </div>
        )}

        {state.data && (
          <>
            <h1 style={{ fontFamily: FONT_SERIF, fontSize: 26, color: C.ink, fontWeight: 500 }} className="mb-1">
              Cronograma de {state.data.ownerName}
            </h1>
            <p className="text-[12.5px] mb-6" style={{ color: C.inkSoft }}>
              Vista de solo lectura · hoy · expira en 24 horas
            </p>

            {state.data.blocks.length === 0 && (
              <p className="text-sm" style={{ color: C.inkSoft }}>Todavía no acomoda nada en su cronograma de hoy.</p>
            )}

            <div className="flex flex-col gap-2.5">
              {state.data.blocks.map((b, i) => (
                <div key={i} style={{ background: C.panel, boxShadow: SH.soft }} className="flex items-center gap-3 px-4 py-3 rounded-[14px]">
                  <span style={{ width: 8, height: 8, borderRadius: R.pill, background: C.signal, flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: C.ink }}>{b.title}</div>
                    {state.data.includeBreakdown && (
                      <div className="text-[11.5px] mt-0.5" style={{ color: C.inkSoft }}>
                        {[b.category, b.urgency, b.status].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </div>
                  <span className="text-[11.5px] font-semibold flex-shrink-0 tabular-nums" style={{ color: C.inkSoft }}>
                    {fmtHM(b.start_minutes)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
