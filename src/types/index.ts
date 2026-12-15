// ============================================
// API TYPES
// ============================================

export interface CreateSessionRequest {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
}

export interface SendMessageRequest {
  sessionGuid: string;
  message: string;
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface SessionDto {
  sessionId: number;
  sessionGuid: string;
  customerName?: string;
  customerEmail?: string;
  companyName?: string;
  conversationState: string;
  messageCount: number;
  isActive: boolean;
  createdAt: string;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  messages: MessageDto[];
  // Token usage totals
  totalInputTokens?: number;
  totalOutputTokens?: number;
  totalTokens?: number;
  estimatedCostUsd?: number;
}

export interface MessageDto {
  messageId: number;
  messageText?: string;
  messageType: MessageType;
  senderType: SenderType;
  structuredData?: any;
  sentAt: string;
  processingTimeMs?: number;
  bookingId?: string;
  suggestedActions?: string[];
  // Token usage for this message
  inputTokens?: number;
  outputTokens?: number;
  tokenUsage?: TokenUsageDto;
}

export type MessageType =
  | 'Text'
  | 'SpecificationCard'
  | 'QuotationCard'
  | 'CostingSummary'
  | 'OptionsCard'
  | 'DimensionsInput'
  | 'FileUpload'
  | 'SystemInfo'
  | 'Error'
  | 'MissingFieldsCard'
  | 'RequiredParametersCard'
  | 'SelectionCard'
  | 'ApiListCard';

export type SenderType = 'User' | 'Bot';

export interface TokenUsageDto {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  sessionInputTokens: number;
  sessionOutputTokens: number;
  sessionTotalTokens: number;
  sessionEstimatedCostUsd: number;
}

export interface BotResponse {
  text: string;
  messageType: MessageType;
  structuredData?: any;
  newState: string;
  suggestedActions: string[];
  bookingId?: string;
  tokenUsage?: TokenUsageDto;
}

export interface SessionListResponse {
  sessions: SessionDto[];
  totalCount: number;
  page: number;
  pageSize: number;
}

// ============================================
// CARD TYPES
// ============================================

export interface SpecificationCardDto {
  contentType?: string;
  boxStyle?: string;
  length?: number;
  width?: number;
  height?: number;
  openFlap?: number;
  pastingFlap?: number;
  bottomFlap?: number;
  bottomFlapPer?: number;
  tongHeight?: number;
  flapHeight?: number;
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
  missingFields: string[];
  isComplete: boolean;
}

export interface QuotationCardDto {
  quotationNumber?: string;
  jobName?: string;
  customerName?: string;
  quantity: number;
  unitCost: number;
  costPer1000: number;
  grandTotal: number;
  currencySymbol?: string;
  sheetSize?: string;
  ups: number;
  requiredSheets: number;
  costBreakdown?: CostBreakdownDto;
  draftId?: number;
  pdfDownloadUrl?: string;
}

export interface CostBreakdownDto {
  boardCost: number;
  otherMaterialCost: number;
  conversionCost: number;
  profit: number;
  freightCost: number;
  totalCostPer1000: number;
}

// Option item from API
export interface OptionItem {
  id: string;
  label: string;
  description?: string;
}

// Missing field with options from API
export interface MissingFieldWithOptions {
  fieldName: string;
  fieldKey: string;
  options?: OptionItem[];
}

export interface MissingFieldsData {
  // Support both old (string[]) and new (MissingFieldWithOptions[]) format
  missingFields: (string | MissingFieldWithOptions)[];
  availableOptions?: Record<string, OptionItem[]>;
  currentSpecs?: SpecificationCardDto;
}

export interface RequiredParametersData {
  requiredFields: MissingFieldWithOptions[];
  availableOptions?: {
    contentTypes?: OptionItem[];
    productionUnits?: OptionItem[];
    categories?: OptionItem[];
  };
}

// ============================================
// CONVERSATION STATE
// ============================================

export type ConversationState =
  | 'Greeting'
  | 'CollectingSpecs'
  | 'AskingMissingInfo'
  | 'ConfirmingSpecs'
  | 'ProcessingChanges'
  | 'GeneratingQuote'
  | 'QuoteDelivered'
  | 'Completed'
  | 'Abandoned';

// ============================================
// SIGNALR TYPES
// ============================================

export interface SignalRMessage {
  userMessage: MessageDto;
  botResponse: BotResponse;
}

export interface TypingIndicator {
  sessionGuid: string;
  isTyping: boolean;
  sender: string;
}

export interface BotProcessingIndicator {
  sessionGuid: string;
  isProcessing: boolean;
}
