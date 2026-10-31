import type { APIRoute } from "astro";
import { site } from "../../config/site";
import { createRateLimit } from "../../lib/rateLimit";

export const prerender = false;

const MAX_BODY_BYTES = 10 * 1024;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rateLimit = createRateLimit({ windowMs: 60_000, limit: 5 });

const { protocol, host } = new URL(site.domain);
const ALLOWED_ORIGINS = new Set([site.domain, `${protocol}//www.${host}`, "http://localhost:4321"]);

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

function isAllowedOrigin(request: Request) {
  // Absent Origin means a direct server-side or curl call, which cannot be forged by a browser.
  const origin = request.headers.get("origin");
  return origin === null || ALLOWED_ORIGINS.has(origin);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export const POST: APIRoute = async ({ request }) => {
  if (!isAllowedOrigin(request)) {
    return json({ error: "forbidden origin" }, 403);
  }

  const limit = rateLimit.check(request);

  if (!limit.allowed) {
    return json({ error: "too many requests" }, 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    const size = Number(contentLength);
    if (!Number.isFinite(size) || size < 0) {
      return json({ error: "invalid content length" }, 400);
    }
    if (size > MAX_BODY_BYTES) {
      return json({ error: "request too large" }, 413);
    }
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return json({ error: "invalid request body" }, 400);
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return json({ error: "invalid request body" }, 400);
  }

  const body = payload as Record<string, unknown>;

  if (
    (body.subject !== undefined && typeof body.subject !== "string") ||
    (body.message !== undefined && typeof body.message !== "string") ||
    (body.email !== undefined && typeof body.email !== "string")
  ) {
    return json({ error: "invalid request body" }, 400);
  }

  // strip CR/LF so a crafted subject cannot inject extra email headers
  const subject =
    typeof body.subject === "string" ? body.subject.replace(/[\r\n]+/g, " ").trim() : "";
  const message = typeof body.message === "string" ? body.message : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!message.trim()) {
    return json({ error: "message is required" }, 400);
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return json({ error: `message too long (max ${MAX_MESSAGE_LENGTH} characters)` }, 400);
  }

  if (subject.length > MAX_SUBJECT_LENGTH) {
    return json({ error: `subject too long (max ${MAX_SUBJECT_LENGTH} characters)` }, 400);
  }

  if (email.length > MAX_EMAIL_LENGTH || (email && !EMAIL_PATTERN.test(email))) {
    return json({ error: "invalid email" }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error("send: RESEND_API_KEY is not configured");
    return json({ error: "email service unavailable" }, 503);
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: site.email,
        ...(email ? { reply_to: email } : {}),
        subject: subject || "New connection from portfolio",
        html: `<p><strong>From:</strong> ${escapeHtml(email || "Anonymous")}</p><p><strong>Message:</strong><br/>${escapeHtml(message).replaceAll("\n", "<br/>")}</p>`,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("send: resend request failed", response.status, detail.slice(0, 500));
      return json({ error: "failed to send email" }, 502);
    }

    return json({ success: true }, 200);
  } catch (error: unknown) {
    console.error("send: request failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "internal error" }, 500);
  }
};

export const ALL: APIRoute = async () =>
  new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      Allow: "POST",
    },
  });
