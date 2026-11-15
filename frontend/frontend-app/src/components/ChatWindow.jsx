import React, { useEffect,useRef } from 'react'
import  MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

const ChatWindow = ({ messages, loading, onRetry }) => {
   const endRef = useRef(null);

    useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
   }, [messages, loading]);

  return (
     <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-1 py-2">
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} onRetry={onRetry} />
      ))}
      {loading && <TypingIndicator />}
      <div ref={endRef} />
    </div>
  )
}

export default ChatWindow
