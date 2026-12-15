'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface SelectionOption {
  id: string | number;
  label: string;
}

interface SelectionCardProps {
  title: string;
  description?: string;
  options: SelectionOption[];
  onSelect: (selectedOption: SelectionOption) => void;
  isBotProcessing?: boolean;
  visibleCount?: number;
}

export function SelectionCard({
  title,
  description,
  options,
  onSelect,
  isBotProcessing = false,
  visibleCount = 3,
}: SelectionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayedOptions = isExpanded ? options : options.slice(0, visibleCount);
  const hasMore = options.length > visibleCount;

  return (
    <div className="bg-[#202c33] rounded-2xl p-4 border border-[#2a3942]">
      {/* Header */}
      <div className="mb-3">
        <h3 className="text-[#e9edef] font-semibold text-sm">{title}</h3>
        {description && (
          <p className="text-[#8696a0] text-xs mt-1">{description}</p>
        )}
      </div>

      {/* Scrollable Options Container */}
      <div className={`space-y-2 ${!isExpanded && hasMore ? 'max-h-40 overflow-y-auto' : ''}`}>
        {displayedOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => {
              onSelect(option);
              setIsExpanded(false);
            }}
            disabled={isBotProcessing}
            className="w-full px-3 py-2.5 text-left text-sm bg-[#0b141a] hover:bg-[#1a2530] text-[#e9edef] rounded-lg border border-[#2a3942] hover:border-[#00a884] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <span className="font-medium text-[#00a884]">{option.id}.</span>
            <span className="ml-2 group-hover:text-[#00a884]">{option.label}</span>
          </button>
        ))}
      </div>

      {/* Show More / Show Less Button */}
      {hasMore && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          disabled={isBotProcessing}
          className="w-full mt-3 px-3 py-2 text-xs text-[#00a884] hover:bg-[#00a884]/10 rounded-lg border border-[#00a884]/30 hover:border-[#00a884] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Show Less
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Show {options.length - visibleCount} More
            </>
          )}
        </button>
      )}
    </div>
  );
}
