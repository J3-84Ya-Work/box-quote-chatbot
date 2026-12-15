'use client';

import { FileText, Download, Loader2, Layers, Grid, Package } from 'lucide-react';

interface CostingSummaryData {
  Type?: string;
  CustomerDetails?: {
    CustomerName?: string;
    JobName?: string;
    SheetSize?: string;
    OrderQuantity?: number;
    Ups?: number;
    RequiredSheets?: number;
  };
  CostStructurePer1000?: {
    BoardCost?: number;
    OtherMaterialCost?: number;
    ConversionCost?: number;
    Profit?: number;
    ProfitPercentage?: number;
    FreightCost?: number;
    TotalCostPer1000?: number;
  };
  BookingID?: string | number;
  Status?: string;
}

interface CostingSummaryCardProps {
  data: CostingSummaryData;
  bookingId?: string | number;
  onDownloadPdf?: (bookingId: string | number) => void;
  isDownloading?: boolean;
}

export function CostingSummaryCard({ data, bookingId, onDownloadPdf, isDownloading }: CostingSummaryCardProps) {
  const customer = data.CustomerDetails || {};
  const costs = data.CostStructurePer1000 || {};

  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return '-';
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatInt = (num?: number) => {
    if (num === undefined || num === null) return '-';
    return num.toLocaleString('en-IN');
  };

  const profitPercentage = costs.ProfitPercentage ?? 0;
  const isNegativeProfit = profitPercentage < 0;

  return (
    <div className="rounded-lg overflow-hidden border border-[#374045] bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#005c4b] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white min-w-0">
            <FileText className="w-5 h-5 flex-shrink-0" />
            <span className="font-semibold truncate">Costing Summary</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30 flex-shrink-0">
            BEST PLAN
          </span>
        </div>
        {customer.JobName && (
          <p className="text-green-200 text-sm mt-1 truncate">{customer.JobName}</p>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Production Details */}
        <div className="grid grid-cols-3 gap-2">
          <DetailItem icon={Layers} label="Sheet Size" value={customer.SheetSize || '-'} />
          <DetailItem icon={Grid} label="UPS" value={formatInt(customer.Ups)} />
          <DetailItem icon={Package} label="Sheets" value={formatInt(customer.RequiredSheets)} />
        </div>

        {/* Cost Breakdown */}
        <div className="bg-[#202c33] rounded-lg p-3 border border-[#374045]">
          <p className="text-xs font-medium text-[#8696a0] mb-2">Cost Breakdown (per 1000)</p>
          <div className="space-y-1.5 text-sm">
            <CostRow label="Board Cost" amount={costs.BoardCost} />
            <CostRow label="Other Material" amount={costs.OtherMaterialCost} />
            <CostRow label="Conversion" amount={costs.ConversionCost} />
            <CostRow
              label={`Profit${profitPercentage ? ` (${profitPercentage.toFixed(1)}%)` : ''}`}
              amount={costs.Profit}
              isProfit
              isNegative={isNegativeProfit}
            />
            {(costs.FreightCost !== undefined && costs.FreightCost > 0) && (
              <CostRow label="Freight" amount={costs.FreightCost} />
            )}
            <div className="border-t border-[#374045] pt-1.5 mt-1.5">
              <CostRow label="Total (per 1000)" amount={costs.TotalCostPer1000} bold />
            </div>
          </div>
        </div>

        {/* Customer & Quantity Info */}
        <div className="bg-[#005c4b]/20 rounded-lg p-4 border border-[#005c4b]/30">
          <div className="grid grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Customer</p>
              <p className="font-semibold text-[#e9edef] truncate">{customer.CustomerName || 'Customer'}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#8696a0]">Order Quantity</p>
              <p className="font-semibold text-[#e9edef] truncate">{formatInt(customer.OrderQuantity)} PCS</p>
            </div>
          </div>
        </div>

        {/* Total Cost Highlight */}
        <div className="bg-[#00a884]/10 rounded-lg p-3 border border-[#00a884]/30 flex justify-between items-center">
          <span className="text-[#00a884] text-sm font-semibold">TOTAL COST / 1,000</span>
          <span className="text-[#00a884] text-lg font-bold">₹ {formatNumber(costs.TotalCostPer1000)}</span>
        </div>

        {/* Download Button */}
        {(bookingId || data.BookingID) && onDownloadPdf && (
          <button
            onClick={() => onDownloadPdf(bookingId || data.BookingID!)}
            disabled={isDownloading}
            className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#06cf9c] text-white py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
            ) : (
              <Download className="w-4 h-4 flex-shrink-0" />
            )}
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
  bold = false,
  isProfit = false,
  isNegative = false,
}: {
  label: string;
  amount?: number;
  bold?: boolean;
  isProfit?: boolean;
  isNegative?: boolean;
}) {
  const formatAmount = (num?: number) => {
    if (num === undefined || num === null) return '-';
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="flex justify-between gap-2">
      <span className={`truncate ${bold ? 'font-medium text-[#e9edef]' : 'text-[#8696a0]'}`}>
        {label}
      </span>
      <span className={`flex-shrink-0 ${
        bold ? 'font-semibold text-[#e9edef]' :
        isProfit ? (isNegative ? 'text-red-400' : 'text-[#00a884]') :
        'text-[#e9edef]'
      }`}>
        ₹ {formatAmount(amount)}
      </span>
    </div>
  );
}
