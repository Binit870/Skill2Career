import { forwardRef } from "react";
import {
  RiMailLine, RiPhoneLine, RiMapPinLine,
  RiLinkedinBoxLine, RiGithubLine, RiGlobalLine, RiExternalLinkLine,
} from "react-icons/ri";

export const RESUME_SHEET_STYLES = `
  .rv-sheet * , .rv-sheet *::before, .rv-sheet *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .rv-sheet {
    background: #ffffff;
    padding: 2.5rem 2.6rem 2.8rem;
    border: none;
    border-radius: 0;
    box-shadow: none;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
    color: #111827;
    line-height: 1.45;
  }

  /* ── Header (no horizontal line above Summary) ── */
  .rv-header {
    text-align: center;
    margin-bottom: 1.65rem;
  }

  .rv-name {
    font-size: 1.85rem;
    font-weight: 800;
    text-transform: uppercase;
    color: #0f243d;
    letter-spacing: 0.04em;
    line-height: 1.15;
    margin-bottom: 0.55rem;
  }

  .rv-contacts {
    text-align: center;
    margin-bottom: 0.5rem;
    line-height: 1;
  }

  .rv-links {
    text-align: center;
    line-height: 1;
  }

  .rv-contact-item,
  .rv-link,
  .rv-ext-link {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    color: #1f2937;
    text-decoration: none;
    white-space: nowrap;
    line-height: 1;
    height: 16px;
  }

  .rv-contact-item {
    font-size: 11.5px;
    margin: 0 0.6rem 0.25rem;
  }

  .rv-link {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #1e3a5f;
    margin: 0 0.65rem;
  }
  .rv-link:hover,
  .rv-ext-link:hover {
    text-decoration: underline;
  }

  .rv-ext-link {
    font-size: 11px;
    font-weight: 600;
    color: #1e3a5f;
    flex-shrink: 0;
  }

  .rv-icon-wrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 12px;
    height: 12px;
    margin-right: 4px;
    flex-shrink: 0;
    line-height: 1;
  }
  .rv-icon-wrap svg {
    display: block;
    width: 12px;
    height: 12px;
  }

  .rv-label-text {
    display: inline-block;
    line-height: 1;
  }

  /* ── Sections — divider line rendered as its own block so html2canvas never clips text ── */
  .rv-sec {
    margin-bottom: 1.35rem;
    page-break-inside: avoid;
  }
  .rv-sec:last-child {
    margin-bottom: 0;
  }

  .rv-sec-title {
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #0f243d;
    line-height: 1.3;
    margin: 0;
    padding: 0;
  }

  .rv-sec-line {
    width: 100%;
    height: 1px;
    background-color: #1e3a5f;
    margin-top: 6px;
    margin-bottom: 10px;
  }

  .rv-item {
    margin-bottom: 0.9rem;
  }
  .rv-item:last-child {
    margin-bottom: 0;
  }
  .rv-item .rv-row + .rv-row {
    margin-top: 3px;
  }

  .rv-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
    line-height: 1.4;
  }

  .rv-row-l     { font-size: 12.5px; font-weight: 700; color: #111827; }
  .rv-row-r     { font-size: 11px; font-weight: 600; color: #374151; flex-shrink: 0; white-space: nowrap; }
  .rv-row-sub   { font-size: 11.5px; font-style: italic; color: #374151; font-weight: 500; }
  .rv-row-sub-r { font-size: 11.5px; font-weight: 600; color: #1f2937; flex-shrink: 0; }

  .rv-para {
    font-size: 12px;
    line-height: 1.6;
    color: #1f2937;
    margin-top: 0.3rem;
    white-space: pre-line;
  }

  .rv-skill-row {
    font-size: 12px;
    display: flex;
    gap: 0.4rem;
    margin-bottom: 4px;
    line-height: 1.5;
  }
  .rv-skill-key {
    font-weight: 700;
    color: #111827;
    min-width: 125px;
    flex-shrink: 0;
    text-transform: capitalize;
  }
  .rv-skill-val {
    color: #1f2937;
  }

  @media (max-width: 768px) {
    .rv-sheet { padding: 1.8rem 1.4rem 2.2rem; }
    .rv-name  { font-size: 1.6rem; }
  }
  @media (max-width: 540px) {
    .rv-sheet { padding: 1.25rem 1rem 1.75rem; }
    .rv-name  { font-size: 1.35rem; }
    .rv-contact-item { font-size: 11px; margin: 0 0.35rem; }
    .rv-row { flex-direction: column; align-items: flex-start; gap: 2px; }
    .rv-skill-row { flex-direction: column; gap: 1px; }
    .rv-skill-key { min-width: unset; }
  }
`;

