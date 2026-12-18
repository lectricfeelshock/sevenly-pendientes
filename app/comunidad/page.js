"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Plus, X, Pin, Megaphone, Image as ImageIcon, Video, Lightbulb, Upload, Heart, MessageCircle, Trash2 } from "lucide-react";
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
function avatarUrl(path) {
  if (!path) return null;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data?.publicUrl || null;
}
// CHANGES.md: en Comunidad se muestra el username si la persona lo configuró
// en Perfil; si no, su nombre real.
function displayNameOf(authorProfile, fallbackName) {
  return authorProfile?.username || authorProfile?.name || fallbackName || "—";
}

function Avatar({ path, name, size = 34 }) {
  const url = avatarUrl(path);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" style={{ width: size, height: size, borderRadius: 9999, objectFit: "cover" }} className="flex-shrink-0" />;
  }
  return (
    <div style={{ width: size, height: size, background: C.ink, color: C.paper, fontSize: size * 0.42 }} className="rounded-full flex items-center justify-center font-bold flex-shrink-0">
      {(name || "?").charAt(0).toUpperCase()}
    </div>
  );
}

export default function ComunidadPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [myWidgets, setMyWidgets] = useState([]);
  const [showTeam, setShowTeam] = useState(false);
  const { onlineIds } = usePresence(profile); // CHANGES.md #28
  const [filter, setFilter] = useState("todo");
  const [mobilePane, setMobilePane] = useState("foro"); // "foro" | "tools"
  const [showComposer, setShowComposer] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [profileModal, setProfileModal] = useState(null); // { authorId, fallbackName } | null

  const load = useCallback(async (userId) => {
    const [{ data: p }, { data: t }, { data: w }, { data: profs }, { data: lk }, { data: cm }] = await Promise.all([
      supabase.from("community_posts").select("*").order("created_at", { ascending: false }),
      supabase.from("tasks").select("id, title, status, deadline, assigned_to_id").eq("assigned_to_id", userId),
      supabase.from("profile_widgets").select("widget_key").eq("user_id", userId),
      supabase.from("profiles").select("*"),
      supabase.from("community_post_likes").select("*"),
      supabase.from("community_post_comments").select("*").order("created_at", { ascending: true }),
    ]);
    setPosts(p || []);
    setTasks(t || []);
    setMyWidgets((w || []).map((x) => x.widget_key));
    setProfiles(profs || []);
    setLikes(lk || []);
    setComments(cm || []);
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
  const openProfile = (authorId, fallbackName) => setProfileModal({ authorId, fallbackName });

  const toggleWidget = async (key) => {
    const has = myWidgets.includes(key);
    setMyWidgets((w) => (has ? w.filter((x) => x !== key) : [...w, key]));
    const { error } = has
      ? await supabase.from("profile_widgets").delete().eq("user_id", profile.id).eq("widget_key", key)
      : await supabase.from("profile_widgets").insert({ user_id: profile.id, widget_key: key });
    if (error) setMyWidgets((w) => (has ? [...w, key] : w.filter((x) => x !== key)));
  };

  const togglePin = async (post) => {
    const wasPinned = post.pinned;
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, pinned: !wasPinned } : p)));
    const { error } = await supabase.from("community_posts").update({ pinned: !wasPinned }).eq("id", post.id);
    if (error) setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, pinned: wasPinned } : p)));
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
    const { data, error } = await supabase
      .from("community_posts")
      .insert({ author_id: profile.id, author_name: profile.username || profile.name, type, title, body, media_path, media_type })
      .select()
      .single();
    if (error || !data) { alert(`No se pudo publicar (${error?.message || "intenta de nuevo"}).`); return; }
    setPosts((p) => [data, ...p]);
    setShowComposer(false);
  };

  const deletePost = async (post) => {
    if (!window.confirm("¿Borrar este post? No se puede deshacer.")) return;
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    const { error } = await supabase.from("community_posts").delete().eq("id", post.id);
    if (error) {
      alert(`No se pudo borrar (${error.message}).`);
      setPosts((prev) => [...prev, post].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }
  };

  const toggleLike = async (post) => {
    const existing = likes.find((l) => l.post_id === post.id && l.user_id === profile.id);
    if (existing) {
      setLikes((prev) => prev.filter((l) => l.id !== existing.id));
      const { error } = await supabase.from("community_post_likes").delete().eq("id", existing.id);
      if (error) setLikes((prev) => [...prev, existing]);
    } else {
      const temp = { id: `temp-${Date.now()}`, post_id: post.id, user_id: profile.id };
      setLikes((prev) => [...prev, temp]);
      const { data, error } = await supabase.from("community_post_likes").insert({ post_id: post.id, user_id: profile.id }).select().single();
      if (error) setLikes((prev) => prev.filter((l) => l.id !== temp.id));
      else setLikes((prev) => prev.map((l) => (l.id === temp.id ? data : l)));
    }
  };

  const addComment = async (post, text) => {
    const { data, error } = await supabase
      .from("community_post_comments")
      .insert({ post_id: post.id, author_id: profile.id, author_name: profile.username || profile.name, text })
      .select()
      .single();
    if (error || !data) { alert(`No se pudo comentar (${error?.message || "intenta de nuevo"}).`); return; }
    setComments((prev) => [...prev, data]);
  };

  const deleteComment = async (comment) => {
    setComments((prev) => prev.filter((c) => c.id !== comment.id));
    const { error } = await supabase.from("community_post_comments").delete().eq("id", comment.id);
    if (error) setComments((prev) => [...prev, comment]);
  };

  if (!ready) return <LoadingScreen />;

  const pinned = posts.filter((p) => p.pinned);
  const visible = posts.filter((p) => !p.pinned && (filter === "todo" || p.type === filter));
  const cardProps = { profile, profiles, isAdmin, likes, comments, onTogglePin: togglePin, onDelete: deletePost, onToggleLike: toggleLike, onAddComment: addComment, onDeleteComment: deleteComment, onOpenProfile: openProfile };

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
              <Avatar path={profile?.avatar_path} name={profile?.username || profile?.name} size={36} />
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
                  {pinned.map((post) => <PostCard key={post.id} post={post} {...cardProps} compact />)}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3.5">
              {visible.length === 0 && <p className="text-sm text-center py-10" style={{ color: C.inkSoft }}>Nada por aquí todavía.</p>}
              {visible.map((post) => <PostCard key={post.id} post={post} {...cardProps} />)}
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
      {profileModal && (
        <ProfileModal authorId={profileModal.authorId} fallbackName={profileModal.fallbackName} profiles={profiles} onClose={() => setProfileModal(null)} />
      )}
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

function ProfileModal({ authorId, fallbackName, profiles, onClose }) {
  const author = profiles.find((p) => p.id === authorId);
  const username = author?.username;
  const realName = author?.name || fallbackName;
  const topLine = username ? `@${username}` : (realName || "—");
  const showRealNameLine = !!username && !!realName;
  const photoUrl = avatarUrl(author?.avatar_path);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: "rgba(27,30,36,0.6)" }} onClick={onClose}>
      <div style={{ background: C.panel, borderRadius: R.xxl, boxShadow: SH.float }} className="w-full max-w-xs overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="relative" style={{ height: 340, background: C.subtle }}>
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div style={{ background: C.ink, color: C.paper, fontFamily: FONT_SERIF, fontSize: 84, fontWeight: 500 }} className="w-full h-full flex items-center justify-center">
              {(topLine.replace("@", "") || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.85)", color: C.ink }} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-bold truncate" style={{ color: C.ink }}>{topLine}</div>
            {showRealNameLine && <div className="text-[12.5px] truncate" style={{ color: C.inkSoft }}>{realName}</div>}
          </div>
          {author?.job_title && (
            <span style={{ background: C.ink, color: C.paper }} className="text-[12px] font-semibold px-3.5 py-2.5 rounded-full flex-shrink-0 whitespace-nowrap">{author.job_title}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, profile, profiles, isAdmin, likes, comments, onTogglePin, onDelete, onToggleLike, onAddComment, onDeleteComment, onOpenProfile, compact }) {
  const [showComments, setShowComments] = useState(false);
  const meta = TYPE_META[post.type] || TYPE_META.aviso;
  const when = new Date(post.created_at).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
  const author = profiles.find((p) => p.id === post.author_id);
  const name = displayNameOf(author, post.author_name);
  const isOwner = post.author_id === profile.id;
  const canDelete = isOwner || isAdmin;
  const postLikes = likes.filter((l) => l.post_id === post.id);
  const liked = postLikes.some((l) => l.user_id === profile.id);
  const postComments = comments.filter((c) => c.post_id === post.id);

  return (
    <div style={{ background: C.panel, boxShadow: SH.card, borderRadius: R.xl }} className={compact ? "p-4 min-w-[240px] flex-shrink-0" : "p-4.5 p-[18px]"}>
      <div className="flex items-center justify-between mb-2.5">
        <button onClick={() => onOpenProfile(post.author_id, post.author_name)} className="flex items-center gap-2.5 min-w-0 text-left">
          <Avatar path={author?.avatar_path} name={name} size={34} />
          <div className="min-w-0">
            <div className="text-[13px] font-bold truncate" style={{ color: C.ink }}>{name}</div>
            <div className="text-[11px] flex items-center gap-1" style={{ color: C.inkFaint }}>
              <meta.icon size={10} /> {meta.label} · {when}
            </div>
          </div>
        </button>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {isAdmin && (
            <button onClick={() => onTogglePin(post)} title={post.pinned ? "Desfijar" : "Fijar"}>
              <Pin size={14} style={{ color: post.pinned ? C.amberInk : C.inkFaint }} fill={post.pinned ? C.amberInk : "none"} />
            </button>
          )}
          {canDelete && (
            <button onClick={() => onDelete(post)} title="Borrar post">
              <Trash2 size={14} style={{ color: C.inkFaint }} />
            </button>
          )}
        </div>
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
      <div className="flex items-center gap-4 mt-1">
        <button onClick={() => onToggleLike(post)} className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: liked ? C.urgent : C.inkSoft }}>
          <Heart size={15} fill={liked ? C.urgent : "none"} /> {postLikes.length > 0 ? postLikes.length : "Me gusta"}
        </button>
        <button onClick={() => setShowComments((v) => !v)} className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: C.inkSoft }}>
          <MessageCircle size={15} /> {postComments.length > 0 ? postComments.length : "Comentar"}
        </button>
      </div>
      {showComments && (
        <CommentsSection post={post} profile={profile} profiles={profiles} comments={postComments} isAdmin={isAdmin}
          onAddComment={onAddComment} onDeleteComment={onDeleteComment} onOpenProfile={onOpenProfile} />
      )}
    </div>
  );
}

