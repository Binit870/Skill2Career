import API from "./api";

/**
 * Safely applies extracted fields from POST /api/resume/analyze to the
 * student's profile via PUT /api/profile/student.
 * Appends each skill individually so Express parses a real string[].
 */
export async function applyAnalysisToProfile(analysisResponse, authHeaders = {}) {
  const parsed =
    analysisResponse?.analysis?.extracted_profile ||
    analysisResponse?.extractedProfile ||
    analysisResponse?.analysis ||
    analysisResponse ||
    {};

  const profileFd = new FormData();
  if (parsed.name?.trim()) profileFd.append("name", parsed.name.trim());
  if (parsed.phone?.trim()) profileFd.append("phone", parsed.phone.trim());
  if (parsed.college?.trim()) profileFd.append("college", parsed.college.trim());
  if (parsed.branch?.trim()) profileFd.append("branch", parsed.branch.trim());
  if (parsed.graduationYear) profileFd.append("graduationYear", String(parsed.graduationYear));
  if (parsed.cgpa !== null && parsed.cgpa !== undefined && parsed.cgpa !== "") {
    profileFd.append("cgpa", String(parsed.cgpa));
  }

  if (Array.isArray(parsed.skills) && parsed.skills.length > 0) {
    parsed.skills.forEach((skill) => {
      if (typeof skill === "string" && skill.trim()) {
        profileFd.append("skills", skill.trim());
      }
    });
  }

  return API.put("/api/profile/student", profileFd, {
    headers: { ...authHeaders, "Content-Type": "multipart/form-data" },
  });
}
