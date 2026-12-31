# Contact Section OWASP Security Audit & Hardening Report

- **Date:** 2026-12-29
- **Scope:** Contact section of the Portfolio application
  - `src/components/Contact.jsx`
  - `src/utils/contactSecurity.js` (added during hardening)
  - `src/styles/global.css` (Contact subsection only)
  - `src/data/portfolio.js` (read-only review)
  - `index.html` (read-only review)
- **Authorization & Safety:** All checks were performed offline via manual source review and local Node.js test scripts. No traffic or test payloads were sent to any external service (such as `api.web3forms.com`).

---

## 1. Methodology

The contact section was reviewed against OWASP principles:

- **OWASP Top 10:2021** — A01 (Broken Access Control), A03 (Injection), A04 (Insecure Design), A05 (Security Misconfiguration), A09 (Security Logging and Monitoring Failures)
- **OWASP Cheat Sheets** — Input Validation, Cross-Site Scripting Prevention, Email Header / `mailto:` Injection Prevention, Unvalidated Redirects and Forwards, Automated Threats (Anti-Automation)

Each check used two steps:

1. **Static code inspection** of `Contact.jsx`, `portfolio.js`, and `index.html`.
2. **Offline adversarial input testing** in Node.js against the original validation functions first, and then against the hardened `src/utils/contactSecurity.js` module.

---

## 2. Findings Summary

| ID     | OWASP Category                 | Severity | Issue                                                                                                                | Pre-Fix Result                                                                  | Post-Fix Status                                                 |
| ------ | ------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| SEC-01 | A03: Injection                 | High     | Weak `getSafeEmail()` allowed `mailto:` query/header injection & invalid addresses                                   | Bypassed by `@`, query strings, CRLF, and BiDi chars                            | Fixed                                                           |
| SEC-02 | A01 / A03: URI Validation      | Medium   | `getSafeHref()` allowed protocol-relative, backslash-normalized, `http://`, userinfo, and control-char URLs          | Bypassed by `//evil.example`, `/\evil.example`, userinfo, `\n`                  | Fixed                                                           |
| SEC-03 | A03: Injection / Spoofing      | Medium   | No CRLF, null-byte, zero-width, or BiDi control-character sanitization on form inputs                                | Accepted raw `\r\n`, `\x00`, `\u200B`, `\u202E`                                 | Fixed                                                           |
| SEC-04 | A03 / A04: Unbounded Input     | Medium   | Missing `minLength` / `maxLength` and no `mailto:` total URL length cap                                              | Allowed oversized payloads causing broken `mailto:` handoff or wasted bandwidth | Fixed                                                           |
| SEC-05 | A04: Insecure Design           | Medium   | No anti-automation defenses (honeypot, fill-time check, client cooldown)                                             | Instant automated repeat submits allowed                                        | Fixed (defense-in-depth; server-side still needed for API mode) |
| SEC-06 | A04: Insecure Design           | Low      | Double-submit race condition (async React state only)                                                                | Rapid submits before re-render could fire twice                                 | Fixed (`useRef` lock)                                           |
| SEC-07 | A05: Security Misconfiguration | Medium   | `fetch()` lacked timeout, `credentials: "omit"`, `referrerPolicy`, JSON `Content-Type` check, and safe error mapping | Hanging requests locked form; raw external API `result.message` rendered        | Fixed                                                           |
| SEC-08 | A05: Security Misconfiguration | Low      | `accessKey` configuration lived only in tracked `src/data/portfolio.js`                                              | Risk of someone accidentally pasting a private key into Git                     | Mitigated (`import.meta.env.VITE_WEB3FORMS_KEY` preferred)      |
| SEC-09 | A05: Security Misconfiguration | Info     | Missing production HTTP security headers (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) | Not set in static repo                                                          | Documented for hosting config (see Section 5)                   |
| SEC-10 | A04: Privacy / Abuse           | Info     | Plaintext email exposed in `portfolio.js` and compiled bundle                                                        | Scrapers can harvest `anasofficial008@gmail.com`                                | Residual risk documented (see Section 5)                        |

---

## 3. Detailed Test Methods & Observations

### SEC-01 — Weak Email Validation & `mailto:` Query/Header Injection

- **OWASP:** A03:2021 Injection / Input Validation Cheat Sheet
- **Method:** Passed malformed addresses into the original `getSafeEmail()` (`!trimmed.includes("@")`).
- **Pre-fix observations:**
  - `"@"` → returned `"@"` (accepted)
  - `"   @   "` → returned `"@"` (accepted)
  - `"a@b.com?bcc=attacker@evil.example&subject=Injected"` → returned verbatim (accepted — injects extra `mailto:` parameters)
  - `"user\r\nBcc: attacker@evil.example@x.com"` → returned verbatim (accepted — contains CRLF control characters)
  - `"javascript:alert(1)@example.com"` → returned verbatim (accepted)
  - `"\u200B\u202E@example.com"` → returned verbatim (accepted — zero-width + BiDi override spoofing)
  - Visitor email input in `handleSubmit()` relied only on HTML5 `type="email"`, which can be bypassed via DevTools or `novalidate`.
