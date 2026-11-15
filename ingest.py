
"""
Step 1: PDFs -> clean text -> chunks (with metadata) -> embeddings -> ChromaDB.

Folder layout expected:
    data/
      pm_kisan/
      ayushman_bharat/
      scholarship/

Run: python ingest.py

Output:
    index/chroma_db/
"""

import re
from pathlib import Path
import chromadb
from chromadb.config import Settings
import pymupdf
from sentence_transformers import SentenceTransformer

DATA_DIR = Path("data")
OUT_DIR = Path("index")
CHROMA_DIR = OUT_DIR / "chroma_db"

MODEL_NAME = "intfloat/multilingual-e5-small"

CHUNK_WORDS = 250
OVERLAP_WORDS = 40
MIN_PAGE_CHARS = 50
MIN_CHUNK_WORDS = 20


def clean(text: str) -> str:
    text = re.sub(r"-\n(\w)", r"\1", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def chunk_words(text: str):
    words = text.split()

    if len(words) <= CHUNK_WORDS:
        return [" ".join(words)] if words else []

    step = CHUNK_WORDS - OVERLAP_WORDS
    chunks = []

    for start in range(0, len(words), step):
        piece = words[start:start + CHUNK_WORDS]

        if len(piece) >= MIN_CHUNK_WORDS:
            chunks.append(" ".join(piece))

        if start + CHUNK_WORDS >= len(words):
            break

    return chunks


def extract_chunks():
    chunks = []

    for scheme_dir in sorted(
        p for p in DATA_DIR.iterdir() if p.is_dir()
    ):
        scheme = scheme_dir.name.replace("_", " ").title()

        for pdf_path in sorted(scheme_dir.glob("*.pdf")):
            doc = pymupdf.open(pdf_path)
            empty_pages = 0
            n_chunks_before = len(chunks)

            for page_num, page in enumerate(doc, start=1):
                text = clean(page.get_text("text"))

                if len(text) < MIN_PAGE_CHARS:
                    empty_pages += 1
                    continue

                for piece in chunk_words(text):
                    chunks.append({
                        "id": len(chunks),
                        "scheme": scheme,
                        "source": pdf_path.name,
                        "page": page_num,
                        "text": piece,
                    })

            added = len(chunks) - n_chunks_before

            warn = (
                f"  <-- {empty_pages} pages had no text "
                "(scanned? needs OCR)"
                if empty_pages else ""
            )

            print(
                f"[{scheme}] {pdf_path.name}: "
                f"{len(doc)} pages, {added} chunks{warn}"
            )

            doc.close()

    return chunks


def main():
    if not DATA_DIR.exists():
        raise SystemExit(
            "Create a 'data' folder with one subfolder per scheme "
            "and put the PDFs inside."
        )

    chunks = extract_chunks()

    if not chunks:
        raise SystemExit(
            "No text extracted. Check data/<scheme>/ folders."
        )

    print(f"\nTotal chunks: {len(chunks)}")

    # Load embedding model
    print(f"Loading embedding model: {MODEL_NAME}")

    model = SentenceTransformer(MODEL_NAME)

    # Generate embeddings
    # E5 requires passage: prefix for documents
    texts = ["passage: " + c["text"] for c in chunks]

    embeddings = model.encode(
        texts,
        batch_size=32,
        show_progress_bar=True,
        normalize_embeddings=True
    )

    # Create persistent ChromaDB client
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    client = chromadb.PersistentClient(
        path=str(CHROMA_DIR)
    )

    # Create collection
    collection = client.get_or_create_collection(
        name="government_schemes",
        metadata={"hnsw:space": "cosine"}
    )

    # Convert metadata into ChromaDB-compatible format
    ids = [str(c["id"]) for c in chunks]

    documents = [c["text"] for c in chunks]

    metadatas = [
        {
            "scheme": c["scheme"],
            "source": c["source"],
            "page": c["page"]
        }
        for c in chunks
    ]

    # Insert embeddings and documents
    BATCH_SIZE = 5000

    for start in range(0, len(chunks), BATCH_SIZE):
        end = start + BATCH_SIZE

        collection.upsert(
            ids=ids[start:end],
            documents=documents[start:end],
            metadatas=metadatas[start:end],
            embeddings=embeddings[start:end].tolist()
        )

        print(f"Inserted {min(end, len(chunks))}/{len(chunks)} chunks")

    print("\nIngestion completed successfully!")
    print(f"Total vectors: {collection.count()}")
    print(f"ChromaDB saved at: {CHROMA_DIR}")


if __name__ == "__main__":
    main()
