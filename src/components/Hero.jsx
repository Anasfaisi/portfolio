import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

// Allow real links (http/https, root-relative, or hash anchors) and ignore placeholder text.
function getSafeHref(rawHref) {
  if (typeof rawHref !== "string") return null;
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith("[PLACEHOLDER]")) return null;
  const isAllowed =
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#");
  return isAllowed ? trimmed : null;
}

export default function Hero() {
  const { profile, socials } = portfolio;
  // Filter out blank roles so the rotating role line never renders an empty slot.
  const roles = (profile.roles ?? []).map((role) => role?.trim()).filter(Boolean);
  const [roleIndex, setRoleIndex] = useState(0);

  // Cycle through listed roles every 3 seconds when more than one role exists.
  useEffect(() => {
    if (roles.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [roles.length]);

  const currentRole = roles[roleIndex % Math.max(roles.length, 1)] ?? "";
  const resumeHref = getSafeHref(profile.resumeUrl);
  const displayInitials =
    profile.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <section id="home" className="hero" aria-label={portfolio.nav[0]?.label ?? "Home"}>
      {/* Decorative background glows stay non-interactive and clipped inside the hero. */}
      <div className="hero-glow hero-glow--cyan" aria-hidden="true" />
      <div className="hero-glow hero-glow--purple" aria-hidden="true" />

      <div className="container hero-inner">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          {profile.greeting && (
            <p className="hero-greeting">
              <span className="hero-dot" aria-hidden="true" />
              {profile.greeting}
            </p>
          )}

          <h1 className="hero-name">
            <span className="gradient-text">{profile.name || "Portfolio"}</span>
          </h1>

          {currentRole && (
            <div className="hero-role-wrap" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentRole}
                  className="hero-role"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  {currentRole}
                </motion.p>
              </AnimatePresence>
            </div>
          )}

          {profile.bio && <p className="hero-bio">{profile.bio}</p>}

          <div className="hero-actions">
            <a href="#projects" className="btn-primary">
              View Projects
            </a>
            {resumeHref ? (
              <a
                href={resumeHref}
                className="btn-outline"
                target="_blank"
                rel="noreferrer"
              >
                Download Resume
              </a>
            ) : (
              <a href="#contact" className="btn-outline">
                Get in Touch
              </a>
            )}
          </div>

          {socials?.length > 0 && (
            <ul className="hero-socials" aria-label="Social links">
              {socials.map((item) => {
                const safeHref = getSafeHref(item.href);
                return (
                  <li key={item.label}>
                    {safeHref ? (
                      <a
                        href={safeHref}
                        className="hero-social-link"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <span
                        className="hero-social-link is-placeholder"
                        aria-disabled="true"
                        title="Add a valid URL in src/data/portfolio.js"
                      >
                        {item.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>

        {/* Glassmorphic monogram card showcasing initials and profile summary. */}
        <motion.aside
          className="hero-card glass-card"
          aria-label="Profile highlight"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
        >
          <div className="hero-monogram" aria-hidden="true">
            <span className="gradient-text">{displayInitials}</span>
          </div>

          <p className="hero-card-name">{profile.name || "Portfolio"} {profile.initials}</p>

          {roles.length > 0 && (
            <ul className="hero-card-roles">
              {roles.map((role) => (
                <li key={role} className="hero-role-pill">
                  {role}
                </li>
              ))}
            </ul>
          )}

          {profile.location && (
            <p className="hero-location">{profile.location}</p>
          )}
        </motion.aside>
      </div>

      <a href="#about" className="hero-scroll" aria-label="Scroll to About section">
        <span className="hero-scroll-line" aria-hidden="true" />
        <span>Scroll</span>
      </a>
    </section>
  );
}
