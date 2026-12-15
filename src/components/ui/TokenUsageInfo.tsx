'use client';

import { useState } from 'react';
import { Coins, ChevronDown, ChevronUp } from 'lucide-react';
import type { TokenUsageDto } from '@/types';

interface TokenUsageInfoProps {
  tokenUsage: TokenUsageDto;
  className?: string;
}

export function TokenUsageInfo({ tokenUsage, className = '' }: TokenUsageInfoProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Format cost in USD
  const formatCost = (cost: number) => {
    if (cost < 0.01) {
      return `$${cost.toFixed(6)}`;
    }
    return `$${cost.toFixed(4)}`;
  };

  // Format token count with commas
  const formatTokens = (tokens: number) => {
    return tokens.toLocaleString();
  };

  return (
    <div className={`mt-2 ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-1.5 px-2 py-1 text-xs text-[#8696a0] hover:text-[#aebac1] bg-[#111b21] rounded border border-[#374045] hover:border-[#4a5568] transition-all"
      >
        <Coins className="w-3.5 h-3.5" />
        <span>{formatTokens(tokenUsage.totalTokens)} tokens</span>
        <span className="text-[#667781]">({formatCost(tokenUsage.estimatedCostUsd)})</span>
        {isExpanded ? (
          <ChevronUp className="w-3 h-3 ml-1" />
        ) : (
          <ChevronDown className="w-3 h-3 ml-1" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-2 p-3 bg-[#111b21] rounded-lg border border-[#374045] text-xs">
          {/* This Message */}
          <div className="mb-3 pb-3 border-b border-[#374045]">
            <div className="text-[#aebac1] font-medium mb-2">This Message</div>
            <div className="grid grid-cols-3 gap-2 text-[#8696a0]">
              <div>
                <div className="text-[#667781] mb-0.5">Input</div>
                <div className="text-[#e9edef]">{formatTokens(tokenUsage.inputTokens)}</div>
              </div>
              <div>
                <div className="text-[#667781] mb-0.5">Output</div>
                <div className="text-[#e9edef]">{formatTokens(tokenUsage.outputTokens)}</div>
              </div>
              <div>
                <div className="text-[#667781] mb-0.5">Cost</div>
                <div className="text-[#00a884]">{formatCost(tokenUsage.estimatedCostUsd)}</div>
              </div>
            </div>
          </div>

          {/* Session Total */}
          <div>
            <div className="text-[#aebac1] font-medium mb-2">Session Total</div>
            <div className="grid grid-cols-3 gap-2 text-[#8696a0]">
              <div>
                <div className="text-[#667781] mb-0.5">Input</div>
                <div className="text-[#e9edef]">{formatTokens(tokenUsage.sessionInputTokens)}</div>
              </div>
              <div>
                <div className="text-[#667781] mb-0.5">Output</div>
                <div className="text-[#e9edef]">{formatTokens(tokenUsage.sessionOutputTokens)}</div>
              </div>
              <div>
                <div className="text-[#667781] mb-0.5">Total Cost</div>
                <div className="text-[#00a884] font-medium">{formatCost(tokenUsage.sessionEstimatedCostUsd)}</div>
              </div>
            </div>
          </div>

          {/* GPT-4o Pricing Note */}
          <div className="mt-3 pt-2 border-t border-[#374045] text-[#667781] text-[10px]">
            Based on GPT-4o pricing: $2.50/1M input, $10.00/1M output tokens
          </div>
        </div>
      )}
    </div>
  );
}
