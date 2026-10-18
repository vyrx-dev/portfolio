import type { APIRoute } from "astro";

export const prerender = false;

const MAX_MESSAGE_LENGTH = 5000;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as {
      subject?: unknown;
      message?: unknown;
      email?: unknown;
    };

    const subject = typeof body.subject === "string" ? body.subject.replace(/[\r\n]+/g, " ").trim() : "";
    const message = typeof body.message === "string" ? body.message : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!message.trim()) {
      return new Response(JSON.stringify({ error: "message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return new Response(
        JSON.stringify({ error: `message too long (max ${MAX_MESSAGE_LENGTH} characters)` }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: "theamit.969@gmail.com",
        reply_to: email || undefined,
        subject: subject || "New connection from portfolio",
        html: `<p><strong>From:</strong> ${escapeHtml(email || "Anonymous")}</p><p><strong>Message:</strong><br/>${escapeHtml(message).replaceAll("\n", "<br/>")}</p>`,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return new Response(JSON.stringify({ error: errorData }), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "internal error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

export const ALL: APIRoute = async () =>
  new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json" },
  });
