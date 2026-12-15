'use client';

import { AlertTriangle, Search, X, Check, Send, Pencil } from 'lucide-react';
import { useState, useMemo } from 'react';
import type { MissingFieldsData, MissingFieldWithOptions, OptionItem } from '@/types';

interface MissingFieldsCardProps {
  data: MissingFieldsData;
  /** Send selection directly */
  onSelectOption?: (fieldKey: string, option: OptionItem) => void;
  /** Put text in input box for user to edit/add more before sending */
  onSetInputText?: (text: string) => void;
  /** Send message directly (used with inline text inputs) */
  onSendMessage?: (text: string) => void;
}

// Fields that only accept integers (no text/chars)
const INTEGER_FIELDS = new Set([
  'length', 'width', 'height',
  'bottom_flap', 'bottom_flap_per',
  'tong_height', 'flap_height',
  'front_colors', 'back_colors',
  'quantity', 'annual_quantity',
]);

// Placeholder hints for each field
const FIELD_HINTS: Record<string, string> = {
  length: '300',
  width: '200',
  height: '150',
  open_flap: '15',
  pasting_flap: '10',
  bottom_flap: '20',
  bottom_flap_per: '70',
  tong_height: '12',
  flap_height: '10',
  paper_quality: 'Grey Back 300 GSM',
  front_colors: '4',
  back_colors: '0',
  quantity: '5000',
  annual_quantity: '60000',
  job_name: 'Sample Box',
  contact_person: 'Rahul Shah',
  phone: '9876543210',
  email: 'rahul@company.com',
};

// Check if field is the new object format
function isFieldWithOptions(field: string | MissingFieldWithOptions): field is MissingFieldWithOptions {
  return typeof field === 'object' && field !== null && 'fieldName' in field;
}

