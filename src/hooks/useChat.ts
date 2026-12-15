'use client';

import { useState, useCallback } from 'react';
import { createSession, sendMessage, getSession, getSessions, uploadFile } from '@/lib/api';
import { useSignalR } from './useSignalR';

// Monotonically decrementing counter for client-generated message IDs.
// Negative values guarantee no collision with positive DB-assigned IDs.
let _clientMsgId = -1;
const nextClientId = () => _clientMsgId--;
import type {
  SessionDto,
  MessageDto,
  SignalRMessage,
  CreateSessionRequest,
  BotProcessingIndicator,
} from '@/types';

interface UseChatReturn {
  // State
  session: SessionDto | null;
  sessions: SessionDto[];
  messages: MessageDto[];
  isLoading: boolean;
  isSending: boolean;
  isBotProcessing: boolean;
  isUploading: boolean;
  error: string | null;
  isConnected: boolean;
  isServerOnline: boolean;

  // Actions
  startNewSession: (request?: CreateSessionRequest) => Promise<void>;
  loadSession: (sessionGuid: string) => Promise<void>;
  loadSessions: () => Promise<void>;
  send: (message: string) => Promise<void>;
  upload: (file: File) => Promise<void>;
  setTyping: (isTyping: boolean) => void;
}

export function useChat(): UseChatReturn {
  const [session, setSession] = useState<SessionDto | null>(null);
  const [sessions, setSessions] = useState<SessionDto[]>([]);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isBotProcessing, setIsBotProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stable callback handlers for SignalR
  const handleSignalRMessage = useCallback((signalRMessage: SignalRMessage) => {
    // Add bot response to messages
    const botMessage: MessageDto = {
      messageId: nextClientId(),
      messageText: signalRMessage.botResponse.text,
      messageType: signalRMessage.botResponse.messageType,
      senderType: 'Bot',
      structuredData: signalRMessage.botResponse.structuredData,
      sentAt: new Date().toISOString(),
      tokenUsage: signalRMessage.botResponse.tokenUsage,
    };
    setMessages((prev) => [...prev, botMessage]);
    setIsBotProcessing(false);
  }, []);

  const handleBotProcessing = useCallback((indicator: BotProcessingIndicator) => {
    setIsBotProcessing(indicator.isProcessing);
  }, []);

  // SignalR connection
  const { sendTypingIndicator, isConnected, isServerOnline } = useSignalR({
    sessionGuid: session?.sessionGuid,
    onMessage: handleSignalRMessage,
    onBotProcessing: handleBotProcessing,
  });

  // Start a new chat session
  const startNewSession = useCallback(async (request: CreateSessionRequest = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const newSession = await createSession(request);
      if (newSession) {
        setSession(newSession);
        setMessages(newSession.messages || []);
        // Refresh sessions list
        const response = await getSessions();
        setSessions(response.sessions || []);
      } else {
        throw new Error('Failed to create session');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create session';
      setError(errorMessage);
      console.error('Error creating session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load an existing session
  const loadSession = useCallback(async (sessionGuid: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const loadedSession = await getSession(sessionGuid);
      if (loadedSession) {
        setSession(loadedSession);
        setMessages(loadedSession.messages || []);
      } else {
        throw new Error('Session not found');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load session';
      setError(errorMessage);
      console.error('Error loading session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load all sessions
  const loadSessions = useCallback(async () => {
    try {
      const response = await getSessions();
      setSessions(response.sessions || []);
    } catch (err: unknown) {
      console.error('Error loading sessions:', err);
    }
  }, []);

  // Send a message
  const send = useCallback(
    async (message: string) => {
      if (!session || !message.trim()) return;

      setIsSending(true);
      setIsBotProcessing(true);
      setError(null);

      // Optimistically add user message
      const userMessage: MessageDto = {
        messageId: nextClientId(),
        messageText: message,
        messageType: 'Text',
        senderType: 'User',
        sentAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const response = await sendMessage({
          sessionGuid: session.sessionGuid,
          message,
        });

        // Add bot response (in case SignalR doesn't deliver it)
        const botMessage: MessageDto = {
          messageId: nextClientId(),
          messageText: response.botResponse.text,
          messageType: response.botResponse.messageType,
          senderType: 'Bot',
          structuredData: response.botResponse.structuredData,
          sentAt: new Date().toISOString(),
          tokenUsage: response.botResponse.tokenUsage,
        };

        // Only add if not already added by SignalR
        setMessages((prev) => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg?.senderType === 'Bot' && lastMsg?.messageText === botMessage.messageText) {
            return prev;
          }
          return [...prev, botMessage];
        });

        // Update session state
        if (response.botResponse.newState) {
          setSession((prev) =>
            prev ? { ...prev, conversationState: response.botResponse.newState } : prev
          );
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
        setError(errorMessage);
        console.error('Error sending message:', err);
        // Remove optimistic message on error
        setMessages((prev) => prev.filter((m) => m.messageId !== userMessage.messageId));
      } finally {
        setIsSending(false);
        setIsBotProcessing(false);
      }
    },
    [session]
  );

  // Upload a file
  const upload = useCallback(
    async (file: File) => {
      if (!session) return;

      setIsUploading(true);
      setIsBotProcessing(true);
      setError(null);

      // Add user message showing file upload
      const userMessage: MessageDto = {
        messageId: nextClientId(),
        messageText: `Uploaded: ${file.name}`,
        messageType: 'Text',
        senderType: 'User',
        sentAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const response = await uploadFile(file, session.sessionGuid);

        // Add bot response
        const botMessage: MessageDto = {
          messageId: nextClientId(),
          messageText: response.botResponse.text,
          messageType: response.botResponse.messageType,
          senderType: 'Bot',
          structuredData: response.botResponse.structuredData,
          sentAt: new Date().toISOString(),
          tokenUsage: response.botResponse.tokenUsage,
        };

        // Only add if not already added by SignalR
        setMessages((prev) => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg?.senderType === 'Bot' && lastMsg?.messageText === botMessage.messageText) {
            return prev;
          }
          return [...prev, botMessage];
        });

        // Update session state
        if (response.botResponse.newState) {
          setSession((prev) =>
            prev ? { ...prev, conversationState: response.botResponse.newState } : prev
          );
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
        setError(errorMessage);
        console.error('Error uploading file:', err);
        // Remove optimistic message on error
        setMessages((prev) => prev.filter((m) => m.messageId !== userMessage.messageId));
      } finally {
        setIsUploading(false);
        setIsBotProcessing(false);
      }
    },
    [session]
  );

  // Set typing indicator
  const setTyping = useCallback(
    (isTyping: boolean) => {
      sendTypingIndicator(isTyping);
    },
    [sendTypingIndicator]
  );

  return {
    session,
    sessions,
    messages,
    isLoading,
    isSending,
    isBotProcessing,
    isUploading,
    error,
    isConnected,
    isServerOnline,
    startNewSession,
    loadSession,
    loadSessions,
    send,
    upload,
    setTyping,
  };
}
