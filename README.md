# Government Schemes Assistant

A full-stack multilingual (**English & Hindi**) Retrieval-Augmented Generation (RAG) web application that explains Indian government schemes — **PM-Kisan**, **Ayushman Bharat (PM-JAY)**, and **National Scholarship Portal (NSPG & Ishan Uday)** — grounded in official scheme PDFs with page-level source citations, user authentication, and multi-chat conversation history.

---

## Features

- **Document-Grounded RAG:** Uses `intfloat/multilingual-e5-small` embeddings, ChromaDB (`index/chroma_db`), and Groq LLM (`openai` client) with a cosine distance threshold (`MAX_DISTANCE`) so out-of-scope questions are refused instead of hallucinated.
- **Page-Level Citations:** Every answer returns collapsible source references showing the PDF filename, page number, and matched snippet.
- **User Authentication:** Sign up and log in with `bcrypt` password hashing and `itsdangerous` signed bearer tokens backed by SQLite (`auth.db`).
- **Multi-Chat History & Follow-Up Memory:** Uses LangChain Core's `InMemoryChatMessageHistory` and `RunnableWithMessageHistory` paired with SQLite persistence (`chat_db.py`) so users can create, switch between, revisit, and delete separate conversations, with automatic scheme context carry-over on follow-up questions.
- **Responsive React UI:** Full-viewport split-screen login/signup showcase, sidebar & mobile chat drawer, and a zero-dependency Markdown renderer (`markdownParser.js` + `MarkdownContent.jsx`) supporting tables, lists, and section badges without `dangerouslySetInnerHTML`.

---

## Tech Stack

- **Backend:** FastAPI, Uvicorn, ChromaDB, Sentence-Transformers (`intfloat/multilingual-e5-small`), LangChain Core, Groq (OpenAI-compatible API), PyMuPDF, SQLite, `bcrypt`, `itsdangerous`
- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons

---

## Project Structure

```text
├── main.py                  # FastAPI app, RAG pipeline, LangChain chat history, API routes
├── auth.py                  # User signup/login, bcrypt hashing, signed token verification
├── chat_db.py               # SQLite persistence for per-user chat sessions and messages
├── ingest.py                # PDF extraction, chunking, and ChromaDB indexing script
├── search_test.py           # Interactive CLI semantic search test
├── eval.py                  # Automated accuracy evaluation script
├── questions.json           # Sample evaluation questions
├── requirements.txt         # Python dependencies
├── Dockerfile               # Docker image config (port 7860, CPU PyTorch)
├── .dockerignore
├── data/                    # Scheme PDFs organized by scheme folder (gitignored)
├── index/chroma_db/         # Pre-built ChromaDB vector index
└── frontend/frontend-app/   # React + Vite frontend
```

---

## Getting Started (Local Development)

### 1. Backend Setup

Install Python dependencies from the project root:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
MAX_DISTANCE=0.35
ALLOWED_ORIGINS=*
AUTH_SECRET=replace_with_a_long_random_secret
```

*(Optional)* If you add or replace PDFs under `data/<scheme_name>/`, rebuild the ChromaDB index:

```bash
python ingest.py
```

Start the FastAPI backend (`http://localhost:8000`):

```bash
python -m uvicorn main:app --reload
```

### 2. Frontend Setup

In a second terminal, install dependencies and start the Vite dev server:

```bash
cd frontend/frontend-app
npm install
npm run dev
```

*(Optional)* To point the frontend at a non-default backend URL, create `frontend/frontend-app/.env`:

```env
VITE_API_URL=http://localhost:8000
```

---

## Environment Variables

### Backend (`.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Yes | — | API key for Groq (`https://api.groq.com/openai/v1`) |
| `GROQ_MODEL` | No | `openai/gpt-oss-20b` | Model name passed to Groq |
| `MAX_DISTANCE` | No | `0.35` | Maximum cosine distance allowed before returning `NOT_FOUND` |
| `ALLOWED_ORIGINS` | No | `*` | Comma-separated CORS origins |
| `AUTH_SECRET` | No | Auto-generated `.auth_secret` | Secret key for signing auth tokens |
| `AUTH_DB_PATH` | No | `auth.db` | Path to the SQLite database for users and chats |
| `AUTH_TOKEN_TTL_SECONDS` | No | `604800` | Auth token lifetime in seconds (7 days) |

### Frontend (`frontend/frontend-app/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:8000` | Base URL of the FastAPI backend (no trailing `/`) |

---

## API Endpoints

- `GET /` — Basic server status check
- `GET /health` — Database, chunk count, and active LLM status
- `POST /auth/signup` — Create a user account (`name`, `email`, `password`)
- `POST /auth/login` — Authenticate and receive a bearer token (`email`, `password`)
- `GET /auth/me` — Get the currently authenticated user
- `POST /ask` — Ask a scheme question (`question`, optional `scheme`, optional `session_id`; requires auth)
- `GET /chat/sessions` — List the authenticated user's chat sessions
- `DELETE /chat/sessions/{session_id}` — Delete a specific chat session
- `GET /chat/history` — Fetch messages for a `session_id`
- `DELETE /chat/history` — Clear messages for a `session_id`

---

## Testing & Evaluation

- **CLI Semantic Search:**
  ```bash
  python search_test.py
  ```
- **Automated RAG Evaluation:**
  ```bash
  python eval.py
  ```
- **Frontend Lint & Production Build:**
  ```bash
  cd frontend/frontend-app
  npm run lint
  npm run build
  ```
