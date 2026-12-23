# ml_models.py
import os
import joblib
from typing import Any

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

_sentence_model = None
_placement_model = None
_ats_model = None
_vectorizer = None


def get_sentence_model() -> Any:
    global _sentence_model
    if _sentence_model is None:
        from sentence_transformers import SentenceTransformer  # lazy import
        local_model_path = os.getenv("MODEL_PATH", "/app/model_cache/all-MiniLM-L6-v2")
        if local_model_path and os.path.isdir(local_model_path):
            _sentence_model = SentenceTransformer(local_model_path, local_files_only=True)
        else:
            _sentence_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _sentence_model


def get_sklearn_models():
    global _placement_model, _ats_model, _vectorizer
    if _placement_model is None:
        models_dir = os.path.join(BASE_DIR, "models")

        _placement_model = joblib.load(
            os.path.join(models_dir, "placement_model.pkl")
        )
        _ats_model = joblib.load(
            os.path.join(models_dir, "ats_model.pkl")
        )
        _vectorizer = joblib.load(
            os.path.join(models_dir, "vectorizer.pkl")
        )

    return _placement_model, _ats_model, _vectorizer