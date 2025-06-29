'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect, useState } from 'react';
import { themes, getThemeById, Theme } from '@/lib/themes';
import { MessageContent } from '@/components/MessageContent';

export default function Chat() {
  const [selectedTheme, setSelectedTheme] = useState<Theme>(themes[0]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading, setInput } = useChat({
    api: '/api/chat',
    body: {
      themeId: selectedTheme.id,
    },
    onFinish: () => {
      // Clear files after successful message
      setSelectedFiles([]);
    },
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Update CSS variables for theme colors
  useEffect(() => {
    document.documentElement.style.setProperty('--theme-color', selectedTheme.color);
  }, [selectedTheme]);

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    }).format(date);
  };

  // Custom submit handler that includes files
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // If we have files, append file info to the message
    let enhancedInput = input;
    if (selectedFiles.length > 0) {
      const fileInfo = selectedFiles.map(f => `[File: ${f.name} (${(f.size / 1024).toFixed(1)}KB)]`).join(', ');
      enhancedInput = `${input}\n\n${fileInfo}`;
      
      // Note: In a real implementation, you would upload files to a server
      // and include URLs or file IDs in the message
      console.log('Files to upload:', selectedFiles);
    }

    // Temporarily set the enhanced input
    const originalInput = input;
    handleInputChange({ target: { value: enhancedInput } } as any);
    
    // Submit with enhanced input
    setTimeout(() => {
      handleSubmit(e);
      // Clear files after submission
      setSelectedFiles([]);
      // Reset to original input if needed
      if (selectedFiles.length > 0) {
        setInput(originalInput);
      }
    }, 0);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleThemeChange = (themeId: string) => {
    const theme = getThemeById(themeId);
    setSelectedTheme(theme);
    // Note: messages will persist across theme changes with useChat
  };

  const exportChatHistory = async () => {
    if (messages.length === 0) {
      setExportStatus({ type: 'error', message: 'No messages to send' });
      setTimeout(() => setExportStatus(null), 3000);
      return;
    }

    setIsExporting(true);
    setExportStatus(null);

    try {
      const response = await fetch('/api/export-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          themeId: selectedTheme.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to send chat history');
      }

      const result = await response.json();
      setExportStatus({ type: 'success', message: result.message || 'Chat history sent successfully!' });
      setTimeout(() => setExportStatus(null), 5000);
    } catch (error) {
      console.error('Send error:', error);
      setExportStatus({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Failed to send chat history' 
      });
      setTimeout(() => setExportStatus(null), 5000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="app-title">
              <span className="theme-emoji">{selectedTheme.emoji}</span>
              {selectedTheme.name}
            </h1>
          </div>
          <div className="header-right">
            <select
              id="theme-select"
              value={selectedTheme.id}
              onChange={(e) => handleThemeChange(e.target.value)}
              className="theme-select"
            >
              {themes.map(theme => (
                <option key={theme.id} value={theme.id}>
                  {theme.emoji} {theme.name}
                </option>
              ))}
            </select>
            <button
              onClick={exportChatHistory}
              disabled={isExporting || messages.length === 0}
              className="export-button"
              title="Send chat history"
            >
              {isExporting ? (
                <>
                  <svg className="export-icon spinning" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M21 3v6h-6M3 21v-6h6M21 3l-9 9M3 21l9-9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Sending...
                </>
              ) : (
                <>
                  <svg className="export-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Send
                </>
              )}
            </button>
            <span className="status-indicator">
              <span className={`status-dot ${isLoading ? 'active' : ''}`}></span>
              {isLoading ? 'AI is thinking...' : 'Ready'}
            </span>
          </div>
        </div>
        {exportStatus && (
          <div className={`export-status ${exportStatus.type}`}>
            {exportStatus.type === 'success' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 6L9 17l-5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2"/>
                <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2"/>
              </svg>
            )}
            <span>{exportStatus.message}</span>
          </div>
        )}
      </header>

      <main className="chat-main">
        <div 
          className={`messages-container ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isDragging && (
            <div className="drag-overlay">
              <div className="drag-content">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <p>Drop files here to upload</p>
              </div>
            </div>
          )}
          
          <div className="messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <h2>Welcome! {selectedTheme.emoji}</h2>
                <p>I'm your {selectedTheme.name} assistant.</p>
                <p>I'll help you clarify your request before sending it to an expert who can provide detailed answers.</p>
                <p>Start by telling me what you need help with, and I'll ask clarifying questions to ensure we capture all the necessary details.</p>
                <div className="suggestions">
                  <p>Try starting with:</p>
                  {selectedTheme.suggestedQuestions.map((question, index) => (
                    <button 
                      key={index}
                      className="suggestion-chip"
                      onClick={() => {
                        setInput(question);
                        setTimeout(() => {
                          const form = document.querySelector('form');
                          form?.requestSubmit();
                        }, 100);
                      }}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-wrapper ${message.role}`}
              >
                <div className="message-header">
                  <span className="message-role">
                    {message.role === 'user' ? 'You' : selectedTheme.name}
                  </span>
                  <span className="message-time">
                    {formatTime(new Date(message.createdAt || Date.now()))}
                  </span>
                </div>
                <div className={`message ${message.role}`}>
                  <MessageContent content={message.content} />
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message-wrapper assistant">
                <div className="message-header">
                  <span className="message-role">{selectedTheme.name}</span>
                  <span className="message-time">{formatTime(new Date())}</span>
                </div>
                <div className="message assistant typing">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="input-container">
          {selectedFiles.length > 0 && (
            <div className="files-preview">
              {selectedFiles.map((file, index) => (
                <div key={index} className="file-chip">
                  <span className="file-icon">📎</span>
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{formatFileSize(file.size)}</span>
                  <button
                    onClick={() => removeFile(index)}
                    className="file-remove"
                    type="button"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <form onSubmit={handleFormSubmit} className="input-form">
            <div className="input-wrapper">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                multiple
                className="file-input-hidden"
                id="file-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="attach-button"
                title="Attach files"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder={`Tell me what you need help with...`}
                className="input-field"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleFormSubmit(e);
                  }
                }}
              />
              
              <div className="input-actions">
                {isLoading ? (
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="stop-button"
                    title="Stop generating"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="6" width="12" height="12" rx="2"/>
                    </svg>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="send-button"
                    title="Send message"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </form>
          <div className="input-info">
            <span className="char-count">{input.length} / 4000</span>
            <span className="keyboard-shortcut">
              {selectedFiles.length > 0 
                ? `${selectedFiles.length} file(s) attached` 
                : 'Drop files or click 📎 to attach'}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
} 