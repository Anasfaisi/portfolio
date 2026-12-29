import portfolio from "../data/portfolio.js";

// Captured once at module load so Footer stays pure during renders.
const CURRENT_YEAR = new Date().getFullYear();

// Allows real links (http/https, root-relative, or hash anchors) and skips placeholders.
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

// Extracts the first sentence of the bio so the footer tagline stays concise.
function getShortTagline(bio) {
  if (typeof bio !== "string") return "";
  const trimmed = bio.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^.*?[.!?](?=\s|$)/);
  return match ? match[0] : trimmed;
}

// Inline SVG icons matching common social labels with a generic globe fallback.
function SocialIcon({ label }) {
  const key = label?.trim().toLowerCase() ?? "";

  if (key === "github") {
    return (
      <svg
        width="18"
        height="18"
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
        width="18"
        height="18"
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
        width="16"
        height="16"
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
      width="18"
      height="18"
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

function ArrowUpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

export default function Footer() {
  const { profile = {}, nav = [], socials = [] } = portfolio;
  const displayName = profile.name?.trim() || "Portfolio";
  const brandLabel = [profile.name, profile.initials]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const tagline = getShortTagline(profile.bio);

  const validNav = (Array.isArray(nav) ? nav : []).filter((item) =>
    getSafeHref(item?.href)
  );
  const validSocials = (Array.isArray(socials) ? socials : []).filter((item) =>
    getSafeHref(item?.href)
  );

  // Smoothly scrolls back to the Hero section (with window top fallback).
  function handleBackToTop() {
    const home = document.getElementById("home");
    if (home) {
      home.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-grid">
          {/* Column 1: Brand mark and short tagline */}
          <div className="footer-brand">
            <a href="#home" className="footer-logo gradient-text">
              {brandLabel || displayName}
            </a>
            {tagline && <p className="footer-tagline">{tagline}</p>}
          </div>

          {/* Column 2: Quick section links */}
          {validNav.length > 0 && (
            <nav className="footer-nav" aria-label="Footer navigation">
              <p className="footer-col-title">Navigation</p>
              <ul className="footer-links">
                {validNav.map((item) => (
                  <li key={item.href}>
                    <a href={getSafeHref(item.href)} className="footer-link">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Column 3: Social profile links */}
          {validSocials.length > 0 && (
            <div className="footer-socials-col">
              <p className="footer-col-title">Connect</p>
              <ul className="footer-socials" aria-label="Social profiles">
                {validSocials.map((item) => (
                  <li key={item.label}>
                    <a
                      href={getSafeHref(item.href)}
                      className="footer-social-link"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                    >
                      <SocialIcon label={item.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Bottom row: copyright + Back to top button */}
        <div className="footer-bottom">
          <p className="footer-copy">
            © {CURRENT_YEAR} {displayName}
          </p>

          <button
            type="button"
            className="footer-top-btn"
            onClick={handleBackToTop}
            aria-label="Scroll back to top"
          >
            <span>Back to top</span>
            <ArrowUpIcon />
          </button>
        </div>
      </div>
    </footer>
  );
}
