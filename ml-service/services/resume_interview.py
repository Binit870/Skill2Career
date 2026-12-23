"""
services/resume_interview.py

Extracts skills, projects, experience highlights, and education from an
uploaded resume PDF and generates personalized interview questions paired
with concise reference answers so answer_scorer.py can grade every answer
meaningfully.
"""

import os
import re
import random
import tempfile
from fastapi import HTTPException

from resume_parser import extract_text
from profile_extractor import extract_profile_fields
from services.question_selector import generate_questions

SKILL_QUESTION_BANK = {
    "react": (
        "On your resume you list React. How do you manage state and avoid unnecessary re-renders in a growing React app?",
        "Use local state where possible, lift shared state cleanly, use Context or state libraries only for cross-cutting data, memoize expensive computations with useMemo/useCallback and React.memo where profiling justifies it, and use stable keys in lists.",
    ),
    "javascript": (
        "You mentioned JavaScript. Can you explain the event loop, promises, and how async/await handles asynchronous work?",
        "JavaScript runs single-threaded on a call stack while the event loop schedules callbacks. Promises represent future values and run handlers in the microtask queue before macrotasks like setTimeout. Async/await is syntactic sugar over promises using try/catch for errors.",
    ),
    "typescript": (
        "You listed TypeScript. What benefits does static typing add to a JavaScript codebase, and how do you handle unknown external API data?",
        "TypeScript catches type errors at compile time, improves refactoring and IDE autocomplete, and documents contracts. For external API data, type responses as unknown and validate at runtime with type guards or schema validators before trusting fields.",
    ),
    "node.js": (
        "You listed Node.js. How do you structure a Node.js REST API for reliability, error handling, and performance?",
        "Separate routes, controllers, services, and data access layers. Use centralized async error handling middleware, input validation, rate limiting, non-blocking async I/O, proper HTTP status codes, and environment-based configuration.",
    ),
    "express": (
        "Since you have worked with Express, how does middleware chaining work and where do you place error-handling middleware?",
        "Express middleware functions receive req, res, and next and run in registration order for auth, logging, parsing, and validation. Error-handling middleware takes four arguments (err, req, res, next) and must be registered last after all routes.",
    ),
    "python": (
        "You list Python on your resume. When would you choose Python lists vs tuples vs sets vs dictionaries?",
        "Use lists for ordered mutable sequences, tuples for fixed immutable records, sets for unique membership tests in O(1) average time, and dictionaries for key-value lookups in O(1) average time.",
    ),
    "java": (
        "You mentioned Java. Explain the difference between an abstract class and an interface, and when you would use each.",
        "An abstract class can hold state, constructors, and partial implementation for tightly related classes using single inheritance. An interface defines a contract of capabilities that unrelated classes can implement across multiple inheritance.",
    ),
    "sql": (
        "You listed SQL. How would you diagnose and speed up a slow SELECT query on a large table?",
        "Inspect the execution plan with EXPLAIN, add appropriate indexes on WHERE/JOIN/ORDER BY columns, avoid SELECT *, eliminate unnecessary nested subqueries or N+1 queries, paginate results, and check cardinality.",
    ),
    "mongodb": (
        "You listed MongoDB. How do you decide between embedding documents versus referencing them across collections?",
        "Embed data that is always read together and bounded in size for fast single-read performance. Reference data that is large, unbounded, frequently updated independently, or shared across many documents, and add indexes on query fields.",
    ),
    "docker": (
        "You listed Docker. Why do teams containerize apps, and how do you keep production Docker images small and secure?",
        "Containers guarantee consistent runtime environments across dev, test, and production. Use multi-stage builds, slim or alpine base images, a proper .dockerignore, non-root users, pinned dependencies, and avoid baking secrets into image layers.",
    ),
    "aws": (
        "You listed AWS. How would you securely deploy a web app with a backend API and database on AWS?",
        "Host the frontend via S3/CloudFront or Amplify, run the backend behind a load balancer in private subnets using ECS/EC2/App Runner, place the database in private subnets with security groups, store secrets in Secrets Manager, and apply least-privilege IAM roles.",
    ),
    "git": (
        "You listed Git. Describe your branching workflow and how you resolve merge conflicts safely.",
        "Use feature branches off main, make small focused commits, pull or rebase frequently, open pull requests with reviews, and resolve conflicts by carefully comparing both sides, running tests, and verifying diffs before merging.",
    ),
    "machine learning": (
        "You listed Machine Learning. How do you detect overfitting and what steps do you take to fix it?",
        "Compare training and validation metrics; a large gap indicates overfitting. Fix it by adding more data, simplifying the model, applying regularization (L1/L2, dropout), using cross-validation, early stopping, or feature selection.",
    ),
    "tensorflow": (
        "You listed TensorFlow. Walk through how you prepare data, train a model, and monitor generalization.",
        "Split data into train/validation/test sets, build reproducible input pipelines with batching and normalization, choose appropriate loss and optimizer, monitor validation loss with callbacks like early stopping, and evaluate on the held-out test set.",
    ),
    "html": (
        "You mentioned HTML. Why is semantic HTML important for accessibility and SEO?",
        "Semantic elements like header, nav, main, article, button, and form communicate structure and meaning to screen readers, keyboard navigation tools, and search engines, improving both usability and indexing.",
    ),
    "css": (
        "You listed CSS. When would you choose Flexbox versus CSS Grid for a responsive layout?",
        "Use Flexbox for one-dimensional layouts along a single row or column (navbars, button groups, alignment). Use CSS Grid for two-dimensional page or card layouts that coordinate both rows and columns.",
    ),
    "tailwind css": (
        "You listed Tailwind CSS. What are the main benefits and trade-offs of utility-first CSS in a team project?",
        "Tailwind speeds up development with consistent design tokens, avoids unused CSS via purging, and removes naming overhead. Trade-offs include verbose class lists, solved by extracting reusable React components and theme tokens.",
    ),
    "rest api": (
        "You mentioned REST APIs. What makes a REST API well-designed regarding status codes, methods, and pagination?",
        "Use resource-oriented URLs with proper HTTP verbs (GET, POST, PUT/PATCH, DELETE), accurate status codes (200, 201, 400, 401, 403, 404, 409, 500), consistent JSON error shapes, input validation, versioning, and pagination on collection endpoints.",
    ),
    "testing": (
        "You listed testing. Explain the difference between unit, integration, and end-to-end tests and how you balance them.",
        "Unit tests verify isolated functions quickly, integration tests check interactions between modules or APIs/databases, and E2E tests validate real user flows in the browser. Favor many fast unit tests, solid integration tests, and focused critical E2E tests.",
    ),
    "cybersecurity": (
        "You mentioned security. Name three common web vulnerabilities and how you prevent them.",
        "Common issues include XSS (escape output and avoid unsafe HTML injection), SQL/NoSQL injection (parameterized queries and strict validation), and broken authentication/access control (hashed passwords, least-privilege authorization, rate limiting).",
    ),
}

