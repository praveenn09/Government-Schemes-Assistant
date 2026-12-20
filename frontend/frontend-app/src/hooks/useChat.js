import { useCallback, useEffect, useRef, useState } from "react";
import {
  askQuestion,
  deleteChatSession,
  fetchChatHistory,
  fetchChatSessions,
} from "../api/askApi";

// Unique id for every message and session.
const makeId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const makeSessionId = () => `chat-${makeId()}`;

const WELCOME = {
  id: "welcome",
  role: "bot",
  text: "Namaste! Ask me about PM-Kisan, Ayushman Bharat or the scholarship scheme.",
  sources: [],
};

const EMPTY_CHAT_STATE = {
  ownerId: null,
  sessions: [],
  activeSessionId: makeSessionId(),
  messagesBySession: {},
};

export function useChat({ token, userId, onUnauthorized } = {}) {
  const [chatState, setChatState] = useState(EMPTY_CHAT_STATE);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const busy = useRef(false);

  // Load the user's saved chat list and hydrate the most recent chat on login/reload.
  useEffect(() => {
    if (!token || !userId) {
      return;
    }

    let cancelled = false;
    fetchChatSessions({ token })
      .then(async (data) => {
        if (cancelled) return;
        const sessions = data.sessions || [];

        if (sessions.length === 0) {
          const freshId = makeSessionId();
          setChatState({
            ownerId: userId,
            sessions: [],
            activeSessionId: freshId,
            messagesBySession: { [freshId]: [WELCOME] },
          });
          return;
        }

        const latestId = sessions[0].id;
        const hist = await fetchChatHistory({ token, sessionId: latestId });
        if (cancelled) return;

        const restored = (hist.messages || []).map((msg) => ({
          id: makeId(),
          role: msg.role,
          text: msg.text,
          sources: msg.sources || [],
        }));

        setChatState({
          ownerId: userId,
          sessions,
          activeSessionId: latestId,
          messagesBySession: { [latestId]: [WELCOME, ...restored] },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          onUnauthorized?.();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, userId, onUnauthorized]);

  const isOwned = Boolean(token && userId && chatState.ownerId === userId);
  const sessions = isOwned ? chatState.sessions : [];
  const activeSessionId = isOwned ? chatState.activeSessionId : EMPTY_CHAT_STATE.activeSessionId;
  const messages = isOwned
    ? chatState.messagesBySession[activeSessionId] || [WELCOME]
    : [WELCOME];

  const appendToSession = useCallback(
    (sessionId, updater, updatedSessionMeta = null) => {
      setChatState((prev) => {
        const isSameUser = prev.ownerId === userId;
        const prevMap = isSameUser ? prev.messagesBySession : {};
        const prevSessions = isSameUser ? prev.sessions : [];
        const currentList = prevMap[sessionId] || [WELCOME];

        let nextSessions = prevSessions;
        if (updatedSessionMeta) {
          const filtered = prevSessions.filter(
            (s) => s.id !== updatedSessionMeta.id
          );
          nextSessions = [updatedSessionMeta, ...filtered];
        }

        return {
          ownerId: userId,
          activeSessionId:
            isSameUser ? prev.activeSessionId : sessionId,
          sessions: nextSessions,
          messagesBySession: {
            ...prevMap,
            [sessionId]: updater(currentList),
          },
        };
      });
    },
    [userId]
  );

  const ask = useCallback(
    async (question, targetSessionId) => {
      if (!token) return;
      busy.current = true;
      setLoading(true);
      try {
        const data = await askQuestion(question, {
          token,
          sessionId: targetSessionId,
        });
        const id = makeId();
        appendToSession(
          targetSessionId,
          (m) => [
            ...m,
            { id, role: "bot", text: data.answer, sources: data.sources || [] },
          ],
          data.session || null
        );
      } catch (err) {
        if (err.status === 401) {
          onUnauthorized?.();
          return;
        }
        const id = makeId();
        appendToSession(targetSessionId, (m) => [
          ...m,
          {
            id,
            role: "bot",
            text: err.message || "Something went wrong. Please try again.",
            error: true,
            question,
            sources: [],
          },
        ]);
      } finally {
        busy.current = false;
        setLoading(false);
      }
    },
    [token, onUnauthorized, appendToSession]
  );

  const send = useCallback(
    (text) => {
      const question = text.trim();
      if (!question || busy.current || !token) return;
      const targetSessionId = activeSessionId;
      const id = makeId();
      appendToSession(targetSessionId, (m) => [
        ...m,
        { id, role: "user", text: question },
      ]);
      ask(question, targetSessionId);
    },
    [ask, token, activeSessionId, appendToSession]
  );

  const retry = useCallback(
    (errorId, question) => {
      if (busy.current || !token) return;
      const targetSessionId = activeSessionId;
      appendToSession(targetSessionId, (m) =>
        m.filter((msg) => msg.id !== errorId)
      );
      ask(question, targetSessionId);
    },
    [ask, token, activeSessionId, appendToSession]
  );

  const startNewChat = useCallback(() => {
    if (!token || busy.current) return;

    setChatState((prev) => {
      const isSameUser = prev.ownerId === userId;
      const prevSessions = isSameUser ? prev.sessions : [];
      const prevMap = isSameUser ? prev.messagesBySession : {};
      const currentIsEmptyDraft =
        isSameUser &&
        !prevSessions.some((s) => s.id === prev.activeSessionId) &&
        (prevMap[prev.activeSessionId]?.length ?? 1) <= 1;

      if (currentIsEmptyDraft) {
        return prev;
      }

      const freshId = makeSessionId();
      return {
        ownerId: userId,
        sessions: prevSessions,
        activeSessionId: freshId,
        messagesBySession: {
          ...prevMap,
          [freshId]: [WELCOME],
        },
      };
    });
  }, [token, userId]);

  const selectChat = useCallback(
    async (sessionId) => {
      if (!token || !userId || busy.current || sessionId === activeSessionId) {
        return;
      }

      const alreadyLoaded = Boolean(
        chatState.ownerId === userId && chatState.messagesBySession[sessionId]
      );

      setChatState((prev) => ({
        ...prev,
        ownerId: userId,
        activeSessionId: sessionId,
      }));

      if (alreadyLoaded) return;

      setHistoryLoading(true);
      try {
        const hist = await fetchChatHistory({ token, sessionId });
        const restored = (hist.messages || []).map((msg) => ({
          id: makeId(),
          role: msg.role,
          text: msg.text,
          sources: msg.sources || [],
        }));
        setChatState((prev) => ({
          ...prev,
          ownerId: userId,
          messagesBySession: {
            ...(prev.ownerId === userId ? prev.messagesBySession : {}),
            [sessionId]: [WELCOME, ...restored],
          },
        }));
      } catch (err) {
        if (err.status === 401) {
          onUnauthorized?.();
        }
      } finally {
        setHistoryLoading(false);
      }
    },
    [token, userId, activeSessionId, chatState, onUnauthorized]
  );

  const deleteChat = useCallback(
    async (sessionId) => {
      if (!token || !userId || busy.current) return;
      try {
        await deleteChatSession({ token, sessionId });
        let nextToLoad = null;

        setChatState((prev) => {
          const isSameUser = prev.ownerId === userId;
          const nextSessions = (isSameUser ? prev.sessions : []).filter(
            (s) => s.id !== sessionId
          );
          const nextMap = { ...(isSameUser ? prev.messagesBySession : {}) };
          delete nextMap[sessionId];

          let nextActive = prev.activeSessionId;
          if (prev.activeSessionId === sessionId) {
            if (nextSessions.length > 0) {
              nextActive = nextSessions[0].id;
              if (!nextMap[nextActive]) {
                nextToLoad = nextActive;
              }
            } else {
              nextActive = makeSessionId();
              nextMap[nextActive] = [WELCOME];
            }
          }

          return {
            ownerId: userId,
            sessions: nextSessions,
            activeSessionId: nextActive,
            messagesBySession: nextMap,
          };
        });

        if (nextToLoad) {
          const hist = await fetchChatHistory({ token, sessionId: nextToLoad });
          const restored = (hist.messages || []).map((msg) => ({
            id: makeId(),
            role: msg.role,
            text: msg.text,
            sources: msg.sources || [],
          }));
          setChatState((prev) => ({
            ...prev,
            messagesBySession: {
              ...prev.messagesBySession,
              [nextToLoad]: [WELCOME, ...restored],
            },
          }));
        }
      } catch (err) {
        if (err.status === 401) {
          onUnauthorized?.();
        }
      }
    },
    [token, userId, onUnauthorized]
  );

  return {
    messages,
    sessions,
    activeSessionId,
    loading,
    historyLoading,
    send,
    retry,
    startNewChat,
    selectChat,
    deleteChat,
  };
}
