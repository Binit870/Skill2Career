# analysis_service.py — Multi-signal ML + NLP Resume Analyzer
import os
import re
import tempfile
from fastapi import HTTPException
from sklearn.metrics.pairwise import cosine_similarity
from resume_parser import extract_text
from ml_models import get_sklearn_models, get_sentence_model
from profile_extractor import extract_profile_fields, extract_skills as extract_all_known_skills

ROLE_PROFILES = {
    "Frontend Developer": {
        "description": "Frontend engineer building responsive web interfaces with React, TypeScript, JavaScript, HTML, CSS, Redux, Next.js, Tailwind CSS, REST APIs, accessibility, and unit testing.",
        "skills": [
            ("react", 92, "Frameworks"), ("javascript", 95, "Languages"), ("typescript", 88, "Languages"),
            ("html", 75, "Core Web"), ("css", 75, "Core Web"), ("tailwind css", 72, "Core Web"),
            ("next.js", 76, "Frameworks"), ("redux", 68, "State"), ("rest", 78, "APIs"),
            ("git", 85, "Tools"), ("testing", 70, "Quality"),
        ],
    },
    "Backend Developer": {
        "description": "Backend software engineer designing scalable APIs and services with Node.js, Python, Java, Express, SQL, PostgreSQL, MongoDB, Redis, Docker, authentication, and REST/GraphQL APIs.",
        "skills": [
            ("node.js", 90, "Runtime"), ("python", 88, "Languages"), ("java", 82, "Languages"),
            ("express", 78, "Frameworks"), ("sql", 88, "Databases"), ("mongodb", 80, "Databases"),
            ("postgresql", 76, "Databases"), ("rest", 86, "APIs"), ("docker", 82, "DevOps"),
            ("redis", 68, "Caching"), ("git", 84, "Tools"), ("authentication", 70, "Security"),
        ],
    },
    "Full Stack Developer": {
        "description": "Full stack web developer working across frontend and backend using React, JavaScript, TypeScript, Node.js, Express, SQL, MongoDB, REST APIs, Docker, Git, and cloud deployment.",
        "skills": [
            ("react", 90, "Frontend"), ("javascript", 94, "Languages"), ("typescript", 82, "Languages"),
            ("node.js", 90, "Backend"), ("express", 76, "Backend"), ("sql", 84, "Databases"),
            ("mongodb", 82, "Databases"), ("rest", 82, "APIs"), ("html", 72, "Frontend"),
            ("css", 72, "Frontend"), ("docker", 76, "DevOps"), ("git", 88, "Tools"),
        ],
    },
    "ML / Data Scientist": {
        "description": "Machine learning and data science engineer specializing in Python, pandas, numpy, scikit-learn, TensorFlow, PyTorch, NLP, statistics, SQL, model deployment, and data visualization.",
        "skills": [
            ("python", 96, "Languages"), ("machine learning", 92, "Core ML"), ("scikit-learn", 84, "Libraries"),
            ("tensorflow", 82, "Deep Learning"), ("pytorch", 82, "Deep Learning"), ("pandas", 84, "Data"),
            ("numpy", 80, "Data"), ("sql", 82, "Data"), ("nlp", 76, "Specialization"),
            ("statistics", 78, "Foundations"), ("docker", 70, "MLOps"), ("git", 78, "Tools"),
        ],
    },
    "DevOps / Cloud Engineer": {
        "description": "DevOps and cloud engineer managing CI/CD pipelines, Docker, Kubernetes, AWS, Azure, GCP, Linux, Terraform, monitoring, scripting, and infrastructure automation.",
        "skills": [
            ("docker", 92, "Containers"), ("kubernetes", 86, "Orchestration"), ("aws", 90, "Cloud"),
            ("azure", 74, "Cloud"), ("gcp", 72, "Cloud"), ("ci/cd", 88, "Automation"),
            ("linux", 86, "Systems"), ("terraform", 78, "IaC"), ("python", 74, "Scripting"),
            ("git", 84, "Tools"), ("networking", 72, "Systems"),
        ],
    },
    "Mobile Developer": {
        "description": "Mobile app developer building iOS and Android applications using React Native, Flutter, Dart, Kotlin, Swift, REST APIs, Firebase, state management, and mobile UI performance.",
        "skills": [
            ("react native", 88, "Frameworks"), ("flutter", 86, "Frameworks"), ("kotlin", 80, "Languages"),
            ("swift", 78, "Languages"), ("javascript", 80, "Languages"), ("rest", 80, "APIs"),
            ("firebase", 76, "Backend"), ("git", 82, "Tools"), ("testing", 68, "Quality"),
        ],
    },
    "QA / Automation Engineer": {
        "description": "Quality assurance and test automation engineer experienced in Selenium, Cypress, Playwright, Jest, API testing, Postman, CI/CD, SQL, regression testing, and bug tracking.",
        "skills": [
            ("testing", 92, "Core QA"), ("selenium", 84, "Automation"), ("cypress", 82, "Automation"),
            ("playwright", 80, "Automation"), ("jest", 76, "Unit Testing"), ("postman", 78, "API Testing"),
            ("sql", 76, "Databases"), ("ci/cd", 74, "DevOps"), ("git", 78, "Tools"),
            ("javascript", 74, "Languages"), ("python", 72, "Languages"),
        ],
    },
}

