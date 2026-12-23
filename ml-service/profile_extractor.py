"""
profile_extractor.py

Extracts structured profile fields (name, email, phone, college, branch,
graduationYear, cgpa, skills, education) from raw resume text using
safe regex + keyword heuristics.
"""

import re

SKILL_KEYWORDS = [
    # Languages
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "C", "Go", "Rust",
    "PHP", "Ruby", "Swift", "Kotlin", "R", "MATLAB", "SQL",
    # Frontend
    "React", "React.js", "Angular", "Vue", "Vue.js", "Next.js", "HTML", "CSS",
    "Tailwind", "Tailwind CSS", "Bootstrap", "Redux", "jQuery", "Sass",
    # Backend
    "Node.js", "Express", "Express.js", "Django", "Flask", "FastAPI", "Spring",
    "Spring Boot", ".NET", "Laravel", "Ruby on Rails",
    # Databases
    "MongoDB", "MySQL", "PostgreSQL", "SQLite", "Redis", "Firebase",
    "Oracle", "Cassandra", "DynamoDB",
    # Cloud / DevOps
    "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Jenkins",
    "CI/CD", "Terraform", "Ansible", "Linux", "Git", "GitHub", "GitLab",
    # Data / ML
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Keras",
    "scikit-learn", "Pandas", "NumPy", "Data Analysis", "Data Science",
    "Power BI", "Tableau", "Excel", "NLP", "Computer Vision",
    # Mobile
    "React Native", "Flutter", "Android", "iOS", "Swift UI",
    # Other
    "REST API", "GraphQL", "Microservices", "Agile", "Scrum", "Figma",
    "UI/UX", "Testing", "Jest", "Cypress", "Selenium", "Playwright",
]

EDUCATION_KEYWORDS = [
    "B.Tech", "B.E.", "Bachelor", "M.Tech", "M.E.", "Master", "MBA", "MCA",
    "BCA", "B.Sc", "M.Sc", "B.Com", "BBA", "PhD", "Diploma",
    "University", "College", "Institute", "School of",
]

COLLEGE_LINE_RE = re.compile(
    r"\b(?:university|institute|college|school of|academy|iit|nit|iiit|bits|vit|srm|aju)\b",
    re.I,
)

BRANCH_PATTERNS = [
    "Computer Science", "Information Technology", "Electronics & Communication",
    "Electronics and Communication", "Electrical Engineering", "Mechanical Engineering",
    "Civil Engineering", "Data Science", "Artificial Intelligence", "Software Engineering",
    "Cybersecurity", "BCA", "MCA", "MBA", "B.Com", "BBA",
]

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(?:\+?91[\s-]?)?[0]?[6-9]\d{9}\b")
GRAD_RANGE_RE = re.compile(r"\b(20\d{2})\s*[—–\-to]+\s*(20\d{2}|present)\b", re.I)
CGPA_LABEL_RE = re.compile(r"(?:cgpa|gpa|grade)\s*[:\-]?\s*([0-9](?:\.\d{1,2})?)(?:\s*/\s*10)?", re.I)
CGPA_INLINE_RE = re.compile(r"\b([5-9]\.\d{1,2})\s*(?:/\s*10)?\b")


def extract_email(text: str) -> str | None:
    match = EMAIL_RE.search(text)
    return match.group(0) if match else None


def extract_phone(text: str) -> str | None:
    match = PHONE_RE.search(text)
    return match.group(0) if match else None


def extract_name(text: str) -> str | None:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    for line in lines[:5]:
        lower = line.lower()
        if "@" in line or any(ch.isdigit() for ch in line):
            continue
        if any(word in lower for word in ["resume", "curriculum vitae", "cv", "summary", "profile", "objective"]):
            continue
        if 2 <= len(line.split()) <= 4 and len(line) < 55:
            return line.title()
    return None


def extract_skills(text: str) -> list[str]:
    found = []
    lower_text = text.lower()
    for skill in SKILL_KEYWORDS:
        escaped = re.escape(skill.lower())
        pattern = rf"(?<![a-z0-9]){escaped}(?![a-z0-9])"
        if re.search(pattern, lower_text):
            found.append(skill)
    seen = set()
    deduped = []
    for s in found:
        key = s.lower().replace(".", "").replace(" ", "")
        if key not in seen:
            seen.add(key)
            deduped.append(s)
    return deduped


def extract_education(text: str) -> list[str]:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    matches = []
    for line in lines:
        if any(kw.lower() in line.lower() for kw in EDUCATION_KEYWORDS):
            if len(line) < 150:
                matches.append(line)
    return matches[:5]


def extract_college(text: str) -> str | None:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    for line in lines:
        if COLLEGE_LINE_RE.search(line) and 3 <= len(line) <= 100:
            # Strip trailing year ranges like "2022 — 2026"
            cleaned = GRAD_RANGE_RE.sub("", line).strip(" ·|-–—,")
            if cleaned:
                return cleaned
    return None


def extract_branch(text: str) -> str | None:
    lower = text.lower()
    for branch in BRANCH_PATTERNS:
        if branch.lower() in lower:
            return branch
    return None


def extract_graduation_year(text: str) -> int | None:
    for line in text.splitlines():
        m = GRAD_RANGE_RE.search(line)
        if m:
            end = m.group(2)
            if end.isdigit():
                yr = int(end)
                if 1990 <= yr <= 2035:
                    return yr
    return None


def extract_cgpa(text: str) -> float | None:
    m = CGPA_LABEL_RE.search(text)
    if m:
        val = float(m.group(1))
        if 0 <= val <= 10:
            return round(val, 2)
    # Fallback: check education lines for bare decimal like "9.2"
    for line in extract_education(text):
        m2 = CGPA_INLINE_RE.search(line)
        if m2:
            val = float(m2.group(1))
            if 4.0 <= val <= 10.0:
                return round(val, 2)
    return None


def extract_profile_fields(text: str) -> dict:
    return {
        "name": extract_name(text),
        "email": extract_email(text),
        "phone": extract_phone(text),
        "college": extract_college(text),
        "branch": extract_branch(text),
        "graduationYear": extract_graduation_year(text),
        "cgpa": extract_cgpa(text),
        "skills": extract_skills(text),
        "education": extract_education(text),
    }
