import React,{useState} from 'react'
import { Paperclip, Mic, ArrowRight } from "lucide-react";

const ChatInput = ({ onSend, disabled }) => {

    const [value, setValue] = useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (!value.trim() || disabled) return;
        onSend(value);
        setValue("");
    }
  return (
     <form
      onSubmit={handleSubmit}
      className="mt-3 flex items-center gap-2 rounded-full border border-white bg-white/90 py-2 pl-5 pr-2 shadow-md"
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={500}
        placeholder="e.g., Am I eligible for PM-Kisan?"
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
      />

      {/* Not wired to the backend yet, so they are disabled */}
      <button
        type="button"
        disabled
        title="Coming soon"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400"
      >
        <Paperclip size={16} />
      </button>
      <button
        type="button"
        disabled
        title="Coming soon"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400"
      >
        <Mic size={16} />
      </button>

      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-800 to-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send
        <ArrowRight size={16} />
      </button>
    </form>
  )
}

export default ChatInput
