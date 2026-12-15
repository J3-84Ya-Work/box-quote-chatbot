import axios from 'axios';
import { demoAdapter } from './demo';
import type {
  CreateSessionRequest,
  SendMessageRequest,
  SessionDto,
  SessionListResponse,
  MessageDto,
  BotResponse,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/chat`,
  adapter: demoAdapter,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================
// SESSION ENDPOINTS
// ============================================

export async function createSession(request: CreateSessionRequest = {}): Promise<SessionDto> {
  const response = await api.post<SessionDto>('/sessions', request);
  return response.data;
}

export async function getSession(sessionGuid: string): Promise<SessionDto> {
  const response = await api.get<SessionDto>(`/sessions/${sessionGuid}`);
  return response.data;
}

export async function getSessions(page = 1, pageSize = 20): Promise<SessionListResponse> {
  const response = await api.get<SessionListResponse>('/sessions', {
    params: { page, pageSize },
  });
  return response.data;
}

// ============================================
// MESSAGE ENDPOINTS
// ============================================

export interface SendMessageResponse {
  userMessage: MessageDto;
  botResponse: BotResponse;
}

export async function sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
  const response = await api.post<SendMessageResponse>('/messages', request);
  return response.data;
}

export async function getMessages(sessionGuid: string, limit = 50): Promise<MessageDto[]> {
  const response = await api.get<MessageDto[]>(`/sessions/${sessionGuid}/messages`, {
    params: { limit },
  });
  return response.data;
}

// ============================================
// FILE UPLOAD ENDPOINTS
// ============================================

export interface FileUploadResponse {
  success: boolean;
  fileName: string;
  fileType: string;
  extractedCharacters: number;
  userMessage: MessageDto;
  botResponse: BotResponse;
}

export async function uploadFile(file: File, sessionGuid: string): Promise<FileUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('sessionGuid', sessionGuid);

  const response = await api.post<FileUploadResponse>(
    '/upload',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
}

export async function getSupportedFileTypes(): Promise<{ supportedTypes: string[]; displayText: string; maxSizeMB: number }> {
  const response = await api.get('/upload/supported-types');
  return response.data;
}

// ============================================
// QUOTATION ENDPOINTS
// ============================================

export function getQuotationPdfUrl(draftId: number): string {
  return `${API_BASE_URL}/api/chat/quotations/${draftId}/pdf`;
}

// ============================================
// HEALTH CHECK
// ============================================

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await api.get('/health');
    return response.data?.status === 'healthy';
  } catch {
    return false;
  }
}

export default api;
