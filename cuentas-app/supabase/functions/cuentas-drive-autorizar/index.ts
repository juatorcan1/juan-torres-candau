// Edge Function cuentas-drive-autorizar: da de alta el permiso de Google Drive de "Las cuentas de Juan".
// Se abre una vez con ?k=<llave de un solo uso> (secreto DRIVE_AUTORIZAR_LLAVE): lleva a la pantalla de
// consentimiento de Google y, a la vuelta, cambia el código por el refresh token y lo guarda en
// cuentas_secretos (nombre "google_drive"), de donde lo lee cuentas-drive. El token no sale del servidor.
// Sin el secreto DRIVE_AUTORIZAR_LLAVE la función no hace nada: se quita al terminar.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.0";

const SCOPE = "https://www.googleapis.com/auth/drive";
const txt = (s: string, status = 200) => new Response(s, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

Deno.serve(async (req: Request) => {
  const llave = Deno.env.get("DRIVE_AUTORIZAR_LLAVE")?.trim();
  const id = Deno.env.get("GOOGLE_OAUTH_CLIENT_ID")?.trim(), secret = Deno.env.get("GOOGLE_OAUTH_CLIENT_SECRET")?.trim();
  if (!llave || !id || !secret) return txt("Cerrado.", 403);
  const u = new URL(req.url);
  const redirect = `${Deno.env.get("SUPABASE_URL")}/functions/v1/cuentas-drive-autorizar`;
  const code = u.searchParams.get("code");
  if (!code) {
    if (u.searchParams.get("k") !== llave) return txt("Cerrado.", 403);
    const g = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    g.search = new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: "code", scope: SCOPE, access_type: "offline", prompt: "consent", state: llave }).toString();
    return Response.redirect(g.toString(), 302);
  }
  if (u.searchParams.get("state") !== llave) return txt("Cerrado.", 403);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, code, redirect_uri: redirect, grant_type: "authorization_code" }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token) return txt("Google no ha dado el permiso: " + (j.error_description || j.error || r.status), 502);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: socios, error: e1 } = await admin.from("cuentas_usuarios").select("user_id");
  if (e1 || !socios?.length) return txt("No encuentro al usuario de las cuentas.", 500);
  const { error } = await admin.from("cuentas_secretos").upsert(
    socios.map((s: { user_id: string }) => ({ user_id: s.user_id, nombre: "google_drive", valor: { refresh_token: j.refresh_token }, updated_at: new Date().toISOString() })),
  );
  if (error) return txt("No he podido guardar el permiso: " + error.message, 500);
  return txt("Hecho: el permiso de Google Drive de Las cuentas de Juan esta guardado. Ya puedes cerrar esta pestana.");
});
