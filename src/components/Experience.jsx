import { motion } from "framer-motion";
import portfolio from "../data/portfolio.js";

// Shared scroll reveal animation: fades cards in once when scrolled into view.
const revealAnimation = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: "easeOut" },
};

// Reads the school name regardless of which key name is used in portfolio.js.
function getInstitutionName(entry) {
  return (
    entry?.school?.trim() ||
    entry?.Institute?.trim() ||
    entry?.institute?.trim() ||
    entry?.college?.trim() ||
    ""
  );
}

// Filters out blank strings so lists never render empty bullets or tag pills.
function cleanList(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean);
}

export default function Experience() {
  const experienceList = Array.isArray(portfolio.experience) ? portfolio.experience : [];
  const educationList = Array.isArray(portfolio.education) ? portfolio.education : [];

  return (
    <div className="container experience-inner">
      {/* Experience timeline */}
      <div className="experience-block">
        <motion.div className="experience-heading" {...revealAnimation}>
          <h2 className="section-title">Experience</h2>
          <p className="section-subtitle">
            Hands-on roles and practical infrastructure work.
          </p>
        </motion.div>

        {experienceList.length > 0 ? (
          <ol className="timeline" aria-label="Work experience timeline">
            {experienceList.map((item, index) => {
              const bullets = cleanList(item?.bullets);
              const tags = cleanList(item?.tags);
              const key = `${item?.company ?? "exp"}-${item?.role ?? index}-${index}`;

              return (
                <motion.li
                  key={key}
                  className="timeline-item"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
                >
                  {/* Glowing node aligned on the left vertical timeline track (styled in CSS step). */}
                  <span className="timeline-node" aria-hidden="true" />

                  <article className="timeline-card glass-card">
                    <div className="timeline-card-top">
                      <div>
                        <h3 className="timeline-role">{item?.role?.trim() || "Role"}</h3>
                        {item?.company?.trim() && (
                          <p className="timeline-company">{item.company.trim()}</p>
                        )}
                      </div>

                      {item?.period?.trim() && (
                        <span className="timeline-period">{item.period.trim()}</span>
                      )}
                    </div>

                    {bullets.length > 0 && (
                      <ul className="timeline-bullets">
                        {bullets.map((bullet, bulletIndex) => (
                          <li key={`${key}-b-${bulletIndex}`} className="timeline-bullet">
                            <span className="timeline-marker" aria-hidden="true">
                              ▹
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {tags.length > 0 && (
                      <ul className="timeline-tags" aria-label="Technologies used">
                        {tags.map((tag, tagIndex) => (
                          <li key={`${key}-t-${tagIndex}`} className="timeline-tag">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </motion.li>
              );
            })}
          </ol>
        ) : (
          <p className="experience-empty">
            No experience entries yet. Add items to experience in src/data/portfolio.js.
          </p>
        )}
      </div>

      {/* Education grid */}
      <div className="education-block">
        <motion.div className="experience-heading" {...revealAnimation}>
          <h2 className="section-title">Education</h2>
          <p className="section-subtitle">
            Academic background and focused training.
          </p>
        </motion.div>

        {educationList.length > 0 ? (
          <div className="education-grid">
            {educationList.map((item, index) => {
              const institution = getInstitutionName(item);
              const key = `${institution || "edu"}-${item?.credential ?? index}-${index}`;

              return (
                <motion.article
                  key={key}
                  className="education-card glass-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
                >
                  <div className="education-card-top">
                    <h3 className="education-credential">
                      {item?.credential?.trim() || "Credential"}
                    </h3>
                    {item?.years?.trim() && (
                      <span className="timeline-period">{item.years.trim()}</span>
                    )}
                  </div>

                  {institution && <p className="education-school">{institution}</p>}

                  {item?.description?.trim() && (
                    <p className="education-description">{item.description.trim()}</p>
                  )}
                </motion.article>
              );
            })}
          </div>
        ) : (
          <p className="experience-empty">
            No education entries yet. Add items to education in src/data/portfolio.js.
          </p>
        )}
      </div>
    </div>
  );
}
