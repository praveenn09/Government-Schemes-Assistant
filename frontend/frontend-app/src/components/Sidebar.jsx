import React from 'react'
import {SCHEMES} from '../data/schemes'

const Sidebar = ({onSelect,disabled}) => {
  return (
   <aside className="hidden w-64 shrink-0 flex-col gap-3 rounded-2xl bg-white/50 p-4 md:flex">
       <h2 className="mb-1 text-base font-semibold text-slate-800">Explore Schemes</h2>

       {SCHEMES.map(({id,name,icon:Icon,iconColor,accent,prompt})=>(
           <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(prompt)}
            className="relative flex items-center gap-3 overflow-hidden rounded-xl bg-white/90 px-3 py-3 text-left text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
           >
             <span className={`absolute right-3 top-0 h-1 w-10 rounded-b ${accent}`} />
              <Icon size={22} className={`shrink-0 ${iconColor}`} />
              {name}
           </button>
       ))}

       {/* TODO: link this to a page that lists every scheme you support */}
      <button
        type="button"
        className="mt-1 rounded-xl border border-slate-200 bg-white/80 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-white"
      >
        View All Schemes
      </button>
    </aside>
  )
}

export default Sidebar
