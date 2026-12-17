"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, BookOpen, Sparkles, Users, User, ChevronRight, HelpCircle, ListTodo, Rows3, CalendarDays } from "lucide-react";
import { C, R, SH } from "@/lib/theme";

// CHANGES.md #20/#21: las 3 vistas de Pendientes (Lista/Cronograma/
// Calendario) se eligen desde aquí — clic en "Dashboard" (ya estando ahí)
// abre este menú en vez de navegar, como en el mockup original.
const VIEW_OPTIONS = [["list", "Vista en Lista", ListTodo], ["crono", "Vista en Cronograma", Rows3], ["calendar", "Vista en Calendario", CalendarDays]];

// Navegación compartida: barra inferior en móvil, barra lateral en escritorio
// (md+). `active` es una de "pendientes" | "biblioteca" | "comunidad" | "equipo" | "perfil".
// `profile` es opcional — si se pasa {name, email}, se usa para la tarjeta de
// identidad del sidebar de escritorio. `onEquipo`, si se pasa (solo lo hace
// el propio dashboard), abre el panel de Equipo ahí mismo en vez de navegar
// — Equipo no tiene ruta propia todavía, vive como panel del dashboard.
// `view`/`onSelectView`, si se pasan (solo lo hace el propio dashboard),
// habilitan el menú de vistas en el item "Dashboard".
export default function BottomNav({ active, profile, onEquipo, view, onSelectView }) {
  const router = useRouter();
  const isAdmin = profile?.role === "admin";
  const [showViewMenu, setShowViewMenu] = useState(false);
  const items = [
    { key: "pendientes", label: "Dashboard", icon: ClipboardList, href: "/dashboard" },
    { key: "biblioteca", label: "Biblioteca", icon: BookOpen, href: "/biblioteca" },
    // CHANGES.md #38: abierta a todos por ahora, sin restringir por rol/cuenta.
    { key: "comunidad", label: "Comunidad", icon: Sparkles, href: "/comunidad" },
    { key: "equipo", label: "Equipo", icon: Users, href: "/dashboard" },
    // CHANGES.md #29: solo el admin ve esta sección, con las dudas que
    // mandan desde el modal de FAQ (?) y las preguntas ya activas ahí.
    ...(isAdmin ? [{ key: "faq", label: "FAQ", icon: HelpCircle, href: "/faq" }] : []),
    { key: "perfil", label: "Perfil", icon: User, href: "/perfil" },
  ];
  const initial = (profile?.name || "?").trim().charAt(0).toUpperCase();
  const go = (item) => {
    if (item.key === "equipo" && onEquipo) return onEquipo();
    if (item.key === "pendientes" && onSelectView) return setShowViewMenu((v) => !v);
    router.push(item.href);
  };

  const ViewMenu = ({ className }) => (
    <div style={{ background: C.panel, borderRadius: R.lg, boxShadow: SH.card }} className={`${className} z-40 min-w-[200px] py-1.5`}>
      {VIEW_OPTIONS.map(([key, label, Icon]) => (
        <button key={key} onClick={() => { onSelectView(key); setShowViewMenu(false); }}
          style={{ color: view === key ? C.signal : C.ink }}
          className="w-full text-left px-3.5 py-2.5 text-sm font-semibold flex items-center gap-2.5">
          <Icon size={16} style={{ color: view === key ? C.signal : C.inkSoft }} /> {label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {/* Móvil: barra inferior */}
      <div
        style={{ background: C.panel, boxShadow: SH.nav }}
        className="md:hidden fixed left-0 right-0 bottom-0 z-30 flex items-start gap-1 px-2 pt-3 pb-[max(10px,env(safe-area-inset-bottom))]"
      >
        {items.map((item) => {
          const { key, label, icon: Icon } = item;
          const isActive = key === active;
          return (
            <div key={key} className="relative flex-1 flex flex-col items-center">
              <button
                onClick={() => go(item)}
                className="w-full flex flex-col items-center gap-1.5"
                style={{ color: isActive ? C.ink : C.gray }}
              >
                <Icon size={22} strokeWidth={isActive ? 1.9 : 1.75} />
                <span style={{ fontSize: 10.5, fontWeight: isActive ? 700 : 500 }}>{label}</span>
              </button>
              {key === "pendientes" && showViewMenu && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowViewMenu(false)} />
                  <ViewMenu className="absolute bottom-full mb-2 left-0" />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Escritorio: barra lateral */}
      <aside
        style={{ width: 248, background: C.panel, boxShadow: "inset -1px 0 0 #ECE7DD" }}
        className="hidden md:flex fixed left-0 top-0 bottom-0 z-30 flex-col p-4"
      >
        <button onClick={() => router.push("/dashboard")} className="flex items-center px-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="Terregal" className="h-9 w-auto" />
        </button>

        <div className="flex flex-col gap-1 mt-6">
          {items.filter((i) => i.key !== "perfil").map((item) => {
            const { key, label, icon: Icon } = item;
            const isActive = key === active;
            return (
              <div key={key} className="relative">
                <button
                  onClick={() => go(item)}
                  style={{ height: 44, borderRadius: 12, background: isActive ? C.subtle : "transparent", color: isActive ? C.ink : "#6F747E", fontWeight: isActive ? 600 : 500 }}
                  className="w-full flex items-center gap-[11px] px-3 text-[14.5px]"
                >
                  <Icon size={20} strokeWidth={isActive ? 1.9 : 1.75} /> {label}
                </button>
                {key === "pendientes" && showViewMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowViewMenu(false)} />
                    <ViewMenu className="absolute left-full ml-2 top-0" />
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex-grow" />

        <button
          onClick={() => router.push("/perfil")}
          style={{ boxShadow: "inset 0 1px 0 #F1EDE5" }}
          className="flex items-center gap-[11px] px-2 py-2.5 rounded-[14px] mb-1"
        >
          <div style={{ width: 36, height: 36, borderRadius: R.pill, background: C.ink, color: C.paper, fontSize: 14, fontWeight: 700 }} className="flex items-center justify-center flex-shrink-0">{initial}</div>
          <div className="flex-1 min-w-0 flex flex-col gap-0.5 text-left">
            <span style={{ fontSize: 14, fontWeight: 600 }}>{profile?.name || "..."}</span>
            <span style={{ fontSize: 11.5, color: C.gray }} className="truncate block">{profile?.email || ""}</span>
          </div>
          <ChevronRight size={17} style={{ color: "#C3C0B8" }} className="flex-shrink-0" />
        </button>
      </aside>
    </>
  );
}