export const safeUrl = (u) => (!u ? "#" : u.startsWith("http") ? u : `https://${u}`);

const IconText = ({ icon: Icon, children }) => (
  <>
    <span className="rv-icon-wrap" aria-hidden="true">
      <Icon size={12} />
    </span>
    <span className="rv-label-text">{children}</span>
  </>
);

const RvSection = ({ title, children }) => (
  <div className="rv-sec">
    <h2 className="rv-sec-title">{title}</h2>
    <div className="rv-sec-line" aria-hidden="true" />
    {children}
  </div>
);

const ResumeSheet = forwardRef(({ resume }, ref) => {
  if (!resume) return null;

  const name       = resume.fullName || resume.fn || "Your Name";
  const email      = resume.email    || resume.e;
  const phone      = resume.phone    || resume.ph;
  const address    = resume.address  || resume.ad;
  const linkedin   = resume.linkedin || resume.li;
  const github     = resume.github   || resume.gh;
  const portfolio  = resume.portfolio|| resume.pf;
  const summary    = resume.summary  || resume.sm;
  const education  = resume.education|| resume.ed  || [];
  const experience = resume.experience||resume.ex  || [];
  const skills     = resume.skillsCategorized || resume.skills;
  const projects   = resume.projects || resume.pr  || [];
  const certs      = resume.certifications || resume.cer || [];
  const ach        = resume.achievementsStructured || resume.ach || [];
  const langs      = resume.languagesKnown || resume.lang || [];

  return (
    <div ref={ref} className="rv-sheet">
      <style>{RESUME_SHEET_STYLES}</style>

      {/* Clean Header — section divider lines start at Professional Summary */}
      <div className="rv-header">
        <h1 className="rv-name">{name}</h1>
        {(email || phone || address) && (
          <div className="rv-contacts">
            {email && (
              <span className="rv-contact-item">
                <IconText icon={RiMailLine}>{email}</IconText>
              </span>
            )}
            {phone && (
              <span className="rv-contact-item">
                <IconText icon={RiPhoneLine}>{phone}</IconText>
              </span>
            )}
            {address && (
              <span className="rv-contact-item">
                <IconText icon={RiMapPinLine}>{address}</IconText>
              </span>
            )}
          </div>
        )}
        {(linkedin || github || portfolio) && (
          <div className="rv-links">
            {linkedin && (
              <a href={safeUrl(linkedin)} className="rv-link" target="_blank" rel="noreferrer">
                <IconText icon={RiLinkedinBoxLine}>LinkedIn</IconText>
              </a>
            )}
            {github && (
              <a href={safeUrl(github)} className="rv-link" target="_blank" rel="noreferrer">
                <IconText icon={RiGithubLine}>GitHub</IconText>
              </a>
            )}
            {portfolio && (
              <a href={safeUrl(portfolio)} className="rv-link" target="_blank" rel="noreferrer">
                <IconText icon={RiGlobalLine}>Portfolio</IconText>
              </a>
            )}
          </div>
        )}
      </div>

      {summary && (
        <RvSection title="Professional Summary">
          <p className="rv-para">{summary}</p>
        </RvSection>
      )}

      {education.filter(e => e.institution).length > 0 && (
        <RvSection title="Education">
          {education.filter(e => e.institution).map((edu, i) => (
            <div key={i} className="rv-item">
              <div className="rv-row">
                <span className="rv-row-l">{edu.institution}</span>
                <span className="rv-row-r">
                  {edu.startYear?.split("-")[0]} — {edu.endYear?.split("-")[0] || "Present"}
                </span>
              </div>
              <div className="rv-row">
                <span className="rv-row-sub">{edu.degreeType}{edu.state ? ` · ${edu.state}` : ""}</span>
                {edu.cgpa && <span className="rv-row-sub-r">{edu.cgpa}</span>}
              </div>
            </div>
          ))}
        </RvSection>
      )}

      {experience.filter(e => e.company || e.role).length > 0 && (
        <RvSection title="Internship / Experience">
          {experience.filter(e => e.company || e.role).map((exp, i) => (
            <div key={i} className="rv-item">
              <div className="rv-row">
                <span className="rv-row-l" style={{ textTransform: "uppercase", fontSize: "12px" }}>{exp.role}</span>
                <span className="rv-row-r">{exp.startDate} — {exp.endDate || "Present"}</span>
              </div>
              <div className="rv-row">
                <span className="rv-row-sub" style={{ fontWeight: 600 }}>
                  {exp.company}{exp.location ? ` · ${exp.location}` : ""}
                </span>
                {exp.projectUrl && (
                  <a href={safeUrl(exp.projectUrl)} className="rv-ext-link" target="_blank" rel="noreferrer">
                    <IconText icon={RiExternalLinkLine}>Link</IconText>
                  </a>
                )}
              </div>
              {exp.desc && <p className="rv-para">{exp.desc}</p>}
            </div>
          ))}
        </RvSection>
      )}

      {skills && Object.values(skills).some(Boolean) && (
        <RvSection title="Technical Skills">
          {Object.entries(skills).map(([k, v]) => v && (
            <div key={k} className="rv-skill-row">
              <span className="rv-skill-key">{k}:</span>
              <span className="rv-skill-val">{v}</span>
            </div>
          ))}
        </RvSection>
      )}

      {projects.filter(p => p.name).length > 0 && (
        <RvSection title="Projects">
          {projects.filter(p => p.name).map((p, i) => (
            <div key={i} className="rv-item">
              <div className="rv-row">
                <span className="rv-row-l">{p.name}</span>
                {p.link && (
                  <a href={safeUrl(p.link)} className="rv-ext-link" target="_blank" rel="noreferrer">
                    <IconText icon={RiExternalLinkLine}>View</IconText>
                  </a>
                )}
              </div>
              {p.description && <p className="rv-para">{p.description}</p>}
            </div>
          ))}
        </RvSection>
      )}

      {certs.filter(c => c.courseName).length > 0 && (
        <RvSection title="Certifications">
          {certs.filter(c => c.courseName).map((c, i) => (
            <div key={i} className="rv-item">
              <div className="rv-row">
                <span className="rv-row-l">{c.courseName}</span>
                {c.issueDate && <span className="rv-row-r">{c.issueDate}</span>}
              </div>
              <div className="rv-row">
                {c.platform && <span className="rv-row-sub">{c.platform}</span>}
                {c.certificateLink && (
                  <a href={safeUrl(c.certificateLink)} className="rv-ext-link" target="_blank" rel="noreferrer">
                    <IconText icon={RiExternalLinkLine}>Certificate</IconText>
                  </a>
                )}
              </div>
            </div>
          ))}
        </RvSection>
      )}

      {ach.filter(a => (typeof a === "string" ? a.trim() : Object.values(a).some(Boolean))).length > 0 && (
        <RvSection title="Achievements">
          <ul style={{ paddingLeft: "1.1rem", margin: 0 }}>
            {ach
              .filter(a => (typeof a === "string" ? a.trim() : Object.values(a).some(Boolean)))
              .map((a, i) => (
                <li key={i} style={{ fontSize: "12px", color: "#1f2937", lineHeight: 1.55, marginBottom: "4px" }}>
                  {typeof a === "string" ? a : a.academic || Object.values(a).find(Boolean)}
                </li>
              ))}
          </ul>
        </RvSection>
      )}

      {langs.filter(l => l.trim()).length > 0 && (
        <RvSection title="Languages">
          <p style={{ fontSize: "12px", color: "#1f2937", lineHeight: 1.5 }}>
            {langs.filter(l => l.trim()).join(" · ")}
          </p>
        </RvSection>
      )}
    </div>
  );
});

ResumeSheet.displayName = "ResumeSheet";
export default ResumeSheet;
