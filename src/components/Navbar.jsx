import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

export default function Navbar() {
  // Tracks which nav link is currently active so the animated underline follows scroll or clicks.
  const [activeHref, setActiveHref] = useState(portfolio.nav[0]?.href ?? "#home");
  // Toggles the frosted glass bar background once the user scrolls past 50px.
  const [isScrolled, setIsScrolled] = useState(false);
  // Controls the slide-down navigation drawer on viewports narrower than 1024px.
  const [menuOpen, setMenuOpen] = useState(false);

  // Listen to page scroll to switch between transparent header and frosted glass style.
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll(); // Sync immediately in case the page loads mid-scroll.
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll-spy: highlights whichever section is currently closest to the upper-middle viewport.
  useEffect(() => {
    const sections = portfolio.nav
      .map((item) => document.getElementById(item.href.replace("#", "")))
      .filter(Boolean);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      {
        // Trigger when a section passes beneath the fixed top bar.
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Keep state clean when resizing from mobile back to desktop.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLinkClick = (href) => {
    setActiveHref(href);
    setMenuOpen(false);
  };

  // Combine name and initials for the logo, skipping empty or missing values.
  const brandLabel = [portfolio.profile.name, portfolio.profile.initials]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  return (
    <header className={`navbar${isScrolled ? " navbar--scrolled" : ""}`}>
      <div className="container navbar-inner">
        <a
          href="#home"
          className="nav-logo gradient-text"
          onClick={() => handleLinkClick("#home")}
        >
          {brandLabel}
        </a>

        {/* Desktop navigation links */}
        <nav className="nav-links" aria-label="Primary navigation">
          {portfolio.nav.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`nav-link${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => handleLinkClick(item.href)}
              >
                {item.label}
                {/* layoutId lets Framer Motion glide one shared underline between active links. */}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="nav-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Mobile menu button (hidden on desktop via CSS) */}
        <button
          type="button"
          className={`nav-toggle${menuOpen ? " is-open" : ""}`}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Animated slide-down drawer for viewports under 1024px */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-menu"
            className="nav-mobile"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {portfolio.nav.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`nav-mobile-link${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => handleLinkClick(item.href)}
                >
                  {item.label}
                </a>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
