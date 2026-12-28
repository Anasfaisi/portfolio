import { useState } from "react";
import { motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

// Shared scroll reveal animation: fades sections in once when scrolled into view.
const revealAnimation = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: "easeOut" },
};

// Allows real http(s) or root-relative URLs and hides empty or placeholder links.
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

// Filters non-empty strings from feature arrays without splitting sentences on commas.
function cleanLines(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

// Splits comma-separated tech strings (e.g. ["React, MongoDB"]) into separate badge items.
function splitTechList(items) {
  if (!Array.isArray(items)) return [];
  return items
    .flatMap((item) => (typeof item === "string" ? item.split(",") : []))
    .map((tech) => tech.trim())
    .filter(Boolean);
}

// Small inline external-link icon for live project links.
function ExternalLinkIcon() {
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
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

// Small inline GitHub mark icon for repository links.
function RepoIcon() {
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
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

// Renders project screenshot or falls back to a gradient block if missing/broken.
function ProjectImage({ src, alt, fallbackTitle }) {
  const [hasError, setHasError] = useState(false);
  const safeSrc = getSafeHref(src);
  const showFallback = !safeSrc || hasError;
  const fallbackLabel = fallbackTitle?.trim() || "Project";

  if (showFallback) {
    return (
      <div className="featured-media-fallback" role="img" aria-label={alt}>
        <span className="featured-media-label">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      className="featured-media-img"
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}

// Renders optional Live and Repo icon links, hiding the row if both are empty.
function ProjectLinks({ live, repo, title }) {
  const liveHref = getSafeHref(live);
  const repoHref = getSafeHref(repo);

  if (!liveHref && !repoHref) return null;

  const projectName = title?.trim() || "project";

  return (
    <div className="project-links">
      {liveHref && (
        <a
          href={liveHref}
          className="project-link"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open live demo for ${projectName}`}
          title="Live demo"
        >
          <ExternalLinkIcon />
          <span>Live</span>
        </a>
      )}
      {repoHref && (
        <a
          href={repoHref}
          className="project-link"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open source code for ${projectName}`}
          title="Source code"
        >
          <RepoIcon />
          <span>Repo</span>
        </a>
      )}
    </div>
  );
}

export default function Projects() {
  const featured = Array.isArray(portfolio.projects?.featured)
    ? portfolio.projects.featured
    : [];
  const other = Array.isArray(portfolio.projects?.other)
    ? portfolio.projects.other
    : [];

  return (
    <div className="container projects-inner">
      {/* Featured projects: alternating two-column rows */}
      <div className="projects-block">
        <motion.div className="projects-heading" {...revealAnimation}>
          <h2 className="section-title">Featured Projects</h2>
          <p className="section-subtitle">
            Selected builds showcasing architecture, problem solving, and delivery.
          </p>
        </motion.div>

        {featured.length > 0 ? (
          <div className="featured-list">
            {featured.map((project, index) => {
              const title = project?.title?.trim() || "Untitled Project";
              const features = cleanLines(project?.features);
              const techList = splitTechList(project?.tech);
              const isReversed = index % 2 === 1;
              const key = `${title}-${index}`;

              return (
                <motion.article
                  key={key}
                  className={`featured-row${isReversed ? " featured-row--reverse" : ""}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <div className="featured-media glass-card">
                    <ProjectImage
                      src={project?.image}
                      alt={`${title} preview`}
                      fallbackTitle={title}
                    />
                  </div>

                  <div className="featured-content">
                    <p className="featured-label">Featured Project</p>
                    <h3 className="featured-title">{title}</h3>

                    {project?.summary?.trim() && (
                      <p className="featured-summary">{project.summary.trim()}</p>
                    )}

                    {features.length > 0 && (
                      <ul className="featured-features">
                        {features.map((feature, featureIndex) => (
                          <li key={`${key}-f-${featureIndex}`} className="featured-feature">
                            <span className="featured-marker" aria-hidden="true">
                              ▹
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {techList.length > 0 && (
                      <ul className="project-tech" aria-label="Technologies used">
                        {techList.map((tech, techIndex) => (
                          <li key={`${key}-t-${techIndex}`} className="project-tech-badge">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}

                    <ProjectLinks
                      live={project?.live}
                      repo={project?.repo}
                      title={title}
                    />
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <p className="projects-empty">
            No featured projects yet. Add items to projects.featured in src/data/portfolio.js.
          </p>
        )}
      </div>

      {/* Other projects: responsive 3 -> 2 -> 1 column grid */}
      <div className="projects-block">
        <motion.div className="projects-heading" {...revealAnimation}>
          <h3 className="projects-subheading">Other Projects</h3>
        </motion.div>

        {other.length > 0 ? (
          <div className="other-projects-grid">
            {other.map((project, index) => {
              const title = project?.title?.trim() || "Untitled Project";
              const techList = splitTechList(project?.tech);
              const key = `${title}-${index}`;

              return (
                <motion.article
                  key={key}
                  className="other-project-card glass-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.06, 0.24),
                    ease: "easeOut",
                  }}
                >
                  <div className="other-project-top">
                    <h4 className="other-project-title">{title}</h4>
                    <ProjectLinks
                      live={project?.live}
                      repo={project?.repo}
                      title={title}
                    />
                  </div>

                  {project?.description?.trim() && (
                    <p className="other-project-description">
                      {project.description.trim()}
                    </p>
                  )}

                  {techList.length > 0 && (
                    <ul className="project-tech" aria-label="Technologies used">
                      {techList.map((tech, techIndex) => (
                        <li key={`${key}-t-${techIndex}`} className="project-tech-badge">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.article>
              );
            })}
          </div>
        ) : (
          <p className="projects-empty">
            No other projects yet. Add items to projects.other in src/data/portfolio.js.
          </p>
        )}
      </div>
    </div>
  );
}
