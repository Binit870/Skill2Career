# services/answer_scorer.py
import os
import functools
from sklearn.metrics.pairwise import cosine_similarity
from ml_models import get_sentence_model

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "interview_questions.json")


@functools.lru_cache(maxsize=1)
def _load_questions() -> list:
    import json
    with open(DATASET_PATH, encoding="utf-8") as f:
        raw = json.load(f)
    flat = []
    for role_group in raw:
        for diff_group in role_group:
            for q in diff_group:
                if isinstance(q, dict):
                    flat.append(q)
    return flat


def _normalize(text: str) -> str:
    return text.strip().lower()


def evaluate_answers(role: str, responses: list) -> dict:
    model = get_sentence_model()
    questions_data = _load_questions()

    # Pass 1: resolve reference answers and separate items needing embedding
    prepared = []
    texts_to_encode = []

    for item in responses:
        question = item["question"]
        student_answer = item.get("student_answer", "").strip()

        # Prefer server-supplied ideal_answer (used for personalized resume questions)
        ideal_answer = (item.get("ideal_answer") or "").strip() or None

        if not ideal_answer:
            for q in questions_data:
                if _normalize(q.get("question", "")) == _normalize(question):
                    if _normalize(q.get("role", "")) == _normalize(role):
                        ideal_answer = q.get("ideal_answer", "")
                        break
        if not ideal_answer:
            for q in questions_data:
                if _normalize(q.get("question", "")) == _normalize(question):
                    ideal_answer = q.get("ideal_answer", "")
                    break

        if not ideal_answer:
            prepared.append(("missing_ref", question, student_answer, None))
        elif not student_answer:
            prepared.append(("empty_answer", question, student_answer, None))
        else:
            idx = len(texts_to_encode)
            texts_to_encode.append(ideal_answer)
            texts_to_encode.append(student_answer)
            prepared.append(("score", question, student_answer, idx))

    # Batch-encode all ideal/student answer pairs in a single forward pass on CPU
    embeddings = model.encode(texts_to_encode) if texts_to_encode else []

    results = []
    total_score = 0
    scored_count = 0

    for status, question, student_answer, idx in prepared:
        if status == "missing_ref":
            results.append({
                "question": question,
                "score": 0,
                "feedback": "Reference answer not found for this question.",
            })
            continue

        scored_count += 1

        if status == "empty_answer":
            results.append({
                "question": question,
                "score": 0,
                "feedback": "No answer was recorded. Try speaking or typing a concise 2–4 sentence response.",
            })
            continue

        ideal_emb = embeddings[idx]
        student_emb = embeddings[idx + 1]
        similarity = float(cosine_similarity([ideal_emb], [student_emb])[0][0])

        # Gentle adjustment if an answer is extremely short (1–4 words)
        word_len = len(student_answer.split())
        if word_len < 5:
            similarity *= 0.72

        if similarity < 0.28:
            score, feedback = 2, "Answer needs significant improvement — cover the core concept and give a specific example."
        elif similarity < 0.45:
            score, feedback = 4, "Partially on track — add concrete technical details or structure your answer clearly."
        elif similarity < 0.62:
            score, feedback = 6, "Good answer — you covered key ideas. Mentioning trade-offs or an example would make it stronger."
        elif similarity < 0.76:
            score, feedback = 8, "Strong answer! Clear explanation covering most key points."
        elif similarity < 0.86:
            score, feedback = 9, "Very strong answer with great clarity and depth."
        else:
            score, feedback = 10, "Excellent answer — crisp, thorough, and well-structured."

        total_score += score
        results.append({
            "question": question,
            "score": score,
            "feedback": feedback,
        })

    overall_score = round(total_score / scored_count) if scored_count else 0
    return {"overall_score": overall_score, "results": results}
