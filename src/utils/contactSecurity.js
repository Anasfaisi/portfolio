// Security validation, sanitization, and rate-limiting helpers for Contact.jsx.
// Pure JS (no React) so they stay easy to read and test directly in Node.

export const CONTACT_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 80,
  EMAIL_MAX: 254, // RFC 5321 maximum email address length
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 2000,
  MAILTO_MAX_URL: 1800, // Safe cross-browser/Windows mailto: length ceiling
  MIN_FILL_TIME_MS: 2500, // Fast submits under 2.5s are likely automated
  COOLDOWN_MS: 60000, // 60-second cooldown between successful submissions
  REQUEST_TIMEOUT_MS: 10000, // 10-second timeout for external API requests
  COOLDOWN_STORAGE_KEY: "portfolio_contact_last_submit_ms",
});

// Blocks query/header delimiters, whitespace, control chars, and invalid domains.
const EMAIL_PATTERN =
  /^[^\s@?&#;,<>"'\\/:]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

// Zero-width and BiDi override characters that can spoof displayed text.
const INVISIBLE_AND_BIDI_PATTERN = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

// ASCII control characters (0x00-0x1F, 0x7F) including CR, LF, and null byte.
// eslint-disable-next-line no-control-regex
const ALL_CONTROL_CHARS_PATTERN = /[\u0000-\u001F\u007F]/g;

// Control characters except tab (\x09) and newline (\x0A) for multiline messages.
// eslint-disable-next-line no-control-regex
const UNSAFE_MULTILINE_CHARS_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// In-memory backup so cooldown still works if localStorage is blocked or cleared.
let memoryLastSubmitMs = 0;

function stripInvisibleAndBidi(value) {
  if (typeof value !== "string") return "";
  const normalized = typeof value.normalize === "function" ? value.normalize("NFC") : value;
  return normalized.replace(INVISIBLE_AND_BIDI_PATTERN, "");
}

// Cleans single-line values (name, subject inputs) and removes CR/LF entirely.
export function sanitizeSingleLine(value) {
  return stripInvisibleAndBidi(value)
    .replace(ALL_CONTROL_CHARS_PATTERN, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Cleans multiline values (message body) while preserving readable line breaks.
export function sanitizeMultiline(value) {
  return stripInvisibleAndBidi(value)
    .replace(/\r\n?/g, "\n")
    .replace(UNSAFE_MULTILINE_CHARS_PATTERN, "")
    .trim();
}

// Allows only strict HTTPS URLs (no embedded credentials) or safe single-slash paths.
export function getSafeHref(rawHref) {
  if (typeof rawHref !== "string") return null;
  const trimmed = stripInvisibleAndBidi(rawHref).trim();

  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]")) return null;
  if (ALL_CONTROL_CHARS_PATTERN.test(trimmed)) return null;
  if (/\s/.test(trimmed)) return null;

  // Reject protocol-relative ("//evil.com") and backslash-normalized ("/\evil.com") URLs.
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.startsWith("\\")) {
    return null;
  }

  if (trimmed.startsWith("/")) {
    return trimmed.includes("\\") ? null : trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

// Strictly validates an email address and blocks mailto: query/header injection.
export function getSafeEmail(rawEmail) {
  if (typeof rawEmail !== "string") return null;
  const cleaned = stripInvisibleAndBidi(rawEmail).trim();

  if (!cleaned || cleaned.startsWith("[PLACEHOLDER]")) return null;
  if (cleaned.length > CONTACT_LIMITS.EMAIL_MAX) return null;
  if (ALL_CONTROL_CHARS_PATTERN.test(cleaned)) return null;
  if (!EMAIL_PATTERN.test(cleaned)) return null;

  const [localPart = "", domainPart = ""] = cleaned.split("@");
  if (!localPart || localPart.length > 64) return null;
  if (localPart.includes("..") || domainPart.includes("..")) return null;
  if (localPart.startsWith(".") || localPart.endsWith(".")) return null;

  return cleaned;
}

// Validates and sanitizes all contact form fields on submit.
export function validateContactForm({ name, email, message }) {
  const cleanName = sanitizeSingleLine(name);
  const cleanEmail = getSafeEmail(email);
  const cleanMessage = sanitizeMultiline(message);

  if (cleanName.length < CONTACT_LIMITS.NAME_MIN) {
    return {
      valid: false,
      error: `Please enter your name (at least ${CONTACT_LIMITS.NAME_MIN} characters).`,
      sanitized: null,
    };
  }

  if (cleanName.length > CONTACT_LIMITS.NAME_MAX) {
    return {
      valid: false,
      error: `Name must be ${CONTACT_LIMITS.NAME_MAX} characters or fewer.`,
      sanitized: null,
    };
  }

  if (!cleanEmail) {
    return {
      valid: false,
      error: "Please enter a valid email address.",
      sanitized: null,
    };
  }

  if (cleanMessage.length < CONTACT_LIMITS.MESSAGE_MIN) {
    return {
      valid: false,
      error: `Please enter a slightly longer message (at least ${CONTACT_LIMITS.MESSAGE_MIN} characters).`,
      sanitized: null,
    };
  }

  if (cleanMessage.length > CONTACT_LIMITS.MESSAGE_MAX) {
    return {
      valid: false,
      error: `Message must be ${CONTACT_LIMITS.MESSAGE_MAX} characters or fewer.`,
      sanitized: null,
    };
  }

  return {
    valid: true,
    error: "",
    sanitized: {
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    },
  };
}

// Builds a safe mailto: URI and rejects oversized links before handing off to the OS.
export function buildSafeMailtoUrl({ to, name, email, message }) {
  const safeTo = getSafeEmail(to);
  if (!safeTo) {
    return {
      ok: false,
      error: "Contact email is not configured properly.",
      url: null,
    };
  }

  const safeName = sanitizeSingleLine(name);
  const safeEmail = getSafeEmail(email) ?? "";
  const safeMessage = sanitizeMultiline(message);

  const subject = encodeURIComponent(`Portfolio inquiry from ${safeName}`);
  const body = encodeURIComponent(`Name: ${safeName}\nEmail: ${safeEmail}\n\n${safeMessage}`);
  const url = `mailto:${safeTo}?subject=${subject}&body=${body}`;

  if (url.length > CONTACT_LIMITS.MAILTO_MAX_URL) {
    return {
      ok: false,
      error:
        "Your message is too long for an email draft link. Please shorten it slightly or email me directly.",
      url: null,
    };
  }

  return { ok: true, error: "", url };
}

// Checks whether a Web3Forms public access key looks clean (no whitespace/control chars).
export function getSafeAccessKey(rawKey) {
  if (typeof rawKey !== "string") return "";
  const trimmed = stripInvisibleAndBidi(rawKey).trim();
  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]")) return "";
  if (ALL_CONTROL_CHARS_PATTERN.test(trimmed) || /\s/.test(trimmed)) return "";
  return trimmed;
}

// Reads the last submission time from memory + localStorage (safe if storage is blocked).
export function getRemainingCooldownMs(nowMs = Date.now()) {
  let storedMs = 0;
  try {
    const raw = globalThis.localStorage?.getItem(CONTACT_LIMITS.COOLDOWN_STORAGE_KEY);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= nowMs) {
      storedMs = parsed;
    }
  } catch {
    // Ignore storage access errors (private browsing, sandboxed iframes).
  }

  const lastMs = Math.max(memoryLastSubmitMs, storedMs);
  if (!lastMs) return 0;

  const elapsed = nowMs - lastMs;
  if (elapsed < 0 || elapsed >= CONTACT_LIMITS.COOLDOWN_MS) return 0;
  return CONTACT_LIMITS.COOLDOWN_MS - elapsed;
}

// Saves a successful submission timestamp for client-side cooldown enforcement.
export function recordSubmitTimestamp(nowMs = Date.now()) {
  memoryLastSubmitMs = nowMs;
  try {
    globalThis.localStorage?.setItem(CONTACT_LIMITS.COOLDOWN_STORAGE_KEY, String(nowMs));
  } catch {
    // Fallback remains active via memoryLastSubmitMs.
  }
}