ACTION_VERBS = [
    "built", "developed", "designed", "implemented", "created", "engineered",
    "optimized", "improved", "reduced", "increased", "launched", "deployed",
    "automated", "integrated", "led", "managed", "architected", "delivered",
    "migrated", "refactored", "tested", "analyzed", "collaborated", "mentored",
    "streamlined", "scaled", "achieved", "resolved", "published", "maintained",
]

SECTION_PATTERNS = {
    "summary": (
        "Professional Summary",
        r"\b(summary|objective|profile|about me|professional summary|career objective)\b",
    ),
    "education": (
        "Education",
        r"\b(education|academic|university|college|b\.tech|b\.e\.|b\.sc|bca|mca|m\.tech|bachelor|master|cgpa|gpa)\b",
    ),
    "experience": (
        "Experience / Internships",
        r"\b(experience|internship|work history|employment|career history|work experience)\b",
    ),
    "projects": (
        "Projects",
        r"\b(projects|academic projects|personal projects|key projects)\b",
    ),
    "skills": (
        "Skills",
        r"\b(skills|technical skills|core competencies|technologies|tech stack)\b",
    ),
    "certifications": (
        "Certifications",
        r"\b(certifications|certificates|courses|licenses|training)\b",
    ),
}

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s\-]?)?(?:\(?\d{3,5}\)?[\s\-]?)?\d{3,5}[\s\-]?\d{4}")
METRIC_RE = re.compile(r"(?:\b\d+(?:\.\d+)?%|\$\s?\d+|₹\s?\d+|\b\d+\s?(?:x|k|m|ms|s|users|requests|clients|projects|hours|days)\b)", re.I)

_role_embeddings_cache = None


def _get_role_embeddings():
    global _role_embeddings_cache
    if _role_embeddings_cache is None:
        model = get_sentence_model()
        names = list(ROLE_PROFILES.keys())
        descs = [ROLE_PROFILES[n]["description"] for n in names]
        embs = model.encode(descs, normalize_embeddings=True)
        _role_embeddings_cache = (names, embs)
    return _role_embeddings_cache


def _has_skill(text_lower: str, skill: str) -> bool:
    escaped = re.escape(skill.lower())
    # Allow common variants like "nodejs" / "node.js" / "nextjs" / "next.js"
    if ".js" in skill.lower():
        base = re.escape(skill.lower().replace(".js", ""))
        pattern = rf"(?<![a-z0-9]){base}(?:\.?\s?js)?(?![a-z0-9])"
    else:
        pattern = rf"(?<![a-z0-9]){escaped}(?![a-z0-9])"
    return re.search(pattern, text_lower) is not None


def _clamp(val: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, val))


