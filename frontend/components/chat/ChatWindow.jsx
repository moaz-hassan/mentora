"use client";

import MessageList from "@/components/chat/MessageList";
import MessageInput from "@/components/chat/MessageInput";
import { useChatWindow } from "@/hooks/chat/useChatModules";

export default function ChatWindow({ roomId, currentUser, token }) {
  const {
    messages,
    loading,
    error,
    hasMore,
    loadingMore,
    fromCache,
    isConnected,
    messagesEndRef,
    loadMessages,
    loadMoreMessages,
    handleSendMessage,
  } = useChatWindow({ roomId, currentUser, token });

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg border border-gray-200">
        <div className="flex-1 flex items-center justify-center">
           <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg border border-gray-200 p-8 items-center justify-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button 
          onClick={() => loadMessages(null)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {}
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center bg-white z-10">
        <div>
          <h3 className="font-semibold text-gray-900">Community Chat</h3>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-xs text-gray-500">
              {isConnected ? "Live" : "Connecting..."}
            </span>
            {fromCache && <span className="text-xs text-blue-500 bg-blue-50 px-2 py-0.5 rounded">Cached Load</span>}
          </div>
        </div>
      </div>

      {}
      <MessageList 
        messages={messages}
        loadMoreMessages={loadMoreMessages}
        hasMore={hasMore}
        loadingMore={loadingMore}
        currentUserId={currentUser.id}
        messagesEndRef={messagesEndRef}
      />

      {}
      <MessageInput 
        onSendMessage={handleSendMessage} 
        disabled={!isConnected}
      />
    </div>
  );
}
