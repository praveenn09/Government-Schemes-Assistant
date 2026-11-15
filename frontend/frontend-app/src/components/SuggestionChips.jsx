import React from 'react'
import {SUGGESTIONS} from '../data/schemes'

const SuggestionChips = ({ onSelect, disabled }) => {
  return (
    <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
      {SUGGESTIONS.map((text) => (
        <button
          key={text}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(text)}
          className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white/90 px-4 py-1.5 text-sm text-slate-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default SuggestionChips
