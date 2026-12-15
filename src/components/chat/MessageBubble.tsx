'use client';

import { format } from 'date-fns';
import { Bot, User, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { MessageDto } from '@/types';
import { SpecificationCard } from '../cards/SpecificationCard';
import { QuotationCard } from '../cards/QuotationCard';
import { MissingFieldsCard } from '../cards/MissingFieldsCard';
import { RequiredParametersCard } from '../cards/RequiredParametersCard';
import { CostingSummaryCard } from '../cards/CostingSummaryCard';
import { OptionsCard } from '../cards/OptionsCard';
import { SelectionCard } from '../cards/SelectionCard';
import { ApiListCard } from '../cards/ApiListCard';
import { TokenUsageInfo } from '../ui/TokenUsageInfo';

interface MessageBubbleProps {
  message: MessageDto;
  onSelectOption?: (option: string) => void;
  onSetInputText?: (text: string) => void;
  onDownloadPdf?: (bookingId: string | number) => void;
  isDownloadingPdf?: boolean;
  isBotProcessing?: boolean;
}

// Parse JSON costing summary from message text
function parseCostingSummary(text: string) {
  try {
    // Check if text contains JSON
    const jsonMatch = text.match(/\{[\s\S]*"Type"\s*:\s*"CostingBot"[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    // Try parsing the entire text as JSON
    if (text.trim().startsWith('{')) {
      const parsed = JSON.parse(text);
      if (parsed.Type === 'CostingBot' || parsed.CostStructurePer1000) {
        return parsed;
      }
    }
  } catch {
    // Not valid JSON
  }
  return null;
}

// Render text with markdown-style bold (**text**)
function renderTextWithBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });
}

export function MessageBubble({
  message,
  onSelectOption,
  onSetInputText,
  onDownloadPdf,
  isDownloadingPdf,
  isBotProcessing,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isBot = message.senderType === 'Bot';
  const time = format(new Date(message.sentAt), 'HH:mm');

  // Parse options from structuredData
  const structuredData = message.structuredData as Record<string, unknown> | undefined;
  const options = (structuredData?.Options as string[]) || [];
  const allowMultiSelect = (structuredData?.AllowMultiSelect as boolean) || false;
  const suggestedActions = (structuredData?.SuggestedActions as string[]) || (message as any).suggestedActions || [];

  // Check if message is a costing summary
  const costingSummary = message.messageType === 'CostingSummary'
    ? parseCostingSummary(message.messageText || '')
    : null;

  // Handle copy
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.messageText || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Failed to copy
    }
  };

  return (
    <div className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}

      <div className={`max-w-[85%] md:max-w-[60%] ${isBot ? 'order-2' : 'order-1'}`}>
        {/* Costing Summary Card */}
        {costingSummary ? (
          <div className="relative group">
            <CostingSummaryCard
              data={costingSummary}
              bookingId={(message as any).bookingId}
              onDownloadPdf={onDownloadPdf}
              isDownloading={isDownloadingPdf}
            />
          </div>
        ) : (
          <>
            {/* Text Message */}
            {(message.messageType === 'Text' || message.messageType === 'OptionsCard' || message.messageType === 'DimensionsInput') && (
              <div className="relative group">
                <div
                  className={`px-4 py-3 rounded-2xl overflow-hidden ${
                    isBot
                      ? 'bg-[#202c33] text-[#e9edef] rounded-tl-none'
                      : 'bg-[#005c4b] text-white rounded-tr-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap break-words overflow-x-hidden">{renderTextWithBold(message.messageText || '')}</div>
                </div>

                {/* Copy button on hover */}
                <button
                  onClick={handleCopy}
                  className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-gray-700 text-white hover:bg-gray-600"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>

                {/* Options list */}
                {options.length > 0 && onSelectOption && (
                  <OptionsCard
                    options={options}
                    allowMultiSelect={allowMultiSelect}
                    onSelect={onSelectOption}
                    onMultiSelectSubmit={(selected) => onSelectOption(selected.join(', '))}
                    disabled={isBotProcessing}
                  />
                )}

                {/* Suggested Actions */}
                {suggestedActions.length > 0 && options.length === 0 && onSelectOption && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {suggestedActions.map((action: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => onSelectOption(action)}
                        disabled={isBotProcessing}
                        className="px-3 py-1.5 bg-[#374045] hover:bg-[#4a5568] text-[#00a884] rounded-full text-sm transition-colors disabled:opacity-50"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Selection Options Card */}
            {message.messageType === 'SelectionCard' && message.structuredData && (
              <div className="bg-[#202c33] rounded-2xl rounded-tl-none overflow-hidden">
                {message.messageText && (
                  <p className="px-4 py-3 text-[#e9edef] whitespace-pre-wrap border-b border-[#374045]">
                    {renderTextWithBold(message.messageText)}
                  </p>
                )}
                <div className="px-4 py-3">
                  <SelectionCard
                    title={message.structuredData.title || 'Select an option'}
                    description={message.structuredData.description}
                    options={message.structuredData.options || []}
                    onSelect={(option) => {
                      onSelectOption?.(`${option.id}. ${option.label}`);
                    }}
                    isBotProcessing={isBotProcessing}
                    visibleCount={3}
                  />
                </div>
              </div>
            )}

            {/* Specification Card - show only text summary and CONFIRM/MODIFY buttons, no card UI */}
            {message.messageType === 'SpecificationCard' && message.structuredData && (
              <div className="relative group">
                <div className="px-4 py-3 rounded-2xl bg-[#202c33] text-[#e9edef] rounded-tl-none">
                  {message.messageText && (
                    <div className="whitespace-pre-wrap break-words overflow-x-hidden">
                      {renderTextWithBold(message.messageText)}
                    </div>
                  )}

                  {/* CONFIRM/MODIFY buttons */}
                  {suggestedActions.length > 0 && onSelectOption && (
                    <div className="mt-3">
                      <OptionsCard
                        options={suggestedActions}
                        onSelect={onSelectOption}
                        disabled={isBotProcessing}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quotation Card */}
            {message.messageType === 'QuotationCard' && message.structuredData && (
              <div className="bg-[#202c33] rounded-2xl rounded-tl-none overflow-hidden">
                {message.messageText && (
                  <p className="px-4 py-3 text-[#e9edef]">{message.messageText}</p>
                )}
                <QuotationCard data={message.structuredData} />
              </div>
            )}

            {/* Missing Fields Card */}
            {message.messageType === 'MissingFieldsCard' && message.structuredData && (
              <div className="bg-[#202c33] rounded-2xl rounded-tl-none overflow-hidden">
                {message.messageText && (
                  <p className="px-4 py-3 text-[#e9edef] whitespace-pre-wrap">{renderTextWithBold(message.messageText)}</p>
                )}
                <MissingFieldsCard
                  data={message.structuredData}
                  onSendMessage={(text) => {
                    if (onSelectOption) {
                      onSelectOption(text);
                    }
                  }}
                />
              </div>
            )}

            {/* Required Parameters Card (initial costing request) */}
            {message.messageType === 'RequiredParametersCard' && message.structuredData && (
              <div className="bg-[#202c33] rounded-2xl rounded-tl-none overflow-hidden">
                {message.messageText && (
                  <p className="px-4 py-3 text-[#e9edef] whitespace-pre-wrap">{renderTextWithBold(message.messageText)}</p>
                )}
                <RequiredParametersCard
                  data={message.structuredData}
                  onSelectOption={(fieldKey, option) => {
                    if (onSelectOption) {
                      onSelectOption(`${fieldKey}: ${option.label}`);
                    }
                  }}
                  onSetInputText={(text) => {
                    if (onSetInputText) {
                      onSetInputText(text);
                    }
                  }}
                  onSendMessage={(text) => {
                    if (onSelectOption) {
                      onSelectOption(text);
                    }
                  }}
                />
                {/* Suggested Actions */}
                {suggestedActions.length > 0 && onSelectOption && (
                  <div className="px-4 py-3 border-t border-[#374045]">
                    <div className="flex flex-wrap gap-2">
                      {suggestedActions.map((action: string, index: number) => (
                        <button
                          key={index}
                          onClick={() => onSelectOption(action)}
                          disabled={isBotProcessing}
                          className="px-3 py-1.5 bg-[#374045] hover:bg-[#4a5568] text-[#00a884] rounded-full text-sm transition-colors disabled:opacity-50"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* API List Card — shown when user asks "show box types", "list categories", etc. */}
            {message.messageType === 'ApiListCard' && message.structuredData && (
              <div className="bg-[#202c33] rounded-2xl rounded-tl-none overflow-hidden">
                {message.messageText && (
                  <p className="px-4 py-3 text-[#e9edef] text-sm whitespace-pre-wrap border-b border-[#374045]">
                    {message.messageText}
                  </p>
                )}
                <div className="p-3">
                  <ApiListCard
                    data={message.structuredData as any}
                    onSelect={(msg) => onSelectOption?.(msg)}
                    isBotProcessing={isBotProcessing}
                  />
                </div>
              </div>
            )}

            {/* System Info */}
            {message.messageType === 'SystemInfo' && (
              <div className="px-4 py-3 bg-yellow-900/30 border border-yellow-700/50 rounded-lg text-yellow-200">
                <p>{message.messageText}</p>
              </div>
            )}

            {/* Error */}
            {message.messageType === 'Error' && (
              <div className="px-4 py-3 bg-red-900/30 border border-red-700/50 rounded-lg text-red-200">
                <p className="whitespace-pre-wrap">{renderTextWithBold(message.messageText || '')}</p>
                {suggestedActions.length > 0 && onSelectOption && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {suggestedActions.map((action: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => onSelectOption(action)}
                        disabled={isBotProcessing}
                        className="px-3 py-1.5 bg-red-800/50 hover:bg-red-700/50 text-red-200 rounded-full text-sm transition-colors"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Timestamp */}
        <div className={`text-xs text-[#8696a0] mt-1 ${isBot ? 'text-left' : 'text-right'}`}>
          {time}
          {message.processingTimeMs && isBot && (
            <span className="ml-2 text-[#667781]">({message.processingTimeMs}ms)</span>
          )}
        </div>

        {/* Token Usage Info (for bot messages) */}
        {isBot && message.tokenUsage && (
          <TokenUsageInfo tokenUsage={message.tokenUsage} />
        )}
      </div>

      {!isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center order-2">
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
}