function CommentsSection({ post, profile, profiles, comments, isAdmin, onAddComment, onDeleteComment, onOpenProfile }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    await onAddComment(post, text.trim());
    setText("");
    setBusy(false);
  };

  return (
    <div className="mt-3 pt-3 flex flex-col gap-2.5" style={{ boxShadow: `inset 0 1px 0 ${C.hairlineSoft}` }}>
      {comments.map((c) => {
        const author = profiles.find((p) => p.id === c.author_id);
        const name = displayNameOf(author, c.author_name);
        const canDelete = c.author_id === profile.id || isAdmin;
        return (
          <div key={c.id} className="flex items-start gap-2">
            <button onClick={() => onOpenProfile(c.author_id, c.author_name)} className="flex-shrink-0 mt-0.5"><Avatar path={author?.avatar_path} name={name} size={26} /></button>
            <div className="flex-1 min-w-0 rounded-[12px] px-3 py-2" style={{ background: C.paper }}>
              <button onClick={() => onOpenProfile(c.author_id, c.author_name)} className="text-[12px] font-bold block" style={{ color: C.ink }}>{name}</button>
              <p className="text-[12.5px]" style={{ color: C.inkMedium }}>{c.text}</p>
            </div>
            {canDelete && (
              <button onClick={() => onDeleteComment(c)} title="Borrar comentario" className="flex-shrink-0 mt-1.5 opacity-50">
                <X size={12} style={{ color: C.inkFaint }} />
              </button>
            )}
          </div>
        );
      })}
      <div className="flex items-center gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Escribe un comentario..." style={{ background: C.paper, borderRadius: R.pill }} className="flex-1 px-3.5 py-2 text-[12.5px] outline-none" />
        <button onClick={submit} disabled={busy || !text.trim()} style={{ background: C.ink, color: C.paper }} className="text-[11.5px] font-bold px-3.5 py-2 rounded-full disabled:opacity-50 flex-shrink-0">Enviar</button>
      </div>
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

  const changeType = (key) => { setType(key); setFile(null); setFileError(""); };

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
                <button key={key} onClick={() => changeType(key)}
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
