'use client';

import { FileText, Download, Package, Grid, Layers, IndianRupee } from 'lucide-react';
import type { QuotationCardDto } from '@/types';
import { getQuotationPdfUrl } from '@/lib/api';

interface QuotationCardProps {
  data: QuotationCardDto;
}

export function QuotationCard({ data }: QuotationCardProps) {
  const currencySymbol = data.currencySymbol || '\u20B9';

  const handleDownload = () => {
    if (data.draftId) {
      window.open(getQuotationPdfUrl(data.draftId), '_blank');
    }
  };

  return (
    <div className="rounded-lg overflow-hidden border border-[#374045] bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#005c4b] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white min-w-0">
            <FileText className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold truncate">Quotation</span>
          </div>
          <span className="text-green-200 text-sm font-mono flex-shrink-0">{data.quotationNumber}</span>
        </div>
        {data.jobName && (
          <p className="text-green-200 text-sm mt-1 truncate">{data.jobName}</p>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Production Details */}
        <div className="grid grid-cols-3 gap-2">
          <DetailItem icon={Layers} label="Sheet Size" value={data.sheetSize || '-'} />
          <DetailItem icon={Grid} label="UPS" value={data.ups.toString()} />
          <DetailItem icon={Package} label="Sheets" value={data.requiredSheets.toLocaleString()} />
        </div>

        {/* Cost Breakdown */}
        {data.costBreakdown && (
          <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
            <p className="text-xs font-medium text-[#8696a0] mb-2">Cost Breakdown (per 1000)</p>
            <div className="space-y-1.5 text-sm">
              <CostRow label="Board Cost" amount={data.costBreakdown.boardCost} symbol={currencySymbol} />
              <CostRow label="Other Material" amount={data.costBreakdown.otherMaterialCost} symbol={currencySymbol} />
              <CostRow label="Conversion" amount={data.costBreakdown.conversionCost} symbol={currencySymbol} />
              <CostRow label="Profit" amount={data.costBreakdown.profit} symbol={currencySymbol} />
              <CostRow label="Freight" amount={data.costBreakdown.freightCost} symbol={currencySymbol} />
              <div className="border-t border-[#374045] pt-1.5 mt-1.5">
                <CostRow
                  label="Total (per 1000)"
                  amount={data.costBreakdown.totalCostPer1000}
                  symbol={currencySymbol}
                  bold
                />
              </div>
            </div>
          </div>
        )}

        {/* Pricing Summary */}
        <div className="bg-[#005c4b]/20 rounded-lg p-4 border border-[#005c4b]/30">
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Quantity</p>
              <p className="font-semibold text-[#e9edef] truncate">{data.quantity.toLocaleString()} PCS</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Unit Cost</p>
              <p className="font-semibold text-[#e9edef] truncate">{currencySymbol} {data.unitCost.toFixed(4)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Cost per 1000</p>
              <p className="font-semibold text-[#e9edef] truncate">{currencySymbol} {data.costPer1000.toLocaleString()}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Grand Total</p>
              <p className="font-bold text-lg text-[#00a884] truncate">
                {currencySymbol} {data.grandTotal.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Download Button */}
        {data.draftId && (
          <button
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#06cf9c] text-white py-2.5 px-4 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Download PDF Quotation</span>
          </button>
        )}
      </div>
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#202c33] rounded-lg p-2 text-center border border-[#374045] min-w-0">
      <Icon className="w-4 h-4 text-[#8696a0] mx-auto mb-1" />
      <p className="text-xs text-[#8696a0] truncate">{label}</p>
      <p className="font-semibold text-[#e9edef] text-sm truncate">{value}</p>
    </div>
  );
}

function CostRow({
  label,
  amount,
  symbol,
  bold = false,
}: {
  label: string;
  amount: number;
  symbol: string;
  bold?: boolean;
}) {
  return (
    <div className="flex justify-between gap-2">
      <span className={`text-[#8696a0] truncate ${bold ? 'font-medium text-[#e9edef]' : ''}`}>{label}</span>
      <span className={`text-[#e9edef] flex-shrink-0 ${bold ? 'font-semibold' : ''}`}>
        {symbol} {amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
    </div>
  );
}
