
import chromadb
import numpy as np
from pathlib import Path
from sentence_transformers import SentenceTransformer

INDEX_DIR = Path("index/chroma_db")
MODEL_NAME = "intfloat/multilingual-e5-small"

TOP_K = 5

# Connect to existing ChromaDB
client = chromadb.PersistentClient(
    path=str(INDEX_DIR)
)

# Get the same collection created in Step 1
collection = client.get_collection(
    name="government_schemes"
)

# Load the same embedding model
model = SentenceTransformer(MODEL_NAME)


def retrieve(question: str, scheme: str | None = None, k: int = TOP_K):

    # Convert question into an embedding
    query_embedding = model.encode(
        ["query: " + question],
        normalize_embeddings=True
    )

    # Prepare optional metadata filter
    where = None

    if scheme:
        scheme_name = scheme.replace("_", " ").title()
        where = {"scheme": {"$eq": scheme_name}}

    # Search ChromaDB
    results = collection.query(
        query_embeddings=query_embedding.tolist(),
        n_results=k,
        where=where,
        include=[
            "documents",
            "metadatas",
            "distances"
        ]
    )

    retrieved = []

    for document, metadata, distance in zip(
        results["documents"][0],
        results["metadatas"][0],
        results["distances"][0]
    ):

        similarity = 1 - float(distance)

        retrieved.append({
            "similarity": similarity,
            "text": document,
            "metadata": metadata
        })

    return retrieved


if __name__ == "__main__":

    print("Government Schemes - Semantic Search")
    print("Format: question OR scheme | question")
    print("Example: pm kisan | who is eligible?")
    print("Type 'quit' to exit.")

    while True:

        raw = input("\nQuestion: ").strip()

        if raw.lower() in {"quit", "exit", ""}:
            break

        scheme, question = None, raw

        if "|" in raw:
            scheme, question = [
                s.strip() for s in raw.split("|", 1)
            ]

        results = retrieve(question, scheme)

        if not results:
            print("\nNo matching chunks found.")
            continue

        for result in results:

            metadata = result["metadata"]

            print(
                f"\n[Similarity: {result['similarity']:.4f}] "
                f"{metadata['scheme']} - "
                f"{metadata['source']} "
                f"(Page {metadata['page']})"
            )

            text = result["text"]

            print(text[:400] + ("..." if len(text) > 400 else ""))