def _analyze_structure_and_impact(text: str, text_lower: str) -> dict:
    words = re.findall(r"\b\w+\b", text)
    word_count = len(words)

    email_match = EMAIL_RE.search(text)
    phone_match = PHONE_RE.search(text)
    has_linkedin = bool(re.search(r"linkedin", text_lower))
    has_github = bool(re.search(r"github", text_lower))
    has_portfolio = bool(re.search(r"\b(portfolio|vercel|netlify|github\.io)\b", text_lower))
    has_links = has_linkedin or has_github or has_portfolio

    # Action verbs (unique count)
    verbs_found = sorted({v for v in ACTION_VERBS if re.search(rf"\b{v}\b", text_lower)})
    # Quantified impact indicators (percentages, counts, savings, metrics)
    metrics_found = METRIC_RE.findall(text)

    # Section checks
    section_checks = [
        {
            "key": "contact",
            "label": "Contact Information",
            "present": bool(email_match and phone_match),
            "detail": (
                "Email and phone detected."
                if (email_match and phone_match)
                else "Include both a valid email address and phone number."
            ),
        },
        {
            "key": "links",
            "label": "Portfolio / Social Links",
            "present": has_links,
            "detail": (
                "Professional profile link detected."
                if has_links
                else "Add your LinkedIn, GitHub, or portfolio URL."
            ),
        },
    ]

    sections_present_count = 0
    for key, (label, pat) in SECTION_PATTERNS.items():
        present = bool(re.search(pat, text_lower))
        if present:
            sections_present_count += 1
        section_checks.append({
            "key": key,
            "label": label,
            "present": present,
            "detail": f"{label} section detected." if present else f"Add a dedicated {label} section.",
        })

    # Completeness score (out of 8 checks)
    total_present = sum(1 for s in section_checks if s["present"])
    completeness_score = round((total_present / len(section_checks)) * 100)

    # Impact score: action verbs + quantified numbers
    verb_pts = min(55, len(verbs_found) * 9)
    metric_pts = min(45, len(metrics_found) * 15)
    impact_score = round(_clamp(verb_pts + metric_pts))

    # Formatting / Length score (sweet spot: 250–850 words for 1–2 pages)
    if 250 <= word_count <= 850:
        length_pts = 75
    elif 150 <= word_count < 250 or 850 < word_count <= 1200:
        length_pts = 55
    elif word_count < 150:
        length_pts = 30
    else:
        length_pts = 40

    formatting_pts = length_pts + (15 if email_match else 0) + (10 if has_links else 0)
    formatting_score = round(_clamp(formatting_pts))

    return {
        "email": email_match.group(0) if email_match else "",
        "phone": phone_match.group(0).strip() if phone_match else "",
        "word_count": word_count,
        "estimated_pages": max(1, round(word_count / 450)),
        "action_verbs_found": verbs_found,
        "action_verb_count": len(verbs_found),
        "quantified_metrics": len(metrics_found),
        "has_email": bool(email_match),
        "has_phone": bool(phone_match),
        "has_linkedin": has_linkedin,
        "has_github": has_github,
        "has_portfolio": has_portfolio,
        "section_checks": section_checks,
        "completeness_score": completeness_score,
        "impact_score": impact_score,
        "formatting_score": formatting_score,
        "sections_present_count": sections_present_count,
    }


