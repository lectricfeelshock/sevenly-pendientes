"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Plus, X, Pin, Megaphone, Image as ImageIcon, Video, Lightbulb, Upload } from "lucide-react";
import { C, R, SH, FONT_SERIF } from "@/lib/theme";
import BottomNav from "@/components/BottomNav";
import LoadingScreen from "@/components/LoadingScreen";
import TeamPanel from "@/components/TeamPanel";
import PomodoroWidget from "@/components/PomodoroWidget";
import MiniCalendarWidget from "@/components/MiniCalendarWidget";
import { usePresence } from "@/lib/presence";

// CHANGES.md: Comunidad — foro interno del equipo + herramientas (Pomodoro,
// calendario) que se pueden agregar al Perfil. CHANGES.md #38: abierta a
// todos por ahora, sin restringir por rol/cuenta (queda pendiente decidir).
const TYPE_META = {
  aviso: { label: "Aviso", emoji: "📣", icon: Megaphone, chipBg: C.urgentSoft, chipInk: C.urgentInk },
  foto: { label: "Foto", emoji: "🖼️", icon: ImageIcon, chipBg: C.signalSoft, chipInk: C.signal },
  video: { label: "Video", emoji: "🎬", icon: Video, chipBg: C.subtle, chipInk: C.inkMedium },
  nota: { label: "Idea", emoji: "💡", icon: Lightbulb, chipBg: C.amberSoft, chipInk: C.amberInk },
};
const FILTERS = [["todo", "Todo"], ["aviso", "Avisos"], ["foto", "Fotos"], ["video", "Videos"], ["nota", "Ideas"]];
const WIDGETS = ["pomodoro", "calendario"];
const MAX_MEDIA_SIZE = 30 * 1024 * 1024; // 30 MB — mismo límite que el bucket
const ALLOWED_MIME = {
  foto: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  video: ["video/mp4", "video/quicktime", "video/webm"],
};
function mediaUrl(path) {
  if (!path) return null;
  const { data } = supabase.storage.from("community-media").getPublicUrl(path);
  return data?.publicUrl || null;
}

