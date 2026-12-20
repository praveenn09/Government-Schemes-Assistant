FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOME=/home/user \
    PATH="/home/user/.local/bin:$PATH" \
    HF_HOME=/home/user/.cache/huggingface \
    ANONYMIZED_TELEMETRY=False \
    CHROMA_TELEMETRY=False

RUN useradd -m -u 1000 user

WORKDIR /app

# Install CPU-only PyTorch first to avoid large CUDA downloads
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir -r requirements.txt

# Copy backend modules and pre-built ChromaDB vector index
COPY --chown=user:user main.py auth.py chat_db.py ./
COPY --chown=user:user index ./index

RUN chown -R user:user /app

USER user

# Pre-cache embedding model for fast startup on Hugging Face Spaces
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('intfloat/multilingual-e5-small')"

EXPOSE 7860

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