def _compute_role_matches(text: str, text_lower: str) -> tuple[str, float, list[dict], list[dict], list[dict]]:
    """
    Uses SentenceTransformer (all-MiniLM-L6-v2) semantic similarity blended with
    word-boundary skill coverage across 7 engineering tracks.
    """
    model = get_sentence_model()
    role_names, role_embs = _get_role_embeddings()

    # Truncate extremely long resumes cleanly for semantic embedding
    doc_emb = model.encode(text[:3500], normalize_embeddings=True)
    sem_sims = cosine_similarity([doc_emb], role_embs)[0]

    matches = []
    for role_name, sem_sim in zip(role_names, sem_sims):
        skill_defs = ROLE_PROFILES[role_name]["skills"]
        hit_count = sum(1 for (sk, _imp, _cat) in skill_defs if _has_skill(text_lower, sk))
        skill_ratio = hit_count / len(skill_defs) if skill_defs else 0.0
        # Blend: 60% semantic embedding fit + 40% concrete skill coverage
        # Rescale MiniLM cosine (typical resume-desc range ~0.15–0.70) into intuitive 0–100
        sem_pct = _clamp(((float(sem_sim) - 0.12) / 0.58) * 100)
        blended = round(_clamp(0.6 * sem_pct + 0.4 * (skill_ratio * 100)), 1)
        matches.append({
            "role": role_name,
            "match_percent": blended,
            "semantic_score": round(sem_pct, 1),
            "skill_coverage": round(skill_ratio * 100, 1),
            "matched_count": hit_count,
            "total_skills": len(skill_defs),
        })

    matches.sort(key=lambda x: x["match_percent"], reverse=True)
    best_role = matches[0]["role"]
    best_conf = matches[0]["match_percent"]

    matched_skills = []
    missing_skills = []
    for sk, imp, cat in ROLE_PROFILES[best_role]["skills"]:
        if _has_skill(text_lower, sk):
            matched_skills.append({"skill": sk, "importance": imp, "category": cat})
        else:
            missing_skills.append({
                "skill": sk,
                "importance": imp,
                "category": cat,
                "priority": "high" if imp >= 82 else "medium",
            })

    missing_skills.sort(key=lambda x: x["importance"], reverse=True)
    matched_skills.sort(key=lambda x: x["importance"], reverse=True)

    return best_role, best_conf, matches, matched_skills, missing_skills


def _build_insights(struct: dict, matched_skills: list, missing_skills: list, best_role: str) -> tuple[list[str], list[dict]]:
    strengths = []
    suggestions = []

    if struct["has_email"] and struct["has_phone"]:
        strengths.append("Contact details (email and phone) are clearly visible.")
    else:
        suggestions.append({
            "priority": "high",
            "category": "Contact",
            "tip": "Add both a professional email address and phone number in the header.",
        })

    if struct["has_github"] and struct["has_linkedin"]:
        strengths.append("Both LinkedIn and GitHub profiles are linked.")
    elif not struct["has_linkedin"] or not struct["has_github"]:
        missing_links = []
        if not struct["has_linkedin"]:
            missing_links.append("LinkedIn")
        if not struct["has_github"]:
            missing_links.append("GitHub")
        suggestions.append({
            "priority": "medium",
            "category": "Links",
            "tip": f"Add your {' and '.join(missing_links)} profile link so recruiters can verify your work.",
        })

    if len(matched_skills) >= 5:
        strengths.append(f"Strong core skill alignment for {best_role} ({len(matched_skills)} key skills matched).")

    if missing_skills:
        top_missing = ", ".join(m["skill"].title() for m in missing_skills[:3])
        suggestions.append({
            "priority": "high",
            "category": "Skills",
            "tip": f"Close high-impact gaps for {best_role}: consider learning or highlighting {top_missing}.",
        })

    if struct["action_verb_count"] >= 4:
        strengths.append(f"Good use of action verbs ({struct['action_verb_count']} distinct verbs detected).")
    else:
        suggestions.append({
            "priority": "medium",
            "category": "Impact",
            "tip": "Start experience and project bullets with strong action verbs (e.g., Built, Optimized, Deployed, Automated).",
        })

    if struct["quantified_metrics"] >= 2:
        strengths.append(f"Includes measurable results ({struct['quantified_metrics']} quantified metrics found).")
    else:
        suggestions.append({
            "priority": "high",
            "category": "Impact",
            "tip": "Quantify achievements with numbers (e.g., 'Reduced API latency by 35%' or 'Served 500+ active users').",
        })

    wc = struct["word_count"]
    if 250 <= wc <= 850:
        strengths.append(f"Concise resume length ({wc} words — ideal for 1–2 pages).")
    elif wc < 250:
        suggestions.append({
            "priority": "high",
            "category": "Length",
            "tip": f"Your resume is quite brief ({wc} words). Expand project descriptions, technologies used, and measurable outcomes (aim for 300–650 words).",
        })
    else:
        suggestions.append({
            "priority": "low",
            "category": "Length",
            "tip": f"Your resume is dense ({wc} words). Trim older or repetitive bullets to stay crisp and scannable.",
        })

    for sec in struct["section_checks"]:
        if sec["key"] in ("summary", "education", "experience", "projects", "skills") and not sec["present"]:
            suggestions.append({
                "priority": "high" if sec["key"] in ("education", "skills", "projects") else "medium",
                "category": "Structure",
                "tip": sec["detail"],
            })

    priority_order = {"high": 0, "medium": 1, "low": 2}
    suggestions.sort(key=lambda s: priority_order.get(s["priority"], 2))
    return strengths[:6], suggestions[:7]


