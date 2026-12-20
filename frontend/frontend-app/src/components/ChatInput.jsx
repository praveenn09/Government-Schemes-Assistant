import React, { useState } from 'react'
import { ArrowRight } from "lucide-react";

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
      className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white py-2 pl-4 pr-2 shadow-sm transition focus-within:border-indigo-500 focus-within:ring-3 focus-within:ring-indigo-100"
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={500}
        placeholder="Ask about eligibility, documents, benefits, or how to apply..."
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
      />

      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="flex items-center gap-2 rounded-xl bg-indigo-950 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Send
        <ArrowRight size={15} />
      </button>
    </form>
  )
}

export default ChatInput