export default function ComunidadPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [myWidgets, setMyWidgets] = useState([]);
  const [showTeam, setShowTeam] = useState(false);
  const { onlineIds } = usePresence(profile); // CHANGES.md #28
  const [filter, setFilter] = useState("todo");
  const [mobilePane, setMobilePane] = useState("foro"); // "foro" | "tools"
  const [showComposer, setShowComposer] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const load = useCallback(async (userId) => {
    const [{ data: p }, { data: t }, { data: w }, { data: profs }] = await Promise.all([
      supabase.from("community_posts").select("*").order("created_at", { ascending: false }),
      supabase.from("tasks").select("id, title, status, deadline, assigned_to_id").eq("assigned_to_id", userId),
      supabase.from("profile_widgets").select("widget_key").eq("user_id", userId),
      supabase.from("profiles").select("*"),
    ]);
    setPosts(p || []);
    setTasks(t || []);
    setMyWidgets((w || []).map((x) => x.widget_key));
    setProfiles(profs || []);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace("/login"); return; }
      const { data: prof } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
      setProfile(prof);
      await load(session.user.id);
      setReady(true);
    })();
  }, [router, load]);

  const isAdmin = profile?.role === "admin" || profile?.role === "gerente";

  const toggleWidget = async (key) => {
    const has = myWidgets.includes(key);
    setMyWidgets((w) => (has ? w.filter((x) => x !== key) : [...w, key]));
    if (has) await supabase.from("profile_widgets").delete().eq("user_id", profile.id).eq("widget_key", key);
    else await supabase.from("profile_widgets").insert({ user_id: profile.id, widget_key: key });
  };

  const togglePin = async (post) => {
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, pinned: !p.pinned } : p)));
    await supabase.from("community_posts").update({ pinned: !post.pinned }).eq("id", post.id);
  };

  const createPost = async ({ type, title, body, file }) => {
    let media_path = null, media_type = null;
    if (file) {
      const path = `${profile.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("community-media").upload(path, file, { cacheControl: "3600", upsert: false });
      if (upErr) { alert(`No se pudo subir el archivo (${upErr.message}).`); return; }
      media_path = path;
      media_type = file.type;
    }
    const { data } = await supabase
      .from("community_posts")
      .insert({ author_id: profile.id, author_name: profile.name, type, title, body, media_path, media_type })
      .select()
      .single();
    if (data) setPosts((p) => [data, ...p]);
    setShowComposer(false);
  };

  if (!ready) return <LoadingScreen />;

  const pinned = posts.filter((p) => p.pinned);
  const visible = posts.filter((p) => !p.pinned && (filter === "todo" || p.type === filter));

  return (
    <div style={{ background: C.paper, minHeight: "100vh" }} className="md:pl-[248px] pb-24 md:pb-10">
      <div className="max-w-[1000px] mx-auto p-5 md:pt-10">
        <div className="flex items-center gap-2.5 mb-1">
          <h1 style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 500, letterSpacing: "-0.01em", color: C.ink }}>Comunidad</h1>
        </div>
        <p className="text-[14px] mb-5" style={{ color: C.inkSoft }}>Lo que pasa en el equipo, fijado donde todos lo vean — y las herramientas para chambear mejor, a la mano.</p>

        <div className="flex md:hidden gap-1 p-1 rounded-full mb-5 w-fit" style={{ background: C.subtle }}>
          {[["foro", "Foro"], ["tools", "Herramientas"]].map(([key, label]) => (
            <button key={key} onClick={() => setMobilePane(key)}
              style={mobilePane === key ? { background: C.panel, boxShadow: "0 1px 3px rgba(27,30,36,0.10)", color: C.ink, fontWeight: 700 } : { color: C.inkSoft, fontWeight: 600 }}
              className="h-9 px-4 rounded-full text-[13px]">{label}</button>
          ))}
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-6 items-start">
          <section className={mobilePane === "foro" ? "" : "hidden md:block"}>
            <button onClick={() => setShowComposer(true)} style={{ background: C.panel, boxShadow: SH.card }} className="w-full flex items-center gap-3 px-4 h-14 rounded-full mb-5 text-left">
              <div style={{ background: C.ink, color: C.paper }} className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">{(profile?.name || "?").charAt(0).toUpperCase()}</div>
              <span className="text-[14px] flex-1" style={{ color: C.inkSoft }}>¿Qué quieres compartir con el equipo?</span>
              <span style={{ background: C.signalSoft, color: C.signal }} className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"><Plus size={16} /></span>
            </button>

            <div className="flex gap-1.5 overflow-x-auto mb-5 -mx-1 px-1">
              {FILTERS.map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)}
                  style={filter === key ? { background: C.ink, color: C.paper, fontWeight: 700 } : { background: C.panel, boxShadow: SH.soft, color: C.inkMedium, fontWeight: 500 }}
                  className="h-[30px] px-3.5 rounded-full text-[12.5px] flex-shrink-0">{label}</button>
              ))}
            </div>

            {pinned.length > 0 && (
              <div className="mb-6">
                <div className="text-[11.5px] font-bold tracking-[0.09em] mb-2.5 flex items-center gap-1.5" style={{ color: C.inkSoft }}>
                  <Pin size={12} /> FIJADOS
                </div>
                <div className="flex gap-3 overflow-x-auto -mx-1 px-1 pb-1">
                  {pinned.map((post) => <PostCard key={post.id} post={post} isAdmin={isAdmin} onTogglePin={togglePin} compact />)}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3.5">
              {visible.length === 0 && <p className="text-sm text-center py-10" style={{ color: C.inkSoft }}>Nada por aquí todavía.</p>}
              {visible.map((post) => <PostCard key={post.id} post={post} isAdmin={isAdmin} onTogglePin={togglePin} />)}
            </div>
          </section>

          <aside className={`flex flex-col gap-4 md:sticky ${mobilePane === "tools" ? "" : "hidden md:flex"}`} style={{ top: 40 }}>
            <PomodoroWidget added={myWidgets.includes("pomodoro")} onToggleAdd={() => toggleWidget("pomodoro")} />
            <MiniCalendarWidget tasks={tasks} added={myWidgets.includes("calendario")} onToggleAdd={() => toggleWidget("calendario")} onOpenTask={setSelectedTask} />
            <div style={{ border: `1.5px dashed ${C.hairline}`, color: C.inkFaint, borderRadius: R.xl }} className="p-5 flex flex-col items-center justify-center gap-1.5 text-center">
              <Plus size={18} />
              <span className="text-[12px] font-medium">Espacio para más widgets</span>
            </div>
          </aside>
        </div>
      </div>

      <BottomNav active="comunidad" profile={profile} onEquipo={() => setShowTeam(true)} />
      {showTeam && <TeamPanel onClose={() => setShowTeam(false)} profiles={profiles} tasks={tasks} onlineIds={onlineIds} />}
      {showComposer && <ComposerModal onClose={() => setShowComposer(false)} onSubmit={createPost} />}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(27,30,36,0.55)" }} onClick={() => setSelectedTask(null)}>
          <div style={{ background: C.panel, borderRadius: R.xxl }} className="w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>PENDIENTE</span>
              <button onClick={() => setSelectedTask(null)}><X size={18} style={{ color: C.inkMedium }} /></button>
            </div>
            <p className="text-sm font-semibold mb-1" style={{ color: C.ink }}>{selectedTask.title}</p>
            <p className="text-[12.5px]" style={{ color: C.inkSoft }}>{selectedTask.status} · vence {selectedTask.deadline}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PostCard({ post, isAdmin, onTogglePin, compact }) {
  const meta = TYPE_META[post.type] || TYPE_META.aviso;
  const Icon = meta.icon;
  const when = new Date(post.created_at).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
  return (
    <div style={{ background: C.panel, boxShadow: SH.card, borderRadius: R.xl }} className={compact ? "p-4 min-w-[220px] flex-shrink-0" : "p-4.5 p-[18px]"}>
      <div className="flex items-center justify-between mb-2">
        <span style={{ background: meta.chipBg, color: meta.chipInk }} className="text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <Icon size={11} /> {meta.label}
        </span>
        {isAdmin && (
          <button onClick={() => onTogglePin(post)} title={post.pinned ? "Desfijar" : "Fijar"}>
            <Pin size={14} style={{ color: post.pinned ? C.amberInk : C.inkFaint }} fill={post.pinned ? C.amberInk : "none"} />
          </button>
        )}
      </div>
      {post.title && <div className="text-sm font-bold mb-1" style={{ color: C.ink }}>{post.title}</div>}
      {post.body && <p className="text-[13px] mb-2" style={{ color: C.inkMedium }}>{post.body}</p>}
      {post.media_path && post.media_type?.startsWith("image/") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(post.media_path)} alt="" className="w-full max-h-72 object-cover rounded-[12px] mb-2" />
      )}
      {post.media_path && post.media_type?.startsWith("video/") && (
        <video src={mediaUrl(post.media_path)} controls className="w-full max-h-72 rounded-[12px] mb-2" />
      )}
      <div className="text-[11.5px]" style={{ color: C.inkFaint }}>{post.author_name} · {when}</div>
    </div>
  );
}

function ComposerModal({ onClose, onSubmit }) {
  const [type, setType] = useState("aviso");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [busy, setBusy] = useState(false);

  const needsMedia = type === "foto" || type === "video";

  const pickFile = (e) => {
    const f = e.target.files?.[0] || null;
    setFileError("");
    if (!f) { setFile(null); return; }
    if (!ALLOWED_MIME[type]?.includes(f.type)) {
      setFileError(type === "foto" ? "Formato no soportado. Usa JPG, PNG, GIF o WEBP." : "Formato no soportado. Usa MP4, MOV o WEBM.");
      setFile(null);
      return;
    }
    if (f.size > MAX_MEDIA_SIZE) {
      setFileError("El archivo pesa más de 30 MB.");
      setFile(null);
      return;
    }
    setFile(f);
  };

  const submit = async () => {
    if (!title.trim() && !body.trim() && !file) return;
    setBusy(true);
    await onSubmit({ type, title: title.trim(), body: body.trim(), file });
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(27,30,36,0.55)" }} onClick={onClose}>
      <div style={{ background: C.panel, borderRadius: R.xxl }} className="w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ boxShadow: `inset 0 -1px 0 ${C.hairline}` }}>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 20, color: C.ink }}>Compartir con el equipo</h2>
          <button onClick={onClose} style={{ background: C.subtle, color: C.inkMedium }} className="w-[30px] h-[30px] rounded-full flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="p-5 flex flex-col gap-3.5">
          <div>
            <label className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>Tipo</label>
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {Object.entries(TYPE_META).map(([key, m]) => (
                <button key={key} onClick={() => setType(key)}
                  style={type === key ? { background: C.ink, color: C.paper, fontWeight: 700 } : { background: C.panel, boxShadow: SH.soft, color: C.inkMedium, fontWeight: 500 }}
                  className="h-9 px-3.5 rounded-full text-[13px]">{m.emoji} {m.label}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>Título</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='Ej. "Cerramos temprano el viernes"' style={{ background: C.paper, borderRadius: R.md }} className="w-full px-3.5 py-2.5 text-sm mt-1.5 outline-none" />
          </div>
          <div>
            <label className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>Mensaje</label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Cuéntale al equipo..." style={{ background: C.paper, borderRadius: R.md }} className="w-full px-3.5 py-2.5 text-sm mt-1.5 outline-none resize-y" />
          </div>
          {needsMedia && (
            <div>
              <label className="text-[11.5px] font-bold tracking-[0.09em]" style={{ color: C.inkSoft }}>{type === "foto" ? "Foto" : "Video"}</label>
              <label style={{ background: C.paper, borderRadius: R.md, color: C.inkMedium }} className="w-full px-3.5 py-2.5 text-sm mt-1.5 flex items-center gap-2 cursor-pointer">
                <Upload size={15} />
                <span className="truncate">{file ? file.name : `Elegir ${type === "foto" ? "imagen" : "video"}...`}</span>
                <input type="file" accept={ALLOWED_MIME[type].join(",")} onChange={pickFile} className="hidden" />
              </label>
              {fileError && <p className="text-[11.5px] mt-1" style={{ color: C.urgent }}>{fileError}</p>}
              <p className="text-[11px] mt-1" style={{ color: C.inkFaint }}>Máximo 30 MB.</p>
            </div>
          )}
          <button onClick={submit} disabled={busy} style={{ background: C.ink, color: C.paper }} className="h-11 rounded-full text-sm font-bold mt-1 disabled:opacity-60">
            {busy ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </div>
    </div>
  );
}
