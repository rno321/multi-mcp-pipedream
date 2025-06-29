'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect, useState } from 'react';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop } = useChat({
    api: '/api/chat',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    }).format(date);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      // Here you would normally handle file uploads with the message
      if (selectedFiles.length > 0) {
        // For now, just log the files - in a real app, you'd upload them
        console.log('Files to upload:', selectedFiles);
      }
      handleSubmit(e);
      setSelectedFiles([]);
    }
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

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">AI Assistant</h1>
          <div className="header-info">
            <span className="status-indicator">
              <span className={`status-dot ${isLoading ? 'active' : ''}`}></span>
              {isLoading ? 'AI is thinking...' : 'Ready'}
            </span>
          </div>
        </div>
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
                <h2>Welcome! 👋</h2>
                <p>I'm your AI assistant powered by Vercel AI SDK.</p>
                <p>Ask me anything or start a conversation!</p>
                <div className="suggestions">
                  <p>Try asking:</p>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      const event = {
                        preventDefault: () => {},
                      } as React.FormEvent;
                      handleInputChange({ target: { value: 'What can you help me with?' } } as any);
                      setTimeout(() => handleSubmit(event), 100);
                    }}
                  >
                    What can you help me with?
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      const event = {
                        preventDefault: () => {},
                      } as React.FormEvent;
                      handleInputChange({ target: { value: 'Tell me a fun fact' } } as any);
                      setTimeout(() => handleSubmit(event), 100);
                    }}
                  >
                    Tell me a fun fact
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      const event = {
                        preventDefault: () => {},
                      } as React.FormEvent;
                      handleInputChange({ target: { value: 'Help me write code' } } as any);
                      setTimeout(() => handleSubmit(event), 100);
                    }}
                  >
                    Help me write code
                  </button>
                </div>
              </div>
            )}
            
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`message-wrapper ${message.role}`}
              >
                <div className="message-header">
                  <span className="message-role">
                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                  </span>
                  <span className="message-time">
                    {formatTime(new Date(message.createdAt || Date.now()))}
                  </span>
                </div>
                <div className={`message ${message.role}`}>
                  {message.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message-wrapper assistant">
                <div className="message-header">
                  <span className="message-role">AI Assistant</span>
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
                placeholder="Type your message..."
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
                    onClick={stop}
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
            <span className="keyboard-shortcut">Drop files or click 📎 to attach</span>
          </div>
        </div>
      </main>
    </div>
  );
} 