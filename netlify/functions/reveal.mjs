import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
export default async (req) => {
  if (req.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const token = new URL(req.url).searchParams.get("token") || "";
  if (token.length < 30 || token.length > 100) return Response.json({ error: "Invalid reveal link." }, { status: 404 });
  const token_hash = createHash("sha256").update(token).digest("hex");
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await supabase.from("christmas_assignments").select("friend_name").eq("token_hash", token_hash).maybeSingle();
  if (error || !data) return Response.json({ error: "This reveal link is invalid." }, { status: 404 });
  return Response.json({ friend: data.friend_name }, { headers: { "Cache-Control": "no-store, private" } });
};
