'use client';

import type { SignalRMessage, TypingIndicator, BotProcessingIndicator } from '@/types';

/**
 * Demo build: the production app streams bot replies over a SignalR hub.
 * Here replies come back on the HTTP call itself, so the hub is a no-op.
 */
interface UseSignalROptions {
  sessionGuid?: string;
  onMessage?: (message: SignalRMessage) => void;
  onTyping?: (indicator: TypingIndicator) => void;
  onBotProcessing?: (indicator: BotProcessingIndicator) => void;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function useSignalR(_options: UseSignalROptions) {
  return { isConnected: true, isServerOnline: true, sendTypingIndicator: (_isTyping?: boolean) => {} };
}
