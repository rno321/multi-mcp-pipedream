'use client';

import { Message } from 'ai';
import { useRef, useEffect, useState } from 'react';
import { themes, getThemeById, Theme } from '@/lib/themes';

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<Theme>(themes[0]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      createdAt: new Date(),
    };

    // Add user message to chat
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Create FormData to send files and message
      const formData = new FormData();
      formData.append('messages', JSON.stringify([...messages, userMessage]));
      formData.append('themeId', selectedTheme.id);
      
      // Append files if any
      selectedFiles.forEach((file, index) => {
        formData.append(`file-${index}`, file);
      });
      formData.append('fileCount', selectedFiles.length.toString());

      // Send request with files
      const response = await fetch('/api/chat', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        createdAt: new Date(),
      };

      // Add empty assistant message
      setMessages(prev => [...prev, assistantMessage]);

      if (reader) {
        let done = false;
        let accumulatedContent = '';

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;

          if (value) {
            const chunk = decoder.decode(value);
            // Parse streaming data (Vercel AI SDK format)
            const lines = chunk.split('\n');
            
            for (const line of lines) {
              if (line.startsWith('0:')) {
                // Extract the content from the streaming format
                try {
                  const content = line.slice(2).trim();
                  if (content) {
                    accumulatedContent += content;
                    // Update the last message with accumulated content
                    setMessages(prev => {
                      const newMessages = [...prev];
                      const lastMessage = newMessages[newMessages.length - 1];
                      if (lastMessage && lastMessage.role === 'assistant') {
                        lastMessage.content = accumulatedContent;
                      }
                      return newMessages;
                    });
                  }
                } catch (error) {
                  console.error('Error parsing stream:', error);
                }
              }
            }
          }
        }
      }

      // Clear selected files after successful upload
      setSelectedFiles([]);
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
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

  const stop = () => {
    // Implement stop functionality if needed
    setIsLoading(false);
  };

  const handleThemeChange = (themeId: string) => {
    const theme = getThemeById(themeId);
    setSelectedTheme(theme);
    // Clear messages when switching themes
    if (messages.length > 0) {
      const confirmSwitch = window.confirm('Switching themes will clear the current conversation. Continue?');
      if (confirmSwitch) {
        setMessages([]);
      } else {
        // Revert the select dropdown
        const select = document.getElementById('theme-select') as HTMLSelectElement;
        if (select) select.value = selectedTheme.id;
        return;
      }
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
                <h2>Welcome! {selectedTheme.emoji}</h2>
                <p>I'm your {selectedTheme.name} powered by Vercel AI SDK.</p>
                <p>How can I assist you today?</p>
                <div className="suggestions">
                  <p>Try asking:</p>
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
            
            {messages.map((message, index) => (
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
                  {message.content}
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
          
          <form onSubmit={handleSubmit} className="input-form">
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
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask your ${selectedTheme.name.toLowerCase()}...`}
                className="input-field"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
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