'use client';

import { List, Search, X, Check } from 'lucide-react';
import { useState, useMemo } from 'react';

export interface ApiListItem {
  id: string;
  label: string;
  description?: string;
}

export interface ApiListData {
  title: string;
  subtitle?: string;
  fieldKey: string;
  note?: string;
  items: ApiListItem[];
}

interface ApiListCardProps {
  data: ApiListData;
  /** Called with "fieldKey: label" when user taps an item */
  onSelect?: (message: string) => void;
  isBotProcessing?: boolean;
}

export function ApiListCard({ data, onSelect, isBotProcessing }: ApiListCardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return data.items;
    const q = searchQuery.toLowerCase();
    return data.items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.description?.toLowerCase().includes(q)
    );
  }, [data.items, searchQuery]);

  const handleSelect = (item: ApiListItem) => {
    if (isBotProcessing) return;
    setSelectedId(item.id);
    onSelect?.(`${data.fieldKey}: ${item.label}`);
  };

  if (!data.items || data.items.length === 0) return null;

  const showSearch = data.items.length > 6;

  return (
    <div className="rounded-lg overflow-hidden border border-[#00a884]/30 bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#00a884]/10 px-4 py-3 flex items-center gap-2 border-b border-[#00a884]/20">
        <List className="w-4 h-4 text-[#00a884] flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-[#00a884] text-sm">{data.title}</span>
          {data.subtitle && (
            <span className="ml-2 text-xs text-[#8696a0]">{data.subtitle}</span>
          )}
        </div>
      </div>

      <div className="p-3 space-y-2">
        {/* Search box */}
        {showSearch && (
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8696a0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${data.title.toLowerCase()}...`}
              className="w-full pl-8 pr-8 py-1.5 bg-[#202c33] text-[#e9edef] text-xs rounded-lg border border-[#374045] focus:border-[#00a884] focus:outline-none placeholder-[#8696a0]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8696a0] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Items grid */}
        {filtered.length === 0 ? (
          <p className="text-center text-xs text-[#8696a0] py-3">No matching items</p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-0.5">
            {filtered.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  disabled={isBotProcessing}
                  title={item.label}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-left transition-all disabled:opacity-50 ${
                    isSelected
                      ? 'bg-[#00a884] text-white'
                      : 'bg-[#202c33] hover:bg-[#374045] text-[#e9edef]'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 flex-shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Note */}
        {data.note && (
          <p className="text-[10px] text-[#8696a0] text-center pt-1">{data.note}</p>
        )}
      </div>
    </div>
  );
}
