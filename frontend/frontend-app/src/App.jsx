import React, { useState } from 'react'
import Header from './components/Header'
import { useBackendStatus } from './hooks/useBackendStatus'
import { useAuth } from './hooks/useAuth'
import { useChat } from "./hooks/useChat"
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import SuggestionChips from './components/SuggestionChips'
import ChatInput from './components/ChatInput'
import AuthForm from './components/AuthForm'

const App = () => {
  const status = useBackendStatus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, token, authLoading, authError, login, signup, logout } = useAuth();
  const {
    messages,
    sessions,
    activeSessionId,
    loading,
    historyLoading,
    send,
    retry,
    startNewChat,
    selectChat,
    deleteChat,
  } = useChat({
    token,
    userId: user?.id,
    onUnauthorized: logout,
  });

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_top_left,#fef3c7_0%,transparent_38%),radial-gradient(circle_at_bottom_right,#d1fae5_0%,transparent_38%),linear-gradient(135deg,#f8fafc_0%,#eef2ff_100%)]">
      <div className="flex h-full w-full flex-col overflow-hidden bg-slate-50/75 backdrop-blur">
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-amber-500 via-indigo-900 to-emerald-600" />
        <Header
          status={status}
          user={user}
          onLogout={logout}
          onNewChat={startNewChat}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          chatCount={sessions.length}
          chatBusy={loading}
        />

        {authLoading ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-600 shadow-sm">
              Restoring your session...
            </div>
          </div>
        ) : !user ? (
          <AuthForm
            onLogin={login}
            onSignup={signup}
            initialError={authError}
          />
        ) : (
          <div className="flex min-h-0 flex-1 gap-3 p-3">
            <Sidebar
              onSelect={send}
              disabled={loading}
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectChat={selectChat}
              onNewChat={startNewChat}
              onDeleteChat={deleteChat}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
            <main className="flex min-w-0 flex-1 flex-col rounded-2xl border border-slate-200/70 bg-white/70 p-4">
              {historyLoading ? (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                  Loading chat history...
                </div>
              ) : (
                <ChatWindow messages={messages} loading={loading} onRetry={retry} />
              )}
              <SuggestionChips onSelect={send} disabled={loading} />
              <ChatInput onSend={send} disabled={loading} />
            </main>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
