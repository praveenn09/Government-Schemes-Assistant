import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-800 ring-1 ring-indigo-100">
        <Bot size={19} />
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
        <div className="flex gap-1">
          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:150ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:300ms]" />
        </div>
        <p className="mt-2 text-xs text-slate-500">Searching official scheme documents...</p>
      </div>
    </div>
  );
}
