import React from 'react'
import Header from './components/Header'
import {useBackendStatus} from './hooks/useBackendStatus'
import {useChat} from "./hooks/useChat"
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import SuggestionChips from './components/SuggestionChips'
import ChatInput from './components/ChatInput'

const App = () => {
  const { messages, loading, send, retry } = useChat();
  const status = useBackendStatus();
  return (
    <div className="h-dvh bg-[linear-gradient(135deg,#fdf3e3_0%,#e6eefb_50%,#e3f4ea_100%)] p-3 sm:p-6">
       <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-3xl border-t-4 border-indigo-950 bg-white/60 shadow-2xl backdrop-blur">
          <Header status={status}/>

           <div className="flex min-h-0 flex-1 gap-4 p-3 sm:p-4">
              
              <Sidebar onSelect={send} disabled={loading} />
               <main className="flex min-w-0 flex-1 flex-col rounded-2xl bg-white/50 p-4">
                  <ChatWindow messages={messages} loading={loading} onRetry={retry} />
                  <SuggestionChips onSelect={send} disabled={loading} />
                  <ChatInput onSend={send} disabled={loading}/>
               </main>

          </div>

      </div>
     
    </div>
  )
}

export default App
