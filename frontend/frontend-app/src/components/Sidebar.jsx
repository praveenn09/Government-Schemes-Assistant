import React from 'react'
import {
  ChevronRight,
  MessageSquare,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { SCHEMES } from '../data/schemes'

function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(isoString)) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function SidebarBody({
  onSelectPrompt,
  disabled,
  sessions,
  activeSessionId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onCloseMobile,
}) {
  const isDraftActive =
    sessions.length > 0 && !sessions.some((s) => s.id === activeSessionId);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          onNewChat();
          onCloseMobile?.();
        }}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-55"
      >
        <Plus size={15} />
        New Chat
      </button>

      {/* Saved chats list */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Your Chats
          </h2>
          {sessions.length > 0 && (
            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              {sessions.length}
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {isDraftActive && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs font-semibold text-indigo-950">
              <MessageSquare size={14} className="shrink-0 text-indigo-600" />
              <span className="truncate">New conversation</span>
            </div>
          )}

          {sessions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-3 text-xs leading-relaxed text-slate-500">
              Your previous chats will appear here so you can revisit them anytime.
            </p>
          ) : (
            sessions.map((session) => {
              const active = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  onClick={() => {
                    if (disabled) return;
                    onSelectChat(session.id);
                    onCloseMobile?.();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !disabled) {
                      e.preventDefault();
                      onSelectChat(session.id);
                      onCloseMobile?.();
                    }
                  }}
                  className={`group flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                    active
                      ? "border-indigo-200 bg-indigo-50/90 shadow-xs"
                      : "border-transparent bg-white/70 hover:border-slate-200 hover:bg-white"
                  } ${disabled ? "pointer-events-none opacity-60" : ""}`}
                >
                  <MessageSquare
                    size={14}
                    className={`mt-0.5 shrink-0 ${
                      active ? "text-indigo-700" : "text-slate-400"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-medium ${
                        active ? "font-semibold text-indigo-950" : "text-slate-800"
                      }`}
                    >
                      {session.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                      {session.scheme && (
                        <span className="truncate rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                          {session.scheme}
                        </span>
                      )}
                      <span>{formatRelativeTime(session.updated_at)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Delete chat ${session.title}`}
                    title="Delete chat"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(session.id);
                    }}
                    className="shrink-0 rounded-md p-1 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quick scheme shortcuts */}
      <div className="space-y-2 border-t border-slate-200/80 pt-3">
        <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Explore Schemes
        </h2>

        <div className="space-y-1.5">
          {SCHEMES.map(({ id, name, subtitle, icon: Icon, iconColor, accent, prompt }) => (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => {
                onSelectPrompt(prompt);
                onCloseMobile?.();
              }}
              className="group relative flex w-full items-center gap-2.5 overflow-hidden rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left shadow-xs transition hover:border-indigo-200 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className={`absolute bottom-0 left-0 top-0 w-1 ${accent}`} />
              <Icon size={16} className={`shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-800">{name}</p>
                <p className="truncate text-[10px] text-slate-500">{subtitle}</p>
              </div>
              <ChevronRight
                size={13}
                className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
              />
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-2.5 text-[11px] leading-relaxed text-slate-600">
          <div className="mb-0.5 flex items-center gap-1.5 font-semibold text-slate-800">
            <ShieldAlert size={13} className="text-amber-600" />
            Official Portal Check
          </div>
          Always verify final deadlines and forms on the official government portal.
        </div>
      </div>
    </>
  );
}

const Sidebar = ({
  onSelect,
  disabled,
  sessions = [],
  activeSessionId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  mobileOpen = false,
  onCloseMobile,
}) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 md:flex">
        <SidebarBody
          onSelectPrompt={onSelect}
          disabled={disabled}
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectChat={onSelectChat}
          onNewChat={onNewChat}
          onDeleteChat={onDeleteChat}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-76 max-w-[85vw] flex-col gap-3 bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-sm font-bold text-slate-900">Chats &amp; Schemes</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarBody
              onSelectPrompt={onSelect}
              disabled={disabled}
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectChat={onSelectChat}
              onNewChat={onNewChat}
              onDeleteChat={onDeleteChat}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
