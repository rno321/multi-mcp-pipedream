'use client';

import { useChat, Message } from 'ai/react';
import { useRef, useEffect, useState } from 'react';
import { MessageContent } from '@/components/MessageContent';

export default function Chat() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [mcpTools, setMcpTools] = useState<string[]>([]);
  const [showTools, setShowTools] = useState(false);
  const [mcpInitStatus, setMcpInitStatus] = useState<any>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading, setInput, error } = useChat({
    api: '/api/chat',
    onFinish: (message) => {
      // Clear files after successful message
      setSelectedFiles([]);
      console.log('[Frontend] Message finished:', {
        role: message.role,
        hasContent: !!message.content,
        toolInvocationsCount: message.toolInvocations?.length || 0,
      });
    },
    maxToolRoundtrips: 5, // Allow up to 5 tool calls per message
    streamMode: 'stream-data', // Use the stream-data mode for better tool support
    onResponse: (response) => {
      console.log('[Frontend] Chat response received:', response.status);
      const toolsCount = response.headers.get('X-MCP-Tools-Count');
      if (toolsCount) {
        console.log('[Frontend] MCP tools available:', toolsCount);
      }
    },
    onError: (error) => {
      console.error('[Frontend] Chat error:', error);
    },
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch available MCP tools on mount
  useEffect(() => {
    console.log('[Frontend] Fetching MCP tools...');
    fetch('/api/mcp-tools')
      .then(res => res.json())
      .then(data => {
        console.log('[Frontend] MCP tools response:', data);
        if (data.tools && data.tools.length > 0) {
          setMcpTools(data.tools);
          setMcpInitStatus(data.initializationStatus);
          console.log(`[Frontend] Loaded ${data.count} MCP tools from ${data.servers?.length || 0} servers`);
          console.log('[Frontend] Initialization status:', data.initializationStatus);
          
          // Log server details
          if (data.toolsByServer) {
            Object.entries(data.toolsByServer).forEach(([server, tools]) => {
              console.log(`[Frontend] Server ${server}: ${(tools as string[]).length} tools`);
            });
          }
        } else if (data.error) {
          console.error('[Frontend] MCP tools error:', data.message);
          setMcpInitStatus({ initialized: false, error: data.message });
        }
      })
      .catch(err => {
        console.error('[Frontend] Failed to fetch MCP tools:', err);
        setMcpInitStatus({ initialized: false, error: err.message });
      });
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Debug: Log messages when they update
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      console.log('[Frontend] New message:', {
        role: lastMessage.role,
        content: lastMessage.content?.substring(0, 100) + '...',
        toolInvocations: lastMessage.toolInvocations,
      });
    }
  }, [messages]);

  // Display error if present
  useEffect(() => {
    if (error) {
      console.error('[Frontend] Chat error state:', error);
    }
  }, [error]);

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

    // Submit
    handleSubmit(e);
    
    // Clear files after submission
    setSelectedFiles([]);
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
          {mcpTools.length > 0 && (
            <button 
              className="tools-toggle"
              onClick={() => setShowTools(!showTools)}
              title={`${mcpTools.length} MCP tools available`}
            >
              🛠️ {mcpTools.length} tools
            </button>
          )}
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
                
                {/* MCP Initialization Status */}
                {mcpInitStatus && (
                  <div className="mcp-init-status" style={{
                    marginTop: '20px',
                    padding: '15px',
                    backgroundColor: mcpInitStatus.initialized ? '#f0f9ff' : '#fef2f2',
                    borderRadius: '8px',
                    border: `1px solid ${mcpInitStatus.initialized ? '#3b82f6' : '#ef4444'}`
                  }}>
                    <h4 style={{ margin: '0 0 10px 0', color: mcpInitStatus.initialized ? '#1e40af' : '#991b1b' }}>
                      MCP Tools Status {mcpInitStatus.initialized ? '✅' : '⚠️'}
                    </h4>
                    {mcpInitStatus.initialized ? (
                      <>
                        <p style={{ margin: '5px 0', fontSize: '14px' }}>
                          Successfully initialized {Object.keys(mcpInitStatus.servers || {}).length} MCP servers
                        </p>
                        {mcpInitStatus.servers && (
                          <ul style={{ margin: '10px 0', paddingLeft: '20px', fontSize: '13px' }}>
                            {Object.entries(mcpInitStatus.servers).map(([name, status]: [string, any]) => (
                              <li key={name} style={{ margin: '3px 0' }}>
                                <strong>{name}:</strong> {status.status === 'success' ? 
                                  `✅ ${status.toolCount} tools` : 
                                  `❌ ${status.error || 'Failed'}`
                                }
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <p style={{ margin: '5px 0', fontSize: '14px', color: '#991b1b' }}>
                        {mcpInitStatus.error || 'MCP tools not initialized'}
                      </p>
                    )}
                  </div>
                )}
                
                <div className="suggestions">
                  <p>Try asking:</p>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('What can you help me with?');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    What can you help me with?
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('Tell me a fun fact');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    Tell me a fun fact
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('Help me write code');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    Help me write code
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('Send an email using Gmail');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    Send an email using Gmail
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('List all Gmail labels in my account');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    List Gmail labels
                  </button>
                  <button 
                    className="suggestion-chip"
                    onClick={() => {
                      setInput('Create a new spreadsheet with sample data');
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }, 100);
                    }}
                  >
                    Create a spreadsheet
                  </button>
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
                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                  </span>
                  <span className="message-time">
                    {formatTime(new Date(message.createdAt || Date.now()))}
                  </span>
                </div>
                <div className={`message ${message.role}`}>
                  <MessageContent 
                    content={message.content} 
                    toolInvocations={message.toolInvocations}
                  />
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
          
          {/* Error display */}
          {error && (
            <div className="error-message" style={{
              margin: '10px 20px',
              padding: '12px 16px',
              backgroundColor: '#fee',
              border: '1px solid #fcc',
              borderRadius: '8px',
              color: '#c00',
              fontSize: '14px'
            }}>
              <strong>Error:</strong> {error.message || 'An error occurred while processing your request.'}
            </div>
          )}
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

      {showTools && mcpTools.length > 0 && (
        <div className="mcp-tools-panel">
          <h3>Available MCP Tools:</h3>
          <div className="tools-grid">
            {mcpTools.map((tool, index) => (
              <div key={index} className="tool-item" title={tool}>
                <span className="tool-name">{tool.split(':')[1] || tool}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 