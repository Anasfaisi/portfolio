import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import portfolio from "../data/portfolio.js";
import {
  CONTACT_LIMITS,
  buildSafeMailtoUrl,
  getRemainingCooldownMs,
  getSafeAccessKey,
  getSafeEmail,
  getSafeHref,
  recordSubmitTimestamp,
  validateContactForm,
} from "../utils/contactSecurity.js";

// Shared scroll reveal animation: fades columns in once on scroll.
const revealAnimation = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: "easeOut" },
};

function MailIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

// Inline SVG icons matching common social labels with a generic link fallback.
function SocialIcon({ label }) {
  const key = label?.trim().toLowerCase() ?? "";

  if (key === "github") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    );
  }

  if (key === "linkedin") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6Z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }

  if (key === "x" || key === "twitter") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 4l11.733 16h4.267l-11.733-16z" />
        <path d="M4 20l6.768-6.768m2.46-2.46L20 4" />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
    </svg>
  );
}

export default function Contact() {
  const { contact = {}, socials = [] } = portfolio;
  const contactEmail = getSafeEmail(contact.email ?? portfolio.profile?.email);
  const location = contact.location?.trim() || portfolio.profile?.location?.trim() || "";
  const pitch = contact.pitch?.trim() || "";

  // Prefer VITE_WEB3FORMS_KEY from env (still public in static builds) over hardcoded config.
  const accessKey = getSafeAccessKey(
    import.meta.env.VITE_WEB3FORMS_KEY || contact.accessKey
  );

  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const isSubmitting = status.type === "submitting";

  // Synchronous ref guards prevent double-submits before React re-renders.
  const inFlightRef = useRef(false);
  const formLoadedAtRef = useRef(0);

  // Record mount time inside useEffect so rendering stays pure.
  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.type !== "idle" && status.type !== "submitting") {
      setStatus({ type: "idle", text: "" });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Prevent concurrent submissions from rapid clicks or repeated Enter presses.
    if (inFlightRef.current) return;

    // 1. Honeypot check: bots that fill hidden fields get a quiet fake success.
    if (honeypot.trim() !== "") {
      setFormData({ name: "", email: "", message: "" });
      setHoneypot("");
      setStatus({
        type: "success",
        text: "Thanks for reaching out! Your request has been processed.",
      });
      return;
    }

    // 2. Minimum fill-time check: flags instant automated submissions.
    const now = Date.now();
    if (
      formLoadedAtRef.current > 0 &&
      now - formLoadedAtRef.current < CONTACT_LIMITS.MIN_FILL_TIME_MS
    ) {
      setStatus({
        type: "error",
        text: "Please take a moment to review your message before sending.",
      });
      return;
    }

    // 3. Client-side cooldown check: limits accidental or scripted spam bursts.
    const remainingMs = getRemainingCooldownMs(now);
    if (remainingMs > 0) {
      const waitSeconds = Math.ceil(remainingMs / 1000);
      setStatus({
        type: "error",
        text: `Please wait ${waitSeconds} seconds before sending another message.`,
      });
      return;
    }

    // 4. Strict sanitization and length/format validation (runs even if HTML rules are bypassed).
    const validation = validateContactForm(formData);
    if (!validation.valid) {
      setStatus({ type: "error", text: validation.error });
      return;
    }

    const { name, email, message } = validation.sanitized;

    // Default mode: open the visitor's email app when no Web3Forms key is configured.
    if (!accessKey) {
      const mailtoResult = buildSafeMailtoUrl({
        to: contactEmail,
        name,
        email,
        message,
      });

      if (!mailtoResult.ok) {
        setStatus({ type: "error", text: mailtoResult.error });
        return;
      }

      inFlightRef.current = true;
      try {
        recordSubmitTimestamp(now);
        formLoadedAtRef.current = now;
        window.location.href = mailtoResult.url;
        setStatus({
          type: "success",
          text: "Opening your email app with your message ready to send.",
        });
      } finally {
        inFlightRef.current = false;
      }
      return;
    }

    // Web3Forms mode: submits directly with timeout, omitted credentials, and strict response checks.
    inFlightRef.current = true;
    setStatus({ type: "submitting", text: "Sending message..." });

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      CONTACT_LIMITS.REQUEST_TIMEOUT_MS
    );

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          botcheck: honeypot,
          name,
          email,
          message,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.toLowerCase().includes("application/json");
      const result = isJson ? await response.json() : null;

      if (response.ok && result?.success === true) {
        recordSubmitTimestamp(Date.now());
        formLoadedAtRef.current = Date.now();
        setFormData({ name: "", email: "", message: "" });
        setHoneypot("");
        setStatus({
          type: "success",
          text: "Thanks for reaching out! Your message has been sent.",
        });
      } else if (response.status === 429) {
        setStatus({
          type: "error",
          text: "Too many messages sent recently. Please wait a minute and try again.",
        });
      } else {
        // Avoid displaying untrusted external API strings verbatim to users.
        setStatus({
          type: "error",
          text: "Could not send message right now. Please try again or email me directly.",
        });
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        setStatus({
          type: "error",
          text: "Request timed out. Please try again or email me directly.",
        });
      } else {
        setStatus({
          type: "error",
          text: "Network error while sending. Please try again or email me directly.",
        });
      }
    } finally {
      clearTimeout(timeoutId);
      inFlightRef.current = false;
    }
  }

  const validSocials = (Array.isArray(socials) ? socials : []).filter((item) =>
    getSafeHref(item?.href)
  );

  return (
    <div className="container contact-inner">
      <motion.div className="contact-heading" {...revealAnimation}>
        <h2 className="section-title">Get In Touch</h2>
        <p className="section-subtitle">
          Open to DevOps, cloud infrastructure, and full-stack opportunities.
        </p>
      </motion.div>

      <div className="contact-grid">
        {/* Left column: pitch, email, location, and social links */}
        <motion.div className="contact-info" {...revealAnimation}>
          {pitch && <p className="contact-pitch">{pitch}</p>}

          <ul className="contact-details">
            {contactEmail && (
              <li className="contact-detail">
                <span className="contact-detail-icon">
                  <MailIcon />
                </span>
                <div>
                  <p className="contact-detail-label">Email</p>
                  <a href={`mailto:${contactEmail}`} className="contact-detail-value">
                    {contactEmail}
                  </a>
                </div>
              </li>
            )}

            {location && (
              <li className="contact-detail">
                <span className="contact-detail-icon">
                  <LocationIcon />
                </span>
                <div>
                  <p className="contact-detail-label">Location</p>
                  <p className="contact-detail-value">{location}</p>
                </div>
              </li>
            )}
          </ul>

          {validSocials.length > 0 && (
            <ul className="contact-socials" aria-label="Social profiles">
              {validSocials.map((item) => {
                const href = getSafeHref(item.href);
                return (
                  <li key={item.label}>
                    <a
                      href={href}
                      className="contact-social-link"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                    >
                      <SocialIcon label={item.label} />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>

        {/* Right column: glass contact form */}
        <motion.form
          className="contact-form glass-card"
          onSubmit={handleSubmit}
          {...revealAnimation}
        >
          {/* Hidden honeypot input ignored by real visitors, often filled by bots */}
          <div className="contact-hp" aria-hidden="true">
            <label htmlFor="contact-botcheck">Leave this field empty</label>
            <input
              id="contact-botcheck"
              name="botcheck"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              data-1p-ignore="true"
              data-lpignore="true"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-name" className="contact-label">
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              className="contact-input"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              minLength={CONTACT_LIMITS.NAME_MIN}
              maxLength={CONTACT_LIMITS.NAME_MAX}
              required
              disabled={isSubmitting}
              autoComplete="name"
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email" className="contact-label">
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              className="contact-input"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              maxLength={CONTACT_LIMITS.EMAIL_MAX}
              required
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>

          <div className="contact-field">
            <div className="contact-label-row">
              <label htmlFor="contact-message" className="contact-label">
                Message
              </label>
              <span className="contact-counter" aria-live="off">
                {formData.message.length} / {CONTACT_LIMITS.MESSAGE_MAX}
              </span>
            </div>
            <textarea
              id="contact-message"
              name="message"
              rows="5"
              className="contact-input contact-textarea"
              placeholder="Write your message..."
              value={formData.message}
              onChange={handleChange}
              minLength={CONTACT_LIMITS.MESSAGE_MIN}
              maxLength={CONTACT_LIMITS.MESSAGE_MAX}
              required
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            className="btn-primary contact-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending..." : accessKey ? "Send Message" : "Open Email Draft"}
          </button>

          {status.text && (
            <p
              className={`contact-status contact-status--${status.type}`}
              role={status.type === "error" ? "alert" : "status"}
              aria-live={status.type === "error" ? "assertive" : "polite"}
            >
              {status.text}
            </p>
          )}
        </motion.form>
      </div>
    </div>
  );
}
