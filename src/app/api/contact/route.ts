import { NextRequest, NextResponse } from "next/server";
import { renderContactEmail } from "./email-templates";
import { isRateLimited, validateContact } from "./request-policy";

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

export async function POST(req: NextRequest) {
  const result = validateContact(await req.json().catch(() => null));
  if (result.ignore) return NextResponse.json({ success: true });
  if (!result.data) return NextResponse.json({ error: result.error }, { status: 400 });
  const { fullName, email, message } = result.data;

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in an hour." },
      { status: 429 },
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

  // Confirmation is best effort. An inbox delivery must not be retried just because it failed.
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
