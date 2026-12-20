import { Bot, TriangleAlert, RotateCw } from "lucide-react";
import MarkdownContent from "./MarkdownContent";
import Sources from "./Sources";

function Avatar({ error }) {
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
        error ? "bg-amber-100 text-amber-600" : "bg-sky-100 text-indigo-700"
      }`}
    >
      {error ? <TriangleAlert size={20} /> : <Bot size={22} />}
    </div>
  );
}

export default function MessageBubble({ message, onRetry }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl bg-indigo-800 px-4 py-2.5 text-sm text-white shadow-sm">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <Avatar error={message.error} />
      <div className="min-w-0 max-w-[85%]">
        <div
          className={`flex gap-3 rounded-2xl bg-white/95 px-5 py-4 text-sm text-slate-700 shadow-sm ${
            message.error ? "items-center" : "items-start"
          }`}
        >
          <div className="min-w-0 flex-1">
            <MarkdownContent text={message.text} />
          </div>
          {message.error && (
            <button
              type="button"
              onClick={() => onRetry(message.id, message.question)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCw size={12} />
              Retry
            </button>
          )}
        </div>
        <Sources sources={message.sources} />
      </div>
    </div>
  );
}
