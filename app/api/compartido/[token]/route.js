import { createClient } from "@supabase/supabase-js";

// CHANGES.md #20: "Compartir" — la página pública /compartido/[token] nunca
// lee Supabase directo (no hay política pública de SELECT en share_links ni
// schedule_blocks): pasa siempre por aquí, con la service role key, y solo
// devuelve lo mínimo necesario — nunca credenciales ni nada fuera del día
// compartido de esa persona.
export async function GET(req, { params }) {
  const { token } = await params;

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { data: link } = await supabaseAdmin
    .from("share_links")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (!link) return Response.json({ error: "Esta liga no existe o ya no es válida." }, { status: 404 });
  if (new Date(link.expires_at) < new Date()) return Response.json({ error: "Esta liga ya expiró." }, { status: 410 });

  const { data: owner } = await supabaseAdmin.from("profiles").select("name").eq("id", link.owner_id).single();
  const today = new Date().toISOString().slice(0, 10);
  const { data: blocksRaw } = await supabaseAdmin
    .from("schedule_blocks")
    .select("id, task_id, start_minutes, duration_minutes")
    .eq("user_id", link.owner_id)
    .eq("date", today)
    .order("start_minutes", { ascending: true });

  const taskIds = (blocksRaw || []).map((b) => b.task_id);
  let tasksById = {};
  if (taskIds.length > 0) {
    const { data: tasksData } = await supabaseAdmin.from("tasks").select("id, title, category, urgency, status").in("id", taskIds);
    tasksById = Object.fromEntries((tasksData || []).map((t) => [t.id, t]));
  }

  const blocks = (blocksRaw || []).map((b) => {
    const task = tasksById[b.task_id];
    return {
      title: task?.title || "Pendiente",
      start_minutes: b.start_minutes,
      duration_minutes: b.duration_minutes,
      ...(link.include_breakdown ? { category: task?.category, urgency: task?.urgency, status: task?.status } : {}),
    };
  });

  return Response.json({
    ownerName: owner?.name || "—",
    date: today,
    includeBreakdown: link.include_breakdown,
    blocks,
  });
}
