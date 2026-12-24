import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { PAGES, STAFF_KEY, STAFF_PASSWORD, renderPage, searchPage } from "./case/sites";

const http = httpRouter();
const html = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'" } });
http.route({ pathPrefix: "/web/", method: "GET", handler: httpAction(async (_ctx, req) => {
  const u = new URL(req.url); const path = u.pathname.split("/web/")[1] ?? "";
  if (path === "search") return html(searchPage(u.searchParams.get("q") ?? ""));
  const p = Object.hasOwn(PAGES, path) ? PAGES[path] : undefined;
  return p ? html(renderPage(path, p)) : html(renderPage("404", { site: "万维门户", title: "未找到页面", theme: "directory", html: `<h1>404</h1><p>你要访问的页面已移动，或从未存在。<a href="./">返回目录</a></p>` }), 404);
}) });
http.route({ path: "/web/halcyon-staff", method: "POST", handler: httpAction(async (_ctx, req) => {
  const f = new URLSearchParams((await req.text()).slice(0, 500)); const norm = (s: string | null) => (s ?? "").toUpperCase().replace(/[^A-Z]/g, "");
  const passRaw = (f.get("pass") ?? "").trim();
  if (norm(f.get("user")) === "OMARSH" && (norm(passRaw) === STAFF_PASSWORD || /^三趾鸥号?$/.test(passRaw))) return html(renderPage(`mail-${STAFF_KEY}`, PAGES[`mail-${STAFF_KEY}`]));
  return html(renderPage("halcyon-staff", { ...PAGES["halcyon-staff"], html: `<p style="color:#a00"><b>用户名或密码不正确。</b></p>` + PAGES["halcyon-staff"].html }), 401);
}) });

// Photon deliveries: HMAC over the raw body, five-minute replay window, constant-time compare.
http.route({ path: "/photon", method: "POST", handler: httpAction(async (ctx, req) => {
  const secret = process.env.SPECTRUM_WEBHOOK_SECRET; if (!secret) return new Response("not configured", { status: 503 });
  const raw = await req.text(); const ts = req.headers.get("x-spectrum-timestamp"); const sig = req.headers.get("x-spectrum-signature");
  if (!ts || !sig || raw.length > 100_000 || !(Math.abs(Date.now() / 1000 - Number(ts)) <= 300)) return new Response("bad request", { status: 400 });
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const want = "v0=" + [...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`v0:${ts}:${raw}`)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  let diff = want.length ^ sig.length; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ (sig.charCodeAt(i) || 0); if (diff) return new Response("unauthorized", { status: 401 });
  let m; try { m = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }
  if (m?.event !== "messages" || m.message?.direction !== "inbound" || m.message?.content?.type !== "text" || m.space?.type === "group") return new Response("ok");
  const spaceId = String(m.space.id); let reply = await ctx.runMutation(internal.wireData.inbound, { messageId: String(m.message.id), spaceId, text: String(m.message.content.text).slice(0, 500) });
  if (reply?.startsWith("HINT:")) reply = await ctx.runQuery(internal.wireData.nudge, { roomId: reply.slice(5) as Id<"rooms"> });
  if (reply) await ctx.scheduler.runAfter(0, internal.wire.deliver, { spaceId, text: reply });
  return new Response("ok");
}) });
export default http;