PROJECT_HEADER_RE = re.compile(r"\b(projects|academic projects|personal projects|key projects)\b", re.I)
EXP_HEADER_RE = re.compile(r"\b(experience|internship|work experience|employment)\b", re.I)
NEXT_SECTION_RE = re.compile(
    r"^(?:education|technical skills|skills|certifications|certificates|achievements|languages|summary|objective|projects|experience|internship)\b",
    re.I,
)


def _extract_section_items(text: str, start_re: re.Pattern, max_items: int = 3) -> list[str]:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    items = []
    in_section = False
    for line in lines:
        if start_re.search(line) and len(line) <= 45:
            in_section = True
            continue
        if in_section:
            if NEXT_SECTION_RE.search(line) and len(line) <= 35:
                break
            cleaned = re.sub(r"^[\-\•\*]+\s*", "", line).strip()
            # Keep crisp titles/entries rather than long paragraphs or bare dates
            if 4 <= len(cleaned) <= 95 and not re.fullmatch(r"[\d\-\—\s/]+", cleaned):
                items.append(cleaned)
                if len(items) >= max_items:
                    break
    return items


async def generate_resume_interview(
    file,
    role: str = "Software Developer",
    difficulty: str = "medium",
    num_questions: int = 8,
) -> dict:
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty PDF file uploaded.")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext and ext != ".pdf":
        raise HTTPException(status_code=400, detail="Only text-based PDF resumes are supported.")

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(contents)
            tmp_path = tmp.name
        text = extract_text(tmp_path)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this PDF file. Please upload a valid text-based PDF.")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No selectable text found in this PDF. Please upload a text-based PDF (not a scanned image)."
        )

    num_questions = max(3, min(12, int(num_questions or 8)))
    profile = extract_profile_fields(text)
    skills = profile.get("skills") or []
    projects = _extract_section_items(text, PROJECT_HEADER_RE, max_items=2)
    experiences = _extract_section_items(text, EXP_HEADER_RE, max_items=2)

    pairs = []

    # 1. Personalized project question(s)
    if projects:
        proj_name = projects[0].split("—")[0].split("|")[0].strip()
        pairs.append((
            f"Walk me through your project '{proj_name}' from your resume. What problem did it solve, what architecture did you choose, and what was the hardest bug or trade-off?",
            "State the problem and users clearly, explain the architecture and tech stack choices, describe one concrete technical challenge or trade-off you solved personally, and mention a measurable result or lesson learned.",
        ))

    # 2. Personalized experience/internship question
    if experiences:
        exp_line = experiences[0].split("—")[0].strip()
        pairs.append((
            f"Tell me about your experience with '{exp_line}' listed on your resume. What feature or task did you own end-to-end, and how did you verify it worked well?",
            "Explain your specific responsibilities using action verbs, describe the end-to-end implementation, mention testing, review, or monitoring practices, and highlight the impact on the team or users.",
        ))

    # 3. Personalized skill deep-dive questions from the actual resume
    matched_bank_keys = []
    for sk in skills:
        key = sk.lower().strip()
        if key in SKILL_QUESTION_BANK and key not in matched_bank_keys:
            matched_bank_keys.append(key)
        elif key.replace(".js", "") in SKILL_QUESTION_BANK and key.replace(".js", "") not in matched_bank_keys:
            matched_bank_keys.append(key.replace(".js", ""))
        elif key == "rest api" and "rest api" not in matched_bank_keys:
            matched_bank_keys.append("rest api")

    random.shuffle(matched_bank_keys)
    max_skill_qs = max(2, num_questions - len(pairs) - 2)
    for k in matched_bank_keys[:max_skill_qs]:
        pairs.append(SKILL_QUESTION_BANK[k])

    # 4. Resume-gap / role-readiness behavioral question
    pairs.append((
        f"Looking at your resume for a {role} role, which area do you think you need to strengthen most right now, and how are you actively improving it?",
        "Show honest self-awareness tied to a real skill gap, explain concrete actions being taken (projects, docs, testing, practice), and demonstrate eagerness to learn quickly on the job.",
    ))

    # 5. Fill remaining slots with semantically matched role questions from the bank
    remaining = num_questions - len(pairs)
    if remaining > 0:
        bank_data = generate_questions(role, difficulty)
        b_qs = bank_data.get("questions") or []
        b_as = bank_data.get("ideal_answers") or []
        existing_texts = {q.lower() for q, _ in pairs}
        for q, a in zip(b_qs, b_as):
            if q.lower() not in existing_texts:
                pairs.append((q, a))
                existing_texts.add(q.lower())
            if len(pairs) >= num_questions:
                break

    pairs = pairs[:num_questions]

    return {
        "role": role,
        "difficulty": difficulty,
        "source": "resume",
        "questions": [q for q, _ in pairs],
        "ideal_answers": [a for _, a in pairs],
        "extracted_summary": {
            "name": profile.get("name") or "",
            "skills": skills[:12],
            "projects": projects,
            "experiences": experiences,
        },
    }
