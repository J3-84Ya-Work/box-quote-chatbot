'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, X, FileText, FileSpreadsheet, File } from 'lucide-react';

interface MessageInputProps {
  onSend: (message: string) => void;
  onTyping?: (isTyping: boolean) => void;
  onFileUpload?: (file: File) => Promise<void>;
  disabled?: boolean;
  isSending?: boolean;
  isUploading?: boolean;
  suggestedActions?: string[];
  /** Externally set text (from option selections) - appends to current input */
  externalText?: string;
  /** Called after external text is consumed */
  onExternalTextConsumed?: () => void;
}

// Supported file types
const SUPPORTED_EXTENSIONS = ['pdf', 'xlsx', 'xls', 'csv', 'txt'];
const ACCEPTED_FILE_TYPES = '.pdf,.xlsx,.xls,.csv,.txt';
const MAX_FILE_SIZE_MB = 10;

function getFileIcon(fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf':
      return FileText;
    case 'xlsx':
    case 'xls':
    case 'csv':
      return FileSpreadsheet;
    default:
      return File;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MessageInput({
  onSend,
  onTyping,
  onFileUpload,
  disabled = false,
  isSending = false,
  isUploading = false,
  suggestedActions = [],
  externalText,
  onExternalTextConsumed,
}: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle external text (from option selections in MissingFieldsCard)
  useEffect(() => {
    if (externalText) {
      setMessage((prev) => {
        // Append to existing text with newline separator if there's already text
        const newText = prev.trim() ? `${prev.trim()}\n${externalText}` : externalText;
        return newText;
      });
      onExternalTextConsumed?.();
      // Focus the input
      textareaRef.current?.focus();
    }
  }, [externalText, onExternalTextConsumed]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [message]);

  // Handle typing indicator
  const handleTyping = () => {
    onTyping?.(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      onTyping?.(false);
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled && !isSending && !isUploading) {
      onSend(message.trim());
      setMessage('');
      onTyping?.(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestedAction = (action: string) => {
    if (!disabled && !isSending && !isUploading) {
      onSend(action);
    }
  };

  // File handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);

    if (!file) return;

    // Validate file extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !SUPPORTED_EXTENSIONS.includes(ext)) {
      setFileError(`Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`);
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFileError(`File too large. Maximum size: ${MAX_FILE_SIZE_MB}MB`);
      return;
    }

    setSelectedFile(file);
  };

  const handleFileUpload = async () => {
    if (!selectedFile || !onFileUpload) return;

    try {
      await onFileUpload(selectedFile);
      setSelectedFile(null);
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch {
      setFileError('Failed to upload file. Please try again.');
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isDisabled = disabled || isSending || isUploading;

  return (
    <div className="border-t border-[#222d35] bg-[#202c33] flex flex-col overflow-hidden">
      {/* File Error Message */}
      {fileError && (
        <div className="px-4 pt-2 flex items-center gap-2">
          <span className="text-sm text-red-400">{fileError}</span>
          <button
            onClick={() => setFileError(null)}
            className="text-red-400 hover:text-red-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selected File Preview */}
      {selectedFile && (
        <div className="px-4 pt-3 pb-1">
          <div className="flex items-center gap-3 bg-[#2a3942] rounded-lg p-3">
            {(() => {
              const FileIcon = getFileIcon(selectedFile.name);
              return <FileIcon className="w-8 h-8 text-[#00a884]" />;
            })()}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#e9edef] truncate">{selectedFile.name}</p>
              <p className="text-xs text-[#8696a0]">{formatFileSize(selectedFile.size)}</p>
            </div>
            {isUploading ? (
              <Loader2 className="w-5 h-5 text-[#00a884] animate-spin" />
            ) : (
              <>
                <button
                  onClick={handleFileUpload}
                  disabled={isDisabled}
                  className="px-3 py-1.5 text-sm bg-[#00a884] text-white rounded-lg hover:bg-[#00957a] transition-colors disabled:opacity-50"
                >
                  Upload
                </button>
                <button
                  onClick={handleClearFile}
                  disabled={isDisabled}
                  className="p-1 text-[#8696a0] hover:text-[#e9edef] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Suggested Actions */}
      {suggestedActions.length > 0 && !selectedFile && (
        <div className="px-4 pt-3 pb-1 flex flex-wrap gap-2 max-h-20 overflow-y-auto">
          {suggestedActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleSuggestedAction(action)}
              disabled={isDisabled}
              className="px-3 py-1.5 text-sm bg-[#00a884]/15 text-[#00a884] border border-[#00a884]/30 rounded-full hover:bg-[#00a884]/25 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {action}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 flex items-end gap-2 flex-shrink-0">
        {/* File Input (hidden) */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleFileSelect}
          className="hidden"
          disabled={isDisabled}
        />

        {/* Attachment Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isDisabled}
          className="p-2 text-[#8696a0] hover:text-[#e9edef] rounded-full hover:bg-[#2a3942] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Attach file (PDF, Excel, CSV, TXT)"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            onKeyDown={handleKeyDown}
            placeholder={selectedFile ? "Add a message (optional)..." : "Type your message or attach a file..."}
            disabled={isDisabled}
            rows={1}
            className="w-full px-4 py-2.5 bg-[#2a3942] text-[#e9edef] placeholder-[#8696a0] rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-[#00a884] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ maxHeight: '120px' }}
          />
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!message.trim() || isDisabled}
          className="p-2.5 bg-[#00a884] text-white rounded-full hover:bg-[#00957a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#00a884]"
        >
          {isSending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>
    </div>
  );
}
