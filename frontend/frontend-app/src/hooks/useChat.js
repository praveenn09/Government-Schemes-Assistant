import { useCallback, useRef, useState } from "react";
import { askQuestion } from "../api/askApi";

// Unique id for every message. No shared counter, so hot reload can't reuse ids.
const makeId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const WELCOME = {
  id: "welcome",
  role: "bot",
  text: "Namaste! Ask me about PM-Kisan, Ayushman Bharat or the scholarship scheme.",
  sources: [],
};

function cleanResponse(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/--+/g, "-");
}

export function useChat() {
  const [messages, setMessages] = useState([WELCOME]);
  const [loading, setLoading] = useState(false);
  const busy = useRef(false); // blocks double sends

  const ask = useCallback(async (question) => {
    busy.current = true;
    setLoading(true);
    try {
      const data = await askQuestion(question);
      // console.log(data.answer)
      const new_data=cleanResponse(data.answer)
      // console.log(new_data)
      const id = makeId();
      setMessages((m) => [
        ...m,
        { id, role: "bot", text: new_data, sources: data.sources || [] },
      ]);
    } catch {
      const id = makeId();
      setMessages((m) => [
        ...m,
        {
          id,
          role: "bot",
          text: "Something went wrong. Please try again.",
          error: true,
          question,
          sources: [],
        },
      ]);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  const send = useCallback(
    (text) => {
      const question = text.trim();
      if (!question || busy.current) return;
      const id = makeId();
      setMessages((m) => [...m, { id, role: "user", text: question }]);
      ask(question);
    },
    [ask]
  );

  const retry = useCallback(
    (errorId, question) => {
      if (busy.current) return;
      setMessages((m) => m.filter((msg) => msg.id !== errorId));
      ask(question);
    },
    [ask]
  );

  return { messages, loading, send, retry };
}