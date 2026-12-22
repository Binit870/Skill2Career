import json
import random
import os
import functools

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "assessment_questions.json")
EXTRA_DATASET_PATH = os.path.join(BASE_DIR, "dataset", "extra_assessment_questions.json")


@functools.lru_cache(maxsize=1)
def load_questions():
    with open(DATASET_PATH, encoding="utf-8") as f:
        base = json.load(f)
    if os.path.exists(EXTRA_DATASET_PATH):
        with open(EXTRA_DATASET_PATH, encoding="utf-8") as f:
            extra = json.load(f)
        for k, v in extra.items():
            base[k] = v
    return base


TOPIC_ALIASES = {
    "aptitude": "aptitude",
    "reasoning": "reasoning",
    "verbal": "verbal",
    "technical": "technical",
    "coding": "technical",
    "ml": "ml",
    "machine learning": "ml",
    "frontend": "frontend",
    "react": "frontend",
    "backend": "backend",
    "node": "backend",
    "fullstack": "fullstack",
    "full stack": "fullstack",
    "devops": "devops",
    "cloud": "devops",
    "cybersecurity": "cybersecurity",
    "security": "cybersecurity",
    "data_science": "data_science",
    "data science": "data_science",
    "mobile": "mobile",
    "qa": "qa",
    "testing": "qa",
    "system_design": "system_design",
    "system design": "system_design",
    "ui_ux": "ui_ux",
    "ui/ux": "ui_ux",
    "design": "ui_ux",
    "product": "product",
    "hr_behavioral": "hr_behavioral",
    "hr": "hr_behavioral",
    "behavioral": "hr_behavioral",
    "business_marketing": "business_marketing",
    "marketing": "business_marketing",
    "business": "business_marketing",
    "finance_core": "finance_core",
    "finance": "finance_core",
    "mixed": "mixed",
}


def generate_assessment(
    topic: str,
    num_questions: int = 10,
    time_per_question: int = 30,
    tf_ratio: float = 0.3,
):
    data = load_questions()
    key = TOPIC_ALIASES.get(topic.strip().lower())

    if key == "fullstack":
        all_mcq = list(data.get("frontend", {}).get("mcq", [])) + list(data.get("backend", {}).get("mcq", []))
        all_tf = list(data.get("frontend", {}).get("truefalse", [])) + list(data.get("backend", {}).get("truefalse", []))
    elif not key or key == "mixed" or key not in data:
        all_mcq, all_tf = [], []
        for v in data.values():
            all_mcq.extend(v.get("mcq", []))
            all_tf.extend(v.get("truefalse", []))
    else:
        all_mcq = list(data[key]["mcq"])
        all_tf = list(data[key]["truefalse"])

    # If a specialized role topic has fewer items than requested, top up from technical/mixed
    if len(all_mcq) + len(all_tf) < num_questions and key not in ("mixed", None):
        fallback_mcq = list(data.get("technical", {}).get("mcq", [])) + list(data.get("aptitude", {}).get("mcq", []))
        fallback_tf = list(data.get("technical", {}).get("truefalse", []))
        random.shuffle(fallback_mcq)
        random.shuffle(fallback_tf)
        existing_q = {q["question"] for q in all_mcq + all_tf}
        for q in fallback_mcq:
            if q["question"] not in existing_q:
                all_mcq.append(q)
                existing_q.add(q["question"])
            if len(all_mcq) >= num_questions:
                break
        for q in fallback_tf:
            if q["question"] not in existing_q:
                all_tf.append(q)
                existing_q.add(q["question"])
            if len(all_tf) >= max(3, round(num_questions * tf_ratio)):
                break

    tf_ratio = max(0.0, min(tf_ratio, 1.0))

    n_tf = min(round(num_questions * tf_ratio), len(all_tf))
    n_mcq = min(num_questions - n_tf, len(all_mcq))

    shortfall = num_questions - n_tf - n_mcq
    if shortfall > 0:
        extra = min(shortfall, len(all_mcq) - n_mcq)
        n_mcq += extra
        shortfall -= extra
    if shortfall > 0:
        n_tf += min(shortfall, len(all_tf) - n_tf)

    random.shuffle(all_mcq)
    random.shuffle(all_tf)

    pool = []
    for q in all_mcq[:n_mcq]:
        pool.append({
            "type": "mcq",
            "question": q["question"],
            "options": q["options"],
            "answer": q["answer"],
            "explanation": q.get("explanation", ""),
            "time_limit": time_per_question,
        })
    for q in all_tf[:n_tf]:
        pool.append({
            "type": "truefalse",
            "question": q["question"],
            "options": ["True", "False"],
            "answer": q["answer"],
            "explanation": q.get("explanation", ""),
            "time_limit": time_per_question,
        })

    random.shuffle(pool)
    for i, q in enumerate(pool):
        q["id"] = i + 1

    return {
        "topic": topic,
        "total_questions": len(pool),
        "time_per_question": time_per_question,
        "mcq_count": n_mcq,
        "tf_count": n_tf,
        "questions": pool,
    }
