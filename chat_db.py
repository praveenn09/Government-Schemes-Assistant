"""SQLite persistence for per-user chat sessions and messages."""

import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

AUTH_DB_PATH = Path(os.getenv("AUTH_DB_PATH", "auth.db"))


def _get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(AUTH_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_chat_db() -> None:
    """Create chat_sessions and chat_messages tables if they do not exist."""
    AUTH_DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS chat_sessions (
                id TEXT NOT NULL,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                scheme TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (user_id, id)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                sources_json TEXT NOT NULL DEFAULT '[]',
                scheme TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_chat_messages_lookup
            ON chat_messages (user_id, session_id, id)
            """
        )
        conn.commit()


def build_chat_title(question: str, max_len: int = 52) -> str:
    """Generate a concise, readable chat title from the user's first question."""
    clean = " ".join(question.strip().split())
    if len(clean) <= max_len:
        return clean or "New Chat"
    cut = clean[:max_len].rsplit(" ", 1)[0].strip()
    return f"{cut or clean[:max_len]}..."


def list_user_sessions(user_id: int) -> list[dict]:
    """Return all chat sessions for a user, newest updated first."""
    with _get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                s.id,
                s.title,
                s.scheme,
                s.created_at,
                s.updated_at,
                COUNT(m.id) AS message_count
            FROM chat_sessions s
            LEFT JOIN chat_messages m
                ON m.user_id = s.user_id AND m.session_id = s.id
            WHERE s.user_id = ?
            GROUP BY s.user_id, s.id
            ORDER BY s.updated_at DESC
            """,
            (user_id,),
        ).fetchall()

    return [
        {
            "id": row["id"],
            "title": row["title"],
            "scheme": row["scheme"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
            "message_count": row["message_count"],
        }
        for row in rows
    ]


def get_session_messages(user_id: int, session_id: str) -> list[dict]:
    """Return saved messages for one user's chat session in chronological order."""
    with _get_connection() as conn:
        rows = conn.execute(
            """
            SELECT role, content, sources_json, scheme, created_at
            FROM chat_messages
            WHERE user_id = ? AND session_id = ?
            ORDER BY id ASC
            """,
            (user_id, session_id),
        ).fetchall()

    messages = []
    for row in rows:
        try:
            sources = json.loads(row["sources_json"] or "[]")
        except json.JSONDecodeError:
            sources = []
        messages.append(
            {
                "role": row["role"],
                "text": row["content"],
                "sources": sources,
                "scheme": row["scheme"],
                "created_at": row["created_at"],
            }
        )
    return messages


def save_chat_turn(
    user_id: int,
    session_id: str,
    question: str,
    answer_text: str,
    sources: list[dict],
    scheme: str | None,
) -> dict:
    """Persist a user + bot exchange and ensure the session record exists."""
    now = datetime.now(timezone.utc).isoformat()
    sources_json = json.dumps(sources or [])

    with _get_connection() as conn:
        existing = conn.execute(
            """
            SELECT id, title, scheme, created_at
            FROM chat_sessions
            WHERE user_id = ? AND id = ?
            """,
            (user_id, session_id),
        ).fetchone()

        if existing is None:
            title = build_chat_title(question)
            created_at = now
            conn.execute(
                """
                INSERT INTO chat_sessions (id, user_id, title, scheme, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (session_id, user_id, title, scheme, created_at, now),
            )
        else:
            title = existing["title"]
            created_at = existing["created_at"]
            effective_scheme = scheme or existing["scheme"]
            conn.execute(
                """
                UPDATE chat_sessions
                SET scheme = ?, updated_at = ?
                WHERE user_id = ? AND id = ?
                """,
                (effective_scheme, now, user_id, session_id),
            )
            scheme = effective_scheme

        conn.execute(
            """
            INSERT INTO chat_messages (user_id, session_id, role, content, sources_json, scheme, created_at)
            VALUES (?, ?, 'user', ?, '[]', NULL, ?)
            """,
            (user_id, session_id, question, now),
        )
        conn.execute(
            """
            INSERT INTO chat_messages (user_id, session_id, role, content, sources_json, scheme, created_at)
            VALUES (?, ?, 'bot', ?, ?, ?, ?)
            """,
            (user_id, session_id, answer_text, sources_json, scheme, now),
        )

        count_row = conn.execute(
            """
            SELECT COUNT(*) AS cnt
            FROM chat_messages
            WHERE user_id = ? AND session_id = ?
            """,
            (user_id, session_id),
        ).fetchone()
        conn.commit()

    return {
        "id": session_id,
        "title": title,
        "scheme": scheme,
        "created_at": created_at,
        "updated_at": now,
        "message_count": count_row["cnt"] if count_row else 2,
    }


def delete_user_session(user_id: int, session_id: str) -> bool:
    """Delete a chat session and all of its messages for the owning user."""
    with _get_connection() as conn:
        conn.execute(
            "DELETE FROM chat_messages WHERE user_id = ? AND session_id = ?",
            (user_id, session_id),
        )
        cursor = conn.execute(
            "DELETE FROM chat_sessions WHERE user_id = ? AND id = ?",
            (user_id, session_id),
        )
        conn.commit()
        return cursor.rowcount > 0
