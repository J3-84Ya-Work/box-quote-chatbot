'use client';

import { format } from 'date-fns';
import { MessageSquare, Plus, Settings } from 'lucide-react';
import type { SessionDto } from '@/types';

interface ChatSidebarProps {
  sessions: SessionDto[];
  currentSessionGuid?: string;
  onSelectSession: (sessionGuid: string) => void;
  onNewChat: () => void;
  isLoading?: boolean;
}

export function ChatSidebar({
  sessions,
  currentSessionGuid,
  onSelectSession,
  onNewChat,
  isLoading = false,
}: ChatSidebarProps) {
  return (
    <div className="w-80 bg-[#111b21] text-white flex flex-col h-full border-r border-[#374045]">
      {/* Header */}
      <div className="p-4 border-b border-[#374045] bg-[#202c33]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold truncate">Corrugo Chat</h1>
            <p className="text-xs text-[#8696a0] truncate">Box Quotation Assistant</p>
          </div>
        </div>

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#06cf9c] text-white py-2.5 px-4 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">New Enquiry</span>
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-2 py-3">
          <h2 className="px-3 text-xs font-semibold text-[#8696a0] uppercase tracking-wider mb-2">
            Recent Chats
          </h2>

          {isLoading ? (
            <div className="px-3 py-4 text-center text-[#8696a0]">
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-[#202c33] rounded-lg" />
                ))}
              </div>
            </div>
          ) : sessions.length === 0 ? (
            <div className="px-3 py-8 text-center text-[#8696a0]">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs mt-1">Start a new enquiry above</p>
            </div>
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => (
                <SessionItem
                  key={session.sessionGuid}
                  session={session}
                  isActive={session.sessionGuid === currentSessionGuid}
                  onClick={() => onSelectSession(session.sessionGuid)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#374045]">
        <div className="flex items-center justify-between">
          <button className="flex items-center gap-2 text-[#8696a0] hover:text-white text-sm transition-colors">
            <Settings className="w-4 h-4 flex-shrink-0" />
            <span>Settings</span>
          </button>
          <span className="text-xs text-[#667781]">v1.0.0</span>
        </div>
      </div>
    </div>
  );
}

function SessionItem({
  session,
  isActive,
  onClick,
}: {
  session: SessionDto;
  isActive: boolean;
  onClick: () => void;
}) {
  const stateColors: Record<string, string> = {
    Greeting: 'bg-[#8696a0]',
    CollectingSpecs: 'bg-yellow-500',
    AskingMissingInfo: 'bg-orange-500',
    ConfirmingSpecs: 'bg-blue-500',
    GeneratingQuote: 'bg-purple-500',
    QuoteDelivered: 'bg-[#00a884]',
    Completed: 'bg-[#06cf9c]',
    Abandoned: 'bg-red-500',
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-3 rounded-lg transition-colors ${
        isActive ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#2a3942] flex items-center justify-center text-[#aebac1]">
          {session.companyName?.[0]?.toUpperCase() || session.customerName?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="font-medium text-sm truncate text-[#e9edef]">
              {session.companyName || session.customerName || 'New Chat'}
            </span>
            <span className="text-xs text-[#8696a0] flex-shrink-0">
              {session.lastMessageAt
                ? format(new Date(session.lastMessageAt), 'HH:mm')
                : format(new Date(session.createdAt), 'HH:mm')}
            </span>
          </div>
          <p className="text-xs text-[#8696a0] truncate">
            {session.lastMessagePreview || 'No messages yet'}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${stateColors[session.conversationState] || 'bg-[#8696a0]'}`}
            />
            <span className="text-xs text-[#667781] truncate">{session.conversationState}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