- **Remediation:** Replaced with strict RFC-aligned validation in `getSafeEmail()` inside `src/utils/contactSecurity.js` (length ≤ 254, local part ≤ 64, no consecutive/leading/trailing dots, no control chars, no `? & # ; , < > " ' \ / :` delimiters, invisible/BiDi stripping) and enforced it inside `validateContactForm()` on submit.
- **Post-fix observation:** All malformed inputs above return `null` and show a clear inline error.

### SEC-02 — Social Link URI Validation (`getSafeHref`)

- **OWASP:** A01:2021 Broken Access Control / Unvalidated Redirects Cheat Sheet
- **Method:** Passed URL edge cases into the original `getSafeHref()`.
- **Pre-fix observations:**
  - `"https://github.com/Anasfaisi"` → accepted
  - `"http://example.com"` → accepted (unencrypted HTTP)
  - `"//evil.example/phish"` → accepted (protocol-relative bypass of `startsWith("/")`)
  - `"/\\evil.example/phish"` → accepted (Chromium browsers normalize `/\` to `//`)
  - `"https://user:pass@evil.example"` → accepted (embedded credentials / phishing risk)
  - `"https://evil.example/\nfoo"` → accepted (newline inside URL)
  - `"javascript:alert(1)"` → blocked (`null`)
  - `"data:text/html,<script>alert(1)</script>"` → blocked (`null`)
- **Remediation:** Rewrote `getSafeHref()` to reject whitespace, control chars, `//`, `/\`, `\`, embedded `username`/`password`, and non-`https:` schemes via `new URL()`.
- **Post-fix observation:** Only valid `https://` URLs (without credentials) and clean single-slash relative paths are accepted.

### SEC-03 — Control Characters, CRLF & Unicode BiDi Spoofing

- **OWASP:** A03:2021 Injection
- **Method:** Tested form values containing `\r\n`, `\x00`, `\x07`, zero-width spaces (`\u200B`, `\u200C`), and BiDi override characters (`\u202E`).
- **Pre-fix observations:**
  - Values containing only `\u200B\u200C   ` passed naive `.trim()` checks if non-empty.
  - `name` retained `\r\n`, which some desktop email clients decode from `%0D%0A` inside `mailto:` `Subject:` headers.
- **Remediation:** Added `sanitizeSingleLine()` (strips all ASCII control chars, invisible/BiDi chars, collapses whitespace) for `name`, and `sanitizeMultiline()` (normalizes newlines to `\n`, removes unsafe control chars + invisible/BiDi chars) for `message`.
- **Post-fix observation:** Verified `sanitizeSingleLine("Alice\r\nBcc: evil@x.com\x00\u202E")` → `"Alice Bcc: evil@x.com"`; subject portion of `buildSafeMailtoUrl()` contains no `%0D` or `%0A`; invisible-only names are rejected.

### SEC-04 — Unbounded Input Lengths & `mailto:` Overflow

- **OWASP:** A03:2021 / A04:2021 Insecure Design (Resource Exhaustion / DoS)
- **Method:** Static inspection of `<input>`/`<textarea>` attributes and testing `buildSafeMailtoUrl()` with a 1,900-character message.
- **Pre-fix observations:**
  - No `minLength` or `maxLength` attributes on any field.
  - No JavaScript length caps or `mailto:` URI length check (Windows/browsers truncate or silently fail `mailto:` links beyond ~2,000 characters).
- **Remediation:** Added `CONTACT_LIMITS` (`NAME_MIN: 2`, `NAME_MAX: 80`, `EMAIL_MAX: 254`, `MESSAGE_MIN: 10`, `MESSAGE_MAX: 2000`, `MAILTO_MAX_URL: 1800`) enforced both as HTML attributes and in JS, plus a live character counter for the message field.
- **Post-fix observation:** Messages exceeding 2,000 chars are rejected by `validateContactForm()`; `mailto:` URIs exceeding 1,800 chars return a safe user-facing error instead of failing silently.

### SEC-05 — Anti-Automation & Spam Controls

- **OWASP:** A04:2021 Insecure Design (OWASP Automated Threats)
- **Method:** Static review of `handleSubmit()` and form markup.
- **Pre-fix observations:**
  - No honeypot field.
  - No minimum form-fill timing check.
  - No cooldown between submissions.
- **Remediation:**
  - Added visually hidden honeypot field `botcheck` (`.contact-hp` off-screen positioning, `tabIndex={-1}`, `aria-hidden="true"`, `autoComplete="off"`, `data-1p-ignore="true"`, `data-lpignore="true"`).
  - Added mount-time check (`MIN_FILL_TIME_MS: 2500`) using `useRef` initialized in `useEffect`.
  - Added 60-second client-side cooldown (`recordSubmitTimestamp()` / `getRemainingCooldownMs()`) backed by both in-memory state and `localStorage` with `try/catch` fallback.
- **Post-fix observation:** Bots filling `botcheck` get a quiet neutral response without firing any network call or `mailto:` handoff; instant submits and rapid repeat submits are blocked in the UI.
- **Important limitation:** Client-side checks are defense-in-depth only. Attackers can bypass the browser entirely and POST directly to Web3Forms once an access key is enabled (see Section 5).

### SEC-06 — Double-Submit Race Condition

- **OWASP:** A04:2021 Insecure Design
- **Method:** Reviewed how `isSubmitting` was tracked.
- **Pre-fix observation:** `isSubmitting` depended on React state (`status.type === "submitting"`), which updates asynchronously. Two rapid submits before a re-render could trigger duplicate requests or email drafts.
- **Remediation:** Added a synchronous `inFlightRef = useRef(false)` guard released inside `finally`.

### SEC-07 — External API Fetch & Error-Handling Hardening

- **OWASP:** A05:2021 Security Misconfiguration / A09:2021 Logging & Monitoring
- **Method:** Reviewed `fetch("https://api.web3forms.com/submit", ...)` in `Contact.jsx`.
- **Pre-fix observations:**
  - No timeout (`AbortController`) — a hung request locked the submit button forever.
  - Did not set `credentials: "omit"` or `referrerPolicy: "no-referrer"`.
  - Called `response.json()` without checking `Content-Type`.
  - Rendered raw external API text (`result?.message`) in the status banner.
  - Used `role="status"` instead of `role="alert"` for error messages.
- **Remediation:** Added 10s `AbortController` timeout, `credentials: "omit"`, `referrerPolicy: "no-referrer"`, strict `application/json` check, `result?.success === true` check, safe generic error messages (including dedicated 429 and timeout messages), and `role="alert"` / `aria-live="assertive"` for errors.

### SEC-08 — Configuration / Secrets Hygiene

- **OWASP:** A05:2021 Security Misconfiguration
- **Method:** Reviewed `src/data/portfolio.js` (`contact.accessKey`).
- **Observation:** `accessKey` is currently empty (`""`), so no secret is leaked today. While Web3Forms keys are public form identifiers by design, placing config directly in committed JS files can encourage accidentally committing private keys later.
- **Remediation:** Updated `Contact.jsx` to prefer `import.meta.env.VITE_WEB3FORMS_KEY` (with `getSafeAccessKey()` validation) while keeping `portfolio.contact.accessKey` as a fallback. Note: any `VITE_*` variable is still bundled into client JS, so never store private SMTP passwords or secret API tokens in `VITE_*` variables.

---

## 4. Controls Already Present (Passed Pre-Fix)

- **Cross-Site Scripting (XSS) Prevention:** React JSX auto-escapes all rendered strings (`status.text`, `contactEmail`, `location`). No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` usage exists in `Contact.jsx`.
- **Reverse Tabnabbing Protection:** Social profile links already include `target="_blank" rel="noopener noreferrer"`.
- **Placeholder Filtering:** Existing code already skipped empty values and `[PLACEHOLDER]` entries.

---

## 5. Residual Risks & Deployment Checklist

Client-side code in a static SPA cannot enforce server-side security boundaries. When deploying this portfolio (especially if you enable Web3Forms), complete these items:

1. **Server-Side Anti-Spam / Rate Limiting:**
   - Enable Web3Forms' built-in **hCaptcha / Turnstile** protection and domain allowlisting in the Web3Forms dashboard.
   - If you ever move to a custom backend/serverless endpoint, enforce IP-based rate limiting, schema validation, and CORS allowlisting on the server.
2. **HTTP Security Headers (set at your host: Vercel, Netlify, Cloudflare Pages, Nginx, or CloudFront):**
   - `Content-Security-Policy`: restrict `default-src 'self'`, allow Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), and `connect-src 'self' https://api.web3forms.com` (plus `frame-ancestors 'none'`).
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
3. **Email Harvesting Exposure (SEC-10):**
   - `anasofficial008@gmail.com` is visible in plaintext in `src/data/portfolio.js` and the built bundle.
   - To reduce spam, consider using a dedicated public alias email or switching exclusively to a form backend / serverless proxy without rendering the raw email address in the DOM.
4. **Secrets Hygiene:**
   - Never put private API keys, SMTP credentials, or webhook secrets inside `src/data/portfolio.js` or any `VITE_*` environment variable.

---

## 6. Post-Fix Verification

- **Unit Security Suite (`verify_contact_security.mjs` against `src/utils/contactSecurity.js`):** `26 / 26 PASS`, `0 FAIL`
- **Linter (`npm run lint` / `oxlint`):** `0 warnings and 0 errors` (13 files)
- **Production Build (`npm run build` / `vite build`):** succeeded cleanly (`✓ built in 982ms`)
