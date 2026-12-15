'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare } from 'lucide-react';
import type { MessageDto, BotResponse } from '@/types';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { SessionTokenSummary } from '../ui/SessionTokenSummary';

interface ChatWindowProps {
  messages: MessageDto[];
  onSend: (message: string) => void;
  onTyping?: (isTyping: boolean) => void;
  onFileUpload?: (file: File) => Promise<void>;
  isLoading?: boolean;
  isSending?: boolean;
  isBotProcessing?: boolean;
  isUploading?: boolean;
  lastBotResponse?: BotResponse | null;
}

export function ChatWindow({
  messages,
  onSend,
  onTyping,
  onFileUpload,
  isLoading = false,
  isSending = false,
  isBotProcessing = false,
  isUploading = false,
  lastBotResponse,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pendingInputText, setPendingInputText] = useState<string | undefined>();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isBotProcessing]);

  // Handle option selection — sends message directly
  const handleSelectOption = (option: string) => {
    onSend(option);
  };

  // Handle setting text in input box — doesn't send, lets user edit/add more
  const handleSetInputText = (text: string) => {
    setPendingInputText(text);
  };

  // Handle PDF download
  const handleDownloadPdf = async (bookingId: string | number) => {
    setIsDownloadingPdf(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/quotation/${bookingId}/pdf`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Quotation-${bookingId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        console.error('Failed to download PDF');
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0b141a]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00a884] mx-auto mb-2" />
          <p className="text-[#8696a0]">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0b141a] overflow-hidden">
      {/* Session Token Summary - shows total usage for this chat */}
      <SessionTokenSummary messages={messages} />

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23111b21' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="text-center text-[#8696a0]">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Start a conversation</p>
              <p className="text-sm mt-2">Say &quot;Get a quotation&quot; to begin</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble
                key={message.messageId}
                message={message}
                onSelectOption={handleSelectOption}
                onSetInputText={handleSetInputText}
                onDownloadPdf={handleDownloadPdf}
                isDownloadingPdf={isDownloadingPdf}
                isBotProcessing={isBotProcessing}
              />
            ))}

            {/* Bot Processing Indicator */}
            {isBotProcessing && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
                <div className="bg-[#202c33] rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <MessageInput
        onSend={onSend}
        onTyping={onTyping}
        onFileUpload={onFileUpload}
        isSending={isSending}
        isUploading={isUploading}
        disabled={isBotProcessing}
        suggestedActions={lastBotResponse?.suggestedActions}
        externalText={pendingInputText}
        onExternalTextConsumed={() => setPendingInputText(undefined)}
      />
    </div>
  );
}
