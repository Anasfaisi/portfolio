import { useState } from "react";
import { motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

// Shared scroll reveal animation: fades columns in once on scroll.
const revealAnimation = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: "easeOut" },
};

// Allows real http(s) links and ignores empty or placeholder entries.
function getSafeHref(rawHref) {
  if (typeof rawHref !== "string") return null;
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]")) return null;
  const isAllowed =
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/");
  return isAllowed ? trimmed : null;
}

// Ensures mailto: links only use a valid-looking, non-placeholder email.
function getSafeEmail(rawEmail) {
  if (typeof rawEmail !== "string") return null;
  const trimmed = rawEmail.trim();
  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]") || !trimmed.includes("@")) {
    return null;
  }
  return trimmed;
}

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
  const accessKey =
    typeof contact.accessKey === "string" ? contact.accessKey.trim() : "";

  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const isSubmitting = status.type === "submitting";

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.type !== "idle" && status.type !== "submitting") {
      setStatus({ type: "idle", text: "" });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setStatus({ type: "error", text: "Please fill in your name, email, and message." });
      return;
    }

    // Default mode: open the visitor's email app when no Web3Forms key is configured.
    if (!accessKey) {
      if (!contactEmail) {
        setStatus({
          type: "error",
          text: "Contact email is not configured yet in src/data/portfolio.js.",
        });
        return;
      }

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      setStatus({
        type: "success",
        text: "Opening your email app with your message ready to send.",
      });
      return;
    }

    // Web3Forms mode: submits directly when contact.accessKey is set.
    setStatus({ type: "submitting", text: "Sending message..." });
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name,
          email,
          message,
        }),
      });

      const result = await response.json();
      if (response.ok && result?.success) {
        setFormData({ name: "", email: "", message: "" });
        setStatus({
          type: "success",
          text: "Thanks for reaching out! Your message has been sent.",
        });
      } else {
        setStatus({
          type: "error",
          text: result?.message || "Could not send message. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending. Please try again or email me directly.",
      });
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
              required
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message" className="contact-label">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows="5"
              className="contact-input contact-textarea"
              placeholder="Write your message..."
              value={formData.message}
              onChange={handleChange}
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
              role="status"
              aria-live="polite"
            >
              {status.text}
            </p>
          )}
        </motion.form>
      </div>
    </div>
  );
}
