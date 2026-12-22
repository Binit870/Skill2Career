/**
 * Shared skill normalization & job-match calculator used across
 * StudentDashboard, FindJobs, and JobDetails so match scores stay identical.
 */
export const normalizeSkill = (s = "") =>
  String(s)
    .toLowerCase()
    .trim()
    .replace(/\.js$/i, "js")
    .replace(/[^a-z0-9+#]/g, "");

export const computeSkillMatch = (jobSkills = [], userSkills = []) => {
  if (!Array.isArray(jobSkills) || jobSkills.length === 0) {
    return { percent: null, matched: [], missing: [] };
  }
  const userSet = new Set((userSkills || []).map(normalizeSkill).filter(Boolean));
  const matched = [];
  const missing = [];

  for (const skill of jobSkills) {
    if (userSet.has(normalizeSkill(skill))) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  return {
    percent: Math.round((matched.length / jobSkills.length) * 100),
    matched,
    missing,
  };
};

export const formatSalaryRange = (min, max) => {
  const fmt = (n) => {
    if (!n && n !== 0) return "";
    if (n >= 100000) return `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L`;
    if (n >= 1000) return `₹${Math.round(n / 1000)}k`;
    return `₹${n}`;
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  if (max) return `Up to ${fmt(max)}`;
  return "Disclosed during interview";
};
