'use client';

import { useState, useEffect } from 'react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { useChat } from '@/hooks/useChat';
import { Menu, Package, WifiOff } from 'lucide-react';

export default function Home() {
  const {
    session,
    sessions,
    messages,
    isLoading,
    isSending,
    isBotProcessing,
    isUploading,
    isServerOnline,
    startNewSession,
    loadSession,
    loadSessions,
    send,
    upload,
    setTyping,
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Close sidebar when a session is selected on mobile
  useEffect(() => {
    if (session && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [session]);

  return (
    <div className="flex h-screen bg-[#111b21] overflow-hidden">
      {/* Server offline banner */}
      {!isServerOnline && (
        <div className="fixed top-0 inset-x-0 z-[60] bg-red-600/90 backdrop-blur-sm text-white text-sm text-center py-2 flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 flex-shrink-0" />
          <span>Server offline — reconnecting…</span>
        </div>
      )}

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed md:relative inset-y-0 left-0 z-50
          transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 transition-transform duration-200 ease-in-out
          w-80 flex-shrink-0
        `}
      >
        <ChatSidebar
          sessions={sessions}
          currentSessionGuid={session?.sessionGuid}
          onSelectSession={loadSession}
          onNewChat={() => startNewSession()}
          isLoading={isLoading}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 bg-[#202c33] border-b border-[#374045]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-[#aebac1] hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-medium">Corrugo Chat Bot</span>
          </div>
        </div>

        {/* Chat area */}
        {session ? (
          <ChatWindow
            messages={messages}
            onSend={send}
            onTyping={setTyping}
            onFileUpload={upload}
            isLoading={isLoading}
            isSending={isSending}
            isBotProcessing={isBotProcessing}
            isUploading={isUploading}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#222e35] text-center p-8">
            <div className="w-20 h-20 rounded-full bg-[#00a884]/20 flex items-center justify-center mb-6">
              <Package className="w-10 h-10 text-[#00a884]" />
            </div>
            <h1 className="text-2xl font-light text-[#e9edef] mb-2">
              Corrugo Packaging Chat Bot
            </h1>
            <p className="text-[#8696a0] max-w-md mb-8">
              Get instant quotations for corrugated box packaging.
              Start a new conversation or select an existing one from the sidebar.
            </p>
            <button
              onClick={() => startNewSession()}
              disabled={isLoading}
              className="px-6 py-3 bg-[#00a884] hover:bg-[#06cf9c] text-white rounded-full font-medium transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Start New Conversation'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
