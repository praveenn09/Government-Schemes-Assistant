import React from 'react'
import { Landmark } from "lucide-react";

const STATUS = {
  online: {
    label: "Assistant Online",
    dot: "bg-green-500",
    pill: "border-green-200 bg-green-50 text-green-800",
  },
  connecting: {
    label: "Connecting...",
    dot: "bg-amber-500 animate-pulse",
    pill: "border-amber-200 bg-amber-50 text-amber-800",
  },
  offline: {
    label: "Assistant Offline",
    dot: "bg-red-500",
    pill: "border-red-200 bg-red-50 text-red-800",
  },
};

const Header = ({status}) => {

  const s = STATUS[status] ?? STATUS.connecting;

  return (
   <header className="flex items-center gap-4 border-b border-white/60 bg-white/70 px-4 py-3 sm:px-6">
      {/* Replace this icon with your own logo: <img src="/logo.png" className="h-10 w-10" /> */}
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-950 text-white">
        <Landmark size={22} />
      </div>

      <h1 className="text-lg font-semibold leading-tight text-slate-800 sm:text-xl">
        Government
        <br />
        Schemes Assistant
      </h1>

      <div className="hidden h-10 w-px bg-slate-300 md:block" />

      <p className="hidden max-w-md text-xs text-slate-500 md:block">
        For guidance only. Please verify details on the official portal before applying. Do not
        enter personal details such as Aadhaar numbers.
      </p>

      <div
        className={`ml-auto flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${s.pill}`}
      >
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
        {s.label}
      </div>
    </header>
  )
}

export default Header
