'use client';

import { Box, Ruler, Palette, Hash, CheckCircle, AlertCircle } from 'lucide-react';

interface SpecificationCardData {
  contentType?: string;
  boxStyle?: string;
  length?: number;
  width?: number;
  height?: number;
  openFlap?: number;
  pastingFlap?: number;
  bottomFlap?: number;
  bottomFlapPer?: number;
  dimensionUnit?: string;
  paperQuality?: string;
  frontColors?: number;
  backColors?: number;
  quantity?: number;
  annualQuantity?: number;
  printingType?: string;
  finishingType?: string;
  deliveryLocation?: string;
  category?: string;
  missingFields?: string[];
  isComplete?: boolean;
}

interface SpecificationCardProps {
  data: SpecificationCardData;
}

export function SpecificationCard({ data }: SpecificationCardProps) {
  return (
    <div className="bg-[#111b21] rounded-lg overflow-hidden border border-[#374045]">
      {/* Header */}
      <div className="bg-[#005c4b] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Box className="w-5 h-5" />
          <span className="font-semibold">Box Specifications</span>
        </div>
        {data.isComplete ? (
          <span className="flex items-center gap-1 text-green-300 text-sm">
            <CheckCircle className="w-4 h-4" />
            Complete
          </span>
        ) : (
          <span className="flex items-center gap-1 text-yellow-300 text-sm">
            <AlertCircle className="w-4 h-4" />
            Incomplete
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Box Type */}
        {data.contentType && (
          <div className="flex items-center gap-3 pb-3 border-b border-[#374045]">
            <div className="w-10 h-10 rounded-lg bg-[#00a884]/20 flex items-center justify-center">
              <Box className="w-5 h-5 text-[#00a884]" />
            </div>
            <div>
              <p className="text-xs text-[#8696a0]">Box Type</p>
              <p className="font-semibold text-[#e9edef]">{data.contentType}</p>
            </div>
            {data.category && (
              <div className="ml-auto text-right">
                <p className="text-xs text-[#8696a0]">Category</p>
                <p className="font-medium text-[#e9edef] text-sm">{data.category}</p>
              </div>
            )}
          </div>
        )}

        {/* Dimensions */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Ruler className="w-4 h-4 text-[#8696a0]" />
            <span className="text-sm font-medium text-[#e9edef]">Dimensions ({data.dimensionUnit || 'mm'})</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <DimensionItem label="L" value={data.length} />
            <DimensionItem label="W" value={data.width} />
            <DimensionItem label="H" value={data.height} />
            {data.openFlap !== undefined && data.openFlap > 0 && <DimensionItem label="OF" value={data.openFlap} />}
            {data.pastingFlap !== undefined && data.pastingFlap > 0 && <DimensionItem label="PF" value={data.pastingFlap} />}
            {data.bottomFlap !== undefined && data.bottomFlap > 0 && (
              <DimensionItem label="BF" value={data.bottomFlap} />
            )}
          </div>
        </div>

        {/* Paper & Printing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.paperQuality && (
            <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
              <p className="text-xs text-[#8696a0] mb-1">Paper Quality</p>
              <p className="font-medium text-[#e9edef] text-sm">{data.paperQuality}</p>
            </div>
          )}
          <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
            <div className="flex items-center gap-1 mb-1">
              <Palette className="w-3 h-3 text-[#8696a0]" />
              <p className="text-xs text-[#8696a0]">Colors</p>
            </div>
            <p className="font-medium text-[#e9edef] text-sm">
              FC: {data.frontColors ?? '-'} / BC: {data.backColors ?? '-'}
            </p>
          </div>
        </div>

        {/* Quantity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
            <div className="flex items-center gap-1 mb-1">
              <Hash className="w-3 h-3 text-[#8696a0]" />
              <p className="text-xs text-[#8696a0]">Quantity</p>
            </div>
            <p className="font-medium text-[#e9edef] text-sm">
              {data.quantity?.toLocaleString() ?? '-'} PCS
            </p>
          </div>
          <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
            <p className="text-xs text-[#8696a0] mb-1">Annual Qty</p>
            <p className="font-medium text-[#e9edef] text-sm">
              {data.annualQuantity?.toLocaleString() ?? '-'} PCS
            </p>
          </div>
        </div>

        {/* Category */}
        {data.finishingType && (
          <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
            <p className="text-xs text-[#8696a0] mb-1">Category</p>
            <p className="font-medium text-[#e9edef] text-sm">{data.finishingType}</p>
          </div>
        )}

        {/* Missing Fields */}
        {!data.isComplete && data.missingFields && data.missingFields.length > 0 && (
          <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-3">
            <p className="text-xs text-yellow-500 font-medium mb-2">Missing Information:</p>
            <ul className="text-sm text-yellow-400 space-y-1">
              {data.missingFields.map((field, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                  {field}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function DimensionItem({ label, value }: { label: string; value?: number }) {
  return (
    <div className="bg-[#202c33] rounded px-2 py-1.5 text-center border border-[#374045]">
      <span className="text-xs text-[#8696a0]">{label}: </span>
      <span className="font-semibold text-[#e9edef]">{value ?? '-'}</span>
    </div>
  );
}
