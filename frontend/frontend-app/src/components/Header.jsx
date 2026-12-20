import React from 'react'
import { Landmark, LogOut, MessageSquare, Plus } from "lucide-react";

const STATUS = {
  online: {
    label: "Assistant Online",
    dot: "bg-emerald-500",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  connecting: {
    label: "Connecting...",
    dot: "bg-amber-500 animate-pulse",
    pill: "border-amber-200 bg-amber-50 text-amber-800",
  },
  offline: {
    label: "Assistant Offline",
    dot: "bg-rose-500",
    pill: "border-rose-200 bg-rose-50 text-rose-800",
  },
};

const Header = ({
  status,
  user,
  onLogout,
  onNewChat,
  onOpenMobileMenu,
  chatCount = 0,
  chatBusy,
}) => {
  const s = STATUS[status] ?? STATUS.connecting;
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 py-3 sm:gap-4 sm:px-6">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-950 text-white shadow-xs">
        <Landmark size={20} />
      </div>

      <div className="min-w-0">
        <h1 className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
          Government Schemes Assistant
        </h1>
        <p className="hidden text-xs text-slate-500 sm:block">
          Guidance from official scheme documents · Never share Aadhaar or bank details
        </p>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <div
          className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${s.pill}`}
        >
          <span className={`h-2 w-2 rounded-full ${s.dot}`} />
          <span className="hidden sm:inline">{s.label}</span>
          <span className="sm:hidden">{status === "online" ? "Online" : s.label}</span>
        </div>

        {user && (
          <>
            <button
              type="button"
              onClick={onOpenMobileMenu}
              title="View your chats"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:hidden"
            >
              <MessageSquare size={13} />
              <span>Chats</span>
              {chatCount > 0 && (
                <span className="rounded-full bg-indigo-100 px-1.5 text-[10px] font-semibold text-indigo-800">
                  {chatCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-xs font-medium text-slate-800 sm:flex">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-950 text-[11px] font-semibold text-white">
                {initial}
              </span>
              <span className="max-w-[120px] truncate">{user.name}</span>
            </div>

            <button
              type="button"
              onClick={onNewChat}
              disabled={chatBusy}
              title="Start a new chat"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={13} />
              <span className="hidden sm:inline">New Chat</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Log out"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}

export default Header
