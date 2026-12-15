'use client';

import { useState } from 'react';
import { Coins, ChevronDown, ChevronUp, DollarSign } from 'lucide-react';
import type { MessageDto } from '@/types';

interface SessionTokenSummaryProps {
  messages: MessageDto[];
  className?: string;
}

export function SessionTokenSummary({ messages, className = '' }: SessionTokenSummaryProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Calculate totals from all bot messages with token usage
  const botMessages = messages.filter(m => m.senderType === 'Bot' && m.tokenUsage);

  if (botMessages.length === 0) {
    return null; // Don't show if no token data
  }

  // Get the latest session totals from the most recent message
  const latestMessage = botMessages[botMessages.length - 1];
  const sessionTotals = latestMessage.tokenUsage;

  if (!sessionTotals || sessionTotals.sessionTotalTokens === 0) {
    return null;
  }

  // Format cost in USD
  const formatCost = (cost: number) => {
    if (cost < 0.01) {
      return `$${cost.toFixed(6)}`;
    }
    if (cost < 1) {
      return `$${cost.toFixed(4)}`;
    }
    return `$${cost.toFixed(2)}`;
  };

  // Format token count with commas
  const formatTokens = (tokens: number) => {
    return tokens.toLocaleString();
  };

  return (
    <div className={`bg-[#111b21] border-b border-[#374045] ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2 flex items-center justify-between text-xs hover:bg-[#202c33] transition-colors"
      >
        <div className="flex items-center gap-2 text-[#8696a0]">
          <Coins className="w-4 h-4 text-[#00a884]" />
          <span>Session Usage:</span>
          <span className="text-[#e9edef] font-medium">
            {formatTokens(sessionTotals.sessionTotalTokens)} tokens
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#00a884] font-medium flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            {formatCost(sessionTotals.sessionEstimatedCostUsd).replace('$', '')}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#8696a0]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#8696a0]" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-3 pt-1 border-t border-[#374045]">
          <div className="grid grid-cols-2 gap-4 text-xs">
            {/* Input/Output breakdown */}
            <div className="space-y-2">
              <div className="text-[#8696a0] font-medium uppercase tracking-wider text-[10px]">
                Token Breakdown
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#8696a0]">Input Tokens:</span>
                  <span className="text-[#e9edef]">{formatTokens(sessionTotals.sessionInputTokens)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8696a0]">Output Tokens:</span>
                  <span className="text-[#e9edef]">{formatTokens(sessionTotals.sessionOutputTokens)}</span>
                </div>
                <div className="flex justify-between border-t border-[#374045] pt-1">
                  <span className="text-[#8696a0]">Total:</span>
                  <span className="text-[#e9edef] font-medium">{formatTokens(sessionTotals.sessionTotalTokens)}</span>
                </div>
              </div>
            </div>

            {/* Cost breakdown */}
            <div className="space-y-2">
              <div className="text-[#8696a0] font-medium uppercase tracking-wider text-[10px]">
                Cost Estimate
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#8696a0]">Input Cost:</span>
                  <span className="text-[#e9edef]">
                    {formatCost(sessionTotals.sessionInputTokens * 2.50 / 1_000_000)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8696a0]">Output Cost:</span>
                  <span className="text-[#e9edef]">
                    {formatCost(sessionTotals.sessionOutputTokens * 10.00 / 1_000_000)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#374045] pt-1">
                  <span className="text-[#8696a0]">Total Cost:</span>
                  <span className="text-[#00a884] font-medium">{formatCost(sessionTotals.sessionEstimatedCostUsd)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Message count and pricing info */}
          <div className="mt-3 pt-2 border-t border-[#374045] flex justify-between text-[10px] text-[#667781]">
            <span>{botMessages.length} API calls in this session</span>
            <span>GPT-4o: $2.50/1M in, $10/1M out</span>
          </div>
        </div>
      )}
    </div>
  );
}