// Compact option selector with search and scroll
function OptionSelector({
  fieldName,
  fieldKey,
  options,
  selectedId,
  onToggle,
}: {
  fieldName: string;
  fieldKey: string;
  options: OptionItem[];
  selectedId: string | null;
  onToggle: (fieldKey: string, option: OptionItem) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.description?.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  const displayOptions = isExpanded ? filteredOptions : filteredOptions.slice(0, 4);
  const hasMore = filteredOptions.length > 4;

  return (
    <div className="mt-2 bg-[#111b21] rounded-lg border border-[#374045] overflow-hidden">
      {(isExpanded || options.length > 5) && (
        <div className="p-2 border-b border-[#374045]">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8696a0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${fieldName.toLowerCase()}...`}
              className="w-full pl-7 pr-7 py-1.5 bg-[#202c33] text-[#e9edef] text-xs rounded border border-[#374045] focus:border-[#00a884] focus:outline-none placeholder-[#8696a0]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8696a0] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className={`${isExpanded ? 'max-h-40' : 'max-h-28'} overflow-y-auto`}>
        {displayOptions.length === 0 ? (
          <p className="p-3 text-xs text-[#8696a0] text-center">No matching options</p>
        ) : (
          <div className="p-2 grid grid-cols-2 gap-1">
            {displayOptions.map((option, idx) => {
              const isSelected = selectedId === option.id;
              return (
                <button
                  key={idx}
                  onClick={() => onToggle(fieldKey, option)}
                  className={`px-3 py-2 rounded text-left text-xs transition-all truncate flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#00a884] text-white'
                      : 'bg-[#202c33] hover:bg-[#374045] text-[#e9edef]'
                  }`}
                  title={option.label}
                >
                  {isSelected && <Check className="w-3 h-3 flex-shrink-0" />}
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {hasMore && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-3 py-2 text-xs text-[#00a884] hover:bg-[#202c33] border-t border-[#374045] transition-colors"
        >
          {isExpanded ? 'Show less' : `Show all ${filteredOptions.length} options`}
        </button>
      )}
    </div>
  );
}

export function MissingFieldsCard({ data, onSendMessage }: MissingFieldsCardProps) {
  const [selections, setSelections] = useState<Record<string, OptionItem>>({});
  const [textInputs, setTextInputs] = useState<Record<string, string>>({});

  if (!data.missingFields || data.missingFields.length === 0) {
    return null;
  }

  const fieldsWithOptions = data.missingFields.filter(
    (f) => isFieldWithOptions(f) && f.options && f.options.length > 0
  );
  const textOnlyFields = data.missingFields.filter(
    (f) => !isFieldWithOptions(f) || !f.options || f.options.length === 0
  );

  const handleToggle = (fieldKey: string, option: OptionItem) => {
    setSelections((prev) => {
      const next = { ...prev };
      if (prev[fieldKey]?.id === option.id) {
        delete next[fieldKey];
      } else {
        next[fieldKey] = option;
      }
      return next;
    });
  };

  const handleTextChange = (fieldKey: string, value: string) => {
    setTextInputs((prev) => ({ ...prev, [fieldKey]: value }));
  };

  const buildMessage = () => {
    const parts: string[] = [];
    Object.entries(selections).forEach(([fieldKey, option]) => {
      parts.push(`${fieldKey}: ${option.label}`);
    });
    Object.entries(textInputs).forEach(([fieldKey, value]) => {
      if (value.trim()) {
        parts.push(`${fieldKey}: ${value.trim()}`);
      }
    });
    return parts.join('\n');
  };

  const handleSend = () => {
    const message = buildMessage();
    if (message && onSendMessage) {
      onSendMessage(message);
    }
  };

  const selectionCount = Object.keys(selections).length;
  const filledInputCount = Object.values(textInputs).filter((v) => v.trim()).length;
  const canSend = selectionCount > 0 || filledInputCount > 0;

  return (
    <div className="rounded-lg overflow-hidden border border-yellow-700/30 bg-[#111b21]">
      {/* Header */}
      <div className="bg-yellow-900/30 px-4 py-3 flex items-center gap-2 border-b border-yellow-700/30">
        <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
        <span className="font-semibold text-yellow-400 truncate">Missing Information</span>
        {canSend && (
          <span className="ml-auto text-xs bg-[#00a884] text-white px-2 py-0.5 rounded-full">
            {selectionCount + filledInputCount} filled
          </span>
        )}
      </div>

      <div className="p-4 space-y-4">

        {/* ── Dropdown selectors ── */}
        {fieldsWithOptions.length > 0 && (
          <div className="space-y-3">
            {fieldsWithOptions.map((field, index) => {
              const fieldName = isFieldWithOptions(field) ? field.fieldName : String(field);
              const fieldKey = isFieldWithOptions(field) ? field.fieldKey : `field_${index}`;
              const options = isFieldWithOptions(field) ? (field.options ?? []) : [];
              return (
                <div key={index}>
                  <div className="flex items-center gap-2">
                    <span className="text-[#e9edef] text-sm font-medium">{fieldName}</span>
                    {selections[fieldKey] && (
                      <span className="text-xs text-[#00a884]">
                        ✓ {selections[fieldKey].label}
                      </span>
                    )}
                  </div>
                  <OptionSelector
                    fieldName={fieldName}
                    fieldKey={fieldKey}
                    options={options}
                    selectedId={selections[fieldKey]?.id || null}
                    onToggle={handleToggle}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* ── Divider ── */}
        {fieldsWithOptions.length > 0 && textOnlyFields.length > 0 && (
          <div className="border-t border-[#374045]" />
        )}

        {/* ── Text input fields ── */}
        {textOnlyFields.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Pencil className="w-3.5 h-3.5 text-[#8696a0]" />
              <p className="text-xs text-[#8696a0] uppercase tracking-wide">Fill in details:</p>
            </div>
            <div className="space-y-1.5">
              {textOnlyFields.map((field, index) => {
                const fieldName = isFieldWithOptions(field) ? field.fieldName : String(field);
                const fieldKey = isFieldWithOptions(field) ? field.fieldKey : `field_${index}`;
                const placeholder = FIELD_HINTS[fieldKey] ?? '';
                return (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-1.5 bg-[#202c33] rounded-lg border border-[#374045] focus-within:border-[#00a884] transition-colors"
                  >
                    <span className="text-xs text-[#e9edef] font-medium whitespace-nowrap w-36 shrink-0">
                      {fieldName}
                    </span>
                    <input
                      type={INTEGER_FIELDS.has(fieldKey) ? 'number' : 'text'}
                      inputMode={INTEGER_FIELDS.has(fieldKey) ? 'numeric' : 'text'}
                      min={INTEGER_FIELDS.has(fieldKey) ? 0 : undefined}
                      step={INTEGER_FIELDS.has(fieldKey) ? 1 : undefined}
                      value={textInputs[fieldKey] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (INTEGER_FIELDS.has(fieldKey) && val !== '' && !/^\d+$/.test(val)) return;
                        handleTextChange(fieldKey, val);
                      }}
                      placeholder={placeholder}
                      className="flex-1 bg-transparent text-xs text-[#e9edef] placeholder-[#8696a0] focus:outline-none text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Single Send button ── */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            canSend
              ? 'bg-[#00a884] hover:bg-[#00c49a] text-white cursor-pointer'
              : 'bg-[#374045] text-[#8696a0] cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
          Send
        </button>

      </div>
    </div>
  );
}
