import { z } from "zod";

// The limit applies per server instance. Expire inactive senders without a background timer.
const store = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 3;
let nextCleanup = 0;

export function isRateLimited(ip: string, now = Date.now()): boolean {
  if (now >= nextCleanup) {
    for (const [sender, hits] of store) {
      if (hits[hits.length - 1] <= now - WINDOW_MS) store.delete(sender);
    }
    nextCleanup = now + WINDOW_MS;
  }

  const hits = (store.get(ip) ?? []).filter((time) => time > now - WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) return true;
  store.set(ip, [...hits, now]);
  return false;
}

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

export function validateContact(input: unknown) {
  const body = contactBody.safeParse(input);
  if (!body.success) return { error: "Invalid request." };

  const { fullName, email, message, _hp } = body.data;
  // Treat a filled honeypot as a silent success without sending either email.
  if (_hp) return { ignore: true };
  if (!fullName || !email || !message) return { error: "All fields are required." };
  if (!emailAddress.safeParse(email).success) return { error: "Invalid email address." };
  if (message.length < 10) return { error: "Message is too short (min 10 characters)." };
  if (message.length > 3000) return { error: "Message is too long (max 3000 characters)." };
  if (isSpam(`${fullName} ${message}`)) return { error: "Message was flagged as spam." };

  return { data: { fullName, email, message } };
}
