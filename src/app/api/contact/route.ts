import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { renderContactEmail } from "./email-templates";

// ---------------------------------------------------------------------------
// In-memory rate limiter: max 3 submissions / IP / hour
// ---------------------------------------------------------------------------
const store = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 3;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (store.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) return true;
  store.set(ip, [...hits, now]);
  return false;
}

// ---------------------------------------------------------------------------
// Spam keyword filter
// ---------------------------------------------------------------------------
const SPAM_PATTERNS = [
  /\bviagra\b/i,
  /\bcasino\b/i,
  /\blottery\b/i,
  /\bfree\s+money\b/i,
  /\bclick\s+here\b/i,
  /\bbitcoin\b/i,
  /\bcrypto\s+investment\b/i,
  /https?:\/\//i,
];

function isSpam(text: string): boolean {
  return SPAM_PATTERNS.some((re) => re.test(text));
}

const contactBody = z.object({
  fullName: z.string().trim().default(""),
  email: z.string().trim().default(""),
  message: z.string().trim().default(""),
  _hp: z.string().optional(),
});

const emailAddress = z.email();

type ResendEmail = {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
};

async function sendEmail(apiKey: string, email: ResendEmail) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(email),
    signal: AbortSignal.timeout(10_000),
  });

  await response.body?.cancel();
  if (!response.ok) {
    throw new Error(`Resend returned HTTP ${response.status}`);
  }
}

// ---------------------------------------------------------------------------
// POST /api/contact
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  // Rate limit
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in an hour." },
      { status: 429 },
    );
  }

  // Parse body
  const body = contactBody.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { fullName, email, message, _hp } = body.data;

  // Honeypot: bots fill the hidden _hp field
  if (_hp) {
    return NextResponse.json({ success: true }); // silent reject
  }

  // Validation
  if (!fullName || !email || !message) {
    return NextResponse.json(
      { error: "All fields are required." },
      { status: 400 },
    );
  }
  if (!emailAddress.safeParse(email).success) {
    return NextResponse.json(
      { error: "Invalid email address." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { error: "Message is too short (min 10 characters)." },
      { status: 400 },
    );
  }
  if (message.length > 3000) {
    return NextResponse.json(
      { error: "Message is too long (max 3000 characters)." },
      { status: 400 },
    );
  }

  // Spam check
  if (isSpam(`${fullName} ${message}`)) {
    return NextResponse.json(
      { error: "Message was flagged as spam." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  const inbox = process.env.CONTACT_TO?.trim();
  if (!apiKey || !fromEmail || !inbox) {
    console.error("[contact] Set RESEND_API_KEY, RESEND_FROM_EMAIL, and CONTACT_TO");
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 500 },
    );
  }

  try {
    await sendEmail(apiKey, {
      from: `Portfolio Contact <${fromEmail}>`,
      to: [inbox],
      reply_to: email,
      subject: `📬 New collaboration request from ${fullName.replace(/[\r\n]+/g, " ")}`,
      html: await renderContactEmail("notification", {
        name: fullName,
        email,
        message,
      }),
    });
  } catch (err) {
    console.error("[contact] Failed to notify inbox:", err);
    return NextResponse.json(
      { error: "Failed to send email. Please try again." },
      { status: 500 },
    );
  }

  try {
    await sendEmail(apiKey, {
      from: `Nguyen Van Minh <${fromEmail}>`,
      to: [email],
      reply_to: inbox,
      subject: "Thanks for reaching out! 🙌",
      html: await renderContactEmail("confirmation", { name: fullName }),
    });
  } catch (err) {
    console.error("[contact] Failed to send confirmation:", err);
  }

  return NextResponse.json({ success: true });
}
