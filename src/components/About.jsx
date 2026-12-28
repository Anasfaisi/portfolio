import { motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

// Shared scroll reveal animation: fades each block in once on scroll.
const revealAnimation = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, ease: "easeOut" },
};

// Simple inline SVG icons cycled across service cards (no extra icon package needed).
function ServiceIcon({ index }) {
  const iconType = index % 3;

  if (iconType === 0) {
    // Cloud / infrastructure layers icon
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="m2 17 10 5 10-5" />
        <path d="m2 12 10 5 10-5" />
      </svg>
    );
  }

  if (iconType === 1) {
    // Code brackets icon
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }

  // Server / automation icon
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="7" rx="2" />
      <rect x="2" y="14" width="20" height="7" rx="2" />
      <line x1="6" y1="6.5" x2="6.01" y2="6.5" />
      <line x1="6" y1="17.5" x2="6.01" y2="17.5" />
    </svg>
  );
}

// Filters out invalid skill rows and trims whitespace (handles entries like " AWS").
function getValidSkills(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((skill) => ({
      name: typeof skill?.name === "string" ? skill.name.trim() : "",
      group: typeof skill?.group === "string" ? skill.group.trim() : "",
    }))
    .filter((skill) => skill.name.length > 0);
}

// Filters out empty service cards while keeping valid title/description pairs.
function getValidServices(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((service) => ({
      title: typeof service?.title === "string" ? service.title.trim() : "",
      description:
        typeof service?.description === "string" ? service.description.trim() : "",
    }))
    .filter((service) => service.title.length > 0 || service.description.length > 0);
}

export default function About() {
  const { profile } = portfolio;
  const displayName = profile?.name?.trim() || "Portfolio";
  const displayInitials =
    profile?.initials?.trim() || displayName.charAt(0).toUpperCase() || "?";
  // First non-empty role is displayed under the name as the primary role.
  const primaryRole =
    (profile?.roles ?? []).map((role) => role?.trim()).find(Boolean) ?? "";
  const location = profile?.location?.trim() || "";
  const bio = profile?.bio?.trim() || "";

  const skills = getValidSkills(portfolio.skills);
  const services = getValidServices(portfolio.services);

  return (
    <div className="container about-inner">
      {/* Block 1: Centered profile summary card */}
      <div className="about-block">
        <motion.div className="about-heading" {...revealAnimation}>
          <h2 className="section-title">About Me</h2>
          <p className="section-subtitle">
            A quick overview of who I am and how I work.
          </p>
        </motion.div>

        <motion.article className="about-profile-card glass-card" {...revealAnimation}>
          <div className="about-avatar" aria-hidden="true">
            <span className="gradient-text">{displayInitials}</span>
          </div>

          <h3 className="about-name">{displayName}</h3>

          {primaryRole && <p className="about-role">{primaryRole}</p>}

          {location && <p className="about-location">{location}</p>}

          {bio && <p className="about-bio">{bio}</p>}
        </motion.article>
      </div>

      {/* Block 2: All technical skills in one grid (filter chips skipped per plan) */}
      <div className="about-block">
        <motion.div className="about-heading" {...revealAnimation}>
          <h3 className="about-subheading">Technical Skills</h3>
        </motion.div>

        {skills.length > 0 ? (
          <ul className="skills-grid" aria-label="Technical skills">
            {skills.map((skill, index) => (
              <motion.li
                key={`${skill.name}-${skill.group || "skill"}-${index}`}
                className="skill-card glass-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.04, 0.32),
                  ease: "easeOut",
                }}
              >
                <span className="skill-name">{skill.name}</span>
                {skill.group && <span className="skill-group">{skill.group}</span>}
              </motion.li>
            ))}
          </ul>
        ) : (
          <p className="about-empty">
            No skills added yet. Add items to skills in src/data/portfolio.js.
          </p>
        )}
      </div>

      {/* Block 3: Services ("What I do") cards */}
      <div className="about-block">
        <motion.div className="about-heading" {...revealAnimation}>
          <h3 className="about-subheading">What I do</h3>
        </motion.div>

        {services.length > 0 ? (
          <div className="services-grid">
            {services.map((service, index) => (
              <motion.article
                key={`${service.title || "service"}-${index}`}
                className="service-card glass-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.08, 0.32),
                  ease: "easeOut",
                }}
              >
                <div className="service-icon">
                  <ServiceIcon index={index} />
                </div>
                {service.title && <h4 className="service-title">{service.title}</h4>}
                {service.description && (
                  <p className="service-description">{service.description}</p>
                )}
              </motion.article>
            ))}
          </div>
        ) : (
          <p className="about-empty">
            No services added yet. Add items to services in src/data/portfolio.js.
          </p>
        )}
      </div>
    </div>
  );
}

