FROM python:3.11-slim

WORKDIR /app

# Keep runtime fast, quiet, and safe for Hugging Face Spaces non-root users
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    TOKENIZERS_PARALLELISM=false \
    HF_HOME=/app/.cache/huggingface \
    MODEL_PATH=/app/model_cache/all-MiniLM-L6-v2

# 1. Install CPU-only PyTorch (~200 MB instead of ~2.5 GB CUDA build)
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

# 2. Install remaining Python dependencies (cached layer unless requirements.txt changes)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 3. Bake all-MiniLM-L6-v2 directly into the image (no download on container startup)
RUN mkdir -p /app/.cache/huggingface /app/model_cache \
    && python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2').save('/app/model_cache/all-MiniLM-L6-v2')" \
    && chmod -R a+rX /app/model_cache /app/.cache

# 4. Copy application code last so code-only edits rebuild in seconds
COPY . .

# Hugging Face Spaces expects port 7860
EXPOSE 7860

CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-7860} --workers 1"]