async def analyze_resume(file, target_role: str | None = None, job_description: str | None = None):
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file uploaded. Please select a valid PDF.")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext and ext != ".pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported for resume analysis. Please convert your file to PDF and try again.")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(contents)
            tmp_path = tmp.name
        text = extract_text(tmp_path)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this PDF file. Please ensure it isn't corrupted or password-protected.")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No selectable text found in this PDF. Image-based/scanned PDFs (or JPEG-exported PDFs) cannot be read — please upload a text-based PDF."
        )

    text_lower = text.lower()
    extracted = extract_profile_fields(text)

    # 1. Trained sklearn model predictions
    placement_model, ats_model, vectorizer = get_sklearn_models()
    vector = vectorizer.transform([text])
    raw_placement = float(placement_model.predict_proba(vector)[0][1] * 100)
    raw_ats = _clamp(float(ats_model.predict(vector)[0]))

    # 2. Structural / ATS / Impact audit
    struct = _analyze_structure_and_impact(text, text_lower)

    # 3. Semantic + skill-based role matching across all 7 career tracks
    best_role, role_confidence, role_matches, matched_skills, missing_skills = _compute_role_matches(text, text_lower)

    # Determine explicit analysis basis (Job Description > Target Role > Auto-detected Role)
    jd_clean = (job_description or "").strip()
    role_clean = (target_role or "").strip()
    basis_type = "auto_role"
    analysis_basis = f"Auto-detected Role: {best_role}"
    score_formula = "35% ML Model + 25% Role Skill Match + 15% Completeness + 15% Formatting + 10% Impact"

    if len(jd_clean) >= 30:
        basis_type = "job_description"
        analysis_basis = "Custom Job Description Match"
        score_formula = "30% ML Model + 35% JD Keyword & Semantic Fit + 15% Completeness + 10% Formatting + 10% Impact"

        # Semantic similarity between resume and pasted JD
        model = get_sentence_model()
        embs = model.encode([text[:3500], jd_clean[:3500]], normalize_embeddings=True)
        jd_sim = float(cosine_similarity([embs[0]], [embs[1]])[0][0])
        role_confidence = round(_clamp(((jd_sim - 0.15) / 0.60) * 100), 1)

        # Extract concrete skill requirements from JD
        jd_skills = extract_all_known_skills(jd_clean)
        resume_skills_lower = {s.lower() for s in extracted["skills"]}
        if jd_skills:
            matched_skills = [
                {"skill": sk, "importance": 88, "category": "JD Skill"}
                for sk in jd_skills
                if sk.lower() in resume_skills_lower or _has_skill(text_lower, sk)
            ]
            missing_skills = [
                {"skill": sk, "importance": 88, "category": "JD Skill", "priority": "high"}
                for sk in jd_skills
                if sk.lower() not in resume_skills_lower and not _has_skill(text_lower, sk)
            ]
            best_role = role_clean if role_clean in ROLE_PROFILES else f"JD Target ({best_role})"
    elif role_clean and role_clean in ROLE_PROFILES:
        basis_type = "target_role"
        analysis_basis = f"Target Role: {role_clean}"
        best_role = role_clean
        selected_match = next((m for m in role_matches if m["role"] == role_clean), None)
        if selected_match:
            role_confidence = selected_match["match_percent"]
        matched_skills = []
        missing_skills = []
        for sk, imp, cat in ROLE_PROFILES[role_clean]["skills"]:
            if _has_skill(text_lower, sk):
                matched_skills.append({"skill": sk, "importance": imp, "category": cat})
            else:
                missing_skills.append({
                    "skill": sk, "importance": imp, "category": cat,
                    "priority": "high" if imp >= 82 else "medium",
                })
        missing_skills.sort(key=lambda x: x["importance"], reverse=True)
        matched_skills.sort(key=lambda x: x["importance"], reverse=True)

    # Keyword coverage %
    total_role_skills = len(matched_skills) + len(missing_skills)
    keyword_score = round((len(matched_skills) / total_role_skills) * 100) if total_role_skills else round(role_confidence)

    # 4. Blended final scores
    if basis_type == "job_description":
        jd_blend = 0.55 * keyword_score + 0.45 * role_confidence
        final_ats = round(
            _clamp(
                0.30 * raw_ats
                + 0.35 * jd_blend
                + 0.15 * struct["completeness_score"]
                + 0.10 * struct["formatting_score"]
                + 0.10 * struct["impact_score"]
            ),
            1,
        )
    else:
        final_ats = round(
            _clamp(
                0.35 * raw_ats
                + 0.25 * keyword_score
                + 0.15 * struct["completeness_score"]
                + 0.15 * struct["formatting_score"]
                + 0.10 * struct["impact_score"]
            ),
            1,
        )

    final_placement = round(
        _clamp(
            0.40 * raw_placement
            + 0.30 * role_confidence
            + 0.15 * struct["completeness_score"]
            + 0.15 * struct["impact_score"]
        ),
        1,
    )

    score_breakdown = {
        "keyword_match": keyword_score,
        "semantic_fit": round(role_confidence),
        "completeness": struct["completeness_score"],
        "impact": struct["impact_score"],
        "formatting": struct["formatting_score"],
    }

    strengths, suggestions = _build_insights(struct, matched_skills, missing_skills, best_role)

    # Union of role-matched + all extracted skills for profile auto-fill
    merged_skills = list(dict.fromkeys(extracted["skills"] + [m["skill"].title() if m["skill"].islower() else m["skill"] for m in matched_skills]))

    return {
        "ats_score": final_ats,
        "placement_probability": final_placement,
        "model_ats_raw": round(raw_ats, 1),
        "model_placement_raw": round(raw_placement, 1),
        "analysis_basis": analysis_basis,
        "basis_type": basis_type,
        "score_formula": score_formula,
        "detected_role": best_role,
        "role_confidence": role_confidence,
        "role_matches": role_matches,
        "name": extracted["name"],
        "phone": extracted["phone"] or struct["phone"],
        "email": extracted["email"] or struct["email"],
        "college": extracted["college"],
        "branch": extracted["branch"],
        "graduationYear": extracted["graduationYear"],
        "cgpa": extracted["cgpa"],
        "skills": merged_skills,
        "extracted_profile": {
            "name": extracted["name"] or "",
            "email": extracted["email"] or struct["email"] or "",
            "phone": extracted["phone"] or struct["phone"] or "",
            "college": extracted["college"] or "",
            "branch": extracted["branch"] or "",
            "graduationYear": extracted["graduationYear"],
            "cgpa": extracted["cgpa"],
            "skills": merged_skills,
        },
        "matched_skills": matched_skills,
        "missing_skills": [m["skill"] for m in missing_skills[:10]],
        "missing_skills_detail": missing_skills[:10],
        "score_breakdown": score_breakdown,
        "section_checks": struct["section_checks"],
        "quality_metrics": {
            "word_count": struct["word_count"],
            "estimated_pages": struct["estimated_pages"],
            "action_verb_count": struct["action_verb_count"],
            "action_verbs_found": struct["action_verbs_found"],
            "quantified_metrics": struct["quantified_metrics"],
            "has_email": struct["has_email"],
            "has_phone": struct["has_phone"],
            "has_linkedin": struct["has_linkedin"],
            "has_github": struct["has_github"],
            "has_portfolio": struct["has_portfolio"],
        },
        "strengths": strengths,
        "suggestions": suggestions,
    }
