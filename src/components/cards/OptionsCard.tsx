'use client';

import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

interface OptionsCardProps {
  options: string[];
  allowMultiSelect?: boolean;
  onSelect: (option: string) => void;
  onMultiSelectSubmit?: (options: string[]) => void;
  disabled?: boolean;
  maxVisibleItems?: number;
}

// Function to clean option text by removing IDs like (CategoryID: 15)
function cleanOptionText(text: string): string {
  return text
    .replace(/\s*\([^)]*ID\s*:\s*\d+\)/gi, '')
    .replace(/\s*\(ID\s*:\s*\d+\)/gi, '')
    .trim();
}

export function OptionsCard({
  options,
  allowMultiSelect = false,
  onSelect,
  onMultiSelectSubmit,
  disabled = false,
  maxVisibleItems = 6,
}: OptionsCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleOptions = isExpanded ? options : options.slice(0, maxVisibleItems);
  const hasMore = options.length > maxVisibleItems;

  const handleOptionClick = (option: string) => {
    if (disabled) return;

    if (allowMultiSelect) {
      setSelectedOptions((prev) => {
        if (prev.includes(option)) {
          return prev.filter((o) => o !== option);
        }
        return [...prev, option];
      });
    } else {
      onSelect(option);
    }
  };

  const handleSubmit = () => {
    if (onMultiSelectSubmit && selectedOptions.length > 0) {
      onMultiSelectSubmit(selectedOptions);
      setSelectedOptions([]);
    }
  };

  // Check if options are YES/NO or CONFIRM/MODIFY
  const isActionButtons =
    (options.length === 2 && options.includes('YES') && options.includes('NO')) ||
    (options.length === 2 && options.includes('CONFIRM') && options.includes('MODIFY'));

  if (isActionButtons) {
    return (
      <div className="flex gap-2 mt-3">
        {options.map((option) => {
          const isConfirm = option === 'YES' || option === 'CONFIRM';
          return (
            <button
              key={option}
              onClick={() => onSelect(option)}
              disabled={disabled}
              className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-all min-w-0 ${
                isConfirm
                  ? 'bg-[#00a884] hover:bg-[#06cf9c] text-white'
                  : 'bg-[#374045] hover:bg-[#4a5568] text-[#e9edef]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className="truncate block">
                {option === 'CONFIRM' ? 'Confirm & Generate' : option === 'MODIFY' ? 'Modify Details' : option}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      {/* Options List */}
      <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
        {visibleOptions.map((option, index) => {
          const isSelected = selectedOptions.includes(option);
          const cleanedOption = cleanOptionText(option);

          return (
            <button
              key={index}
              onClick={() => handleOptionClick(option)}
              disabled={disabled}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-[#00a884]/15 border-2 border-[#00a884] text-[#00a884]'
                  : 'bg-[#2a3942] hover:bg-[#374045] border-2 border-transparent text-[#e9edef]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {allowMultiSelect && (
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'bg-[#00a884] border-[#00a884]' : 'border-[#8696a0]'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                </div>
              )}
              <span className="flex-1 break-words min-w-0">{cleanedOption}</span>
            </button>
          );
        })}
      </div>

      {/* Show More/Less */}
      {hasMore && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-center gap-1 py-2 text-sm text-[#00a884] hover:text-[#06cf9c] transition-colors"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4 flex-shrink-0" />
              <span>Show Less</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 flex-shrink-0" />
              <span>Show {options.length - maxVisibleItems} More</span>
            </>
          )}
        </button>
      )}

      {/* Multi-Select Submit Button */}
      {allowMultiSelect && selectedOptions.length > 0 && (
        <button
          onClick={handleSubmit}
          disabled={disabled}
          className="w-full px-4 py-2 bg-[#00a884] hover:bg-[#06cf9c] text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
        >
          Confirm Selection ({selectedOptions.length})
        </button>
      )}
    </div>
  );
}
