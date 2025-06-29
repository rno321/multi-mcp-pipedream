'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect, useState } from 'react';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, setInput } = useChat({
    api: '/api/chat',
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachments(Array.from(files));
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!input.trim() && attachments.length === 0) return;

    let messageContent = input;
    
    // Handle file attachments
    if (attachments.length > 0) {
      setIsUploading(true);
      
      try {
        const fileDescriptions = attachments.map(file => `[File: ${file.name} (${formatFileSize(file.size)})]`).join(', ');
        messageContent = input ? `${input}\n\nAttached files: ${fileDescriptions}` : `Attached files: ${fileDescriptions}`;
        
        // For now, we'll just add file descriptions to the message
        // In a real implementation, you'd upload these files and process them
      } catch (error) {
        console.error('Error handling files:', error);
      } finally {
        setIsUploading(false);
      }
    }

    // Clear attachments after sending
    setAttachments([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // Update input and submit
    setInput(messageContent);
    
    // Use setTimeout to ensure input is updated before submitting
    setTimeout(() => {
      handleSubmit(e);
    }, 0);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container">
      <h1 className="title">Vercel AI Agent</h1>
      <p className="subtitle">Chat with an AI assistant powered by Vercel AI SDK</p>
      
      <div className="chat-container">
        <div className="messages">
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
              Start a conversation by typing a message below
            </div>
          )}
          
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.role}`}
            >
              {message.content}
            </div>
          ))}
          
          {isLoading && (
            <div className="message assistant">
              <div className="loading"></div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleFormSubmit} className="input-form">
          {attachments.length > 0 && (
            <div className="attachments-preview">
              {attachments.map((file, index) => (
                <div key={index} className="attachment-item">
                  <span className="attachment-name">{file.name}</span>
                  <span className="attachment-size">({formatFileSize(file.size)})</span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    className="remove-attachment"
                    aria-label="Remove attachment"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="input-row">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Type your message..."
              className="input-field"
              disabled={isLoading || isUploading}
            />
            
            <input
              ref={fileInputRef}
              type="file"
              id="file-upload"
              onChange={handleFileChange}
              multiple
              className="file-input"
              accept=".txt,.pdf,.doc,.docx,.xls,.xlsx,.csv,.json,.xml,.jpg,.jpeg,.png,.gif,.mp3,.mp4,.wav"
            />
            
            <label htmlFor="file-upload" className="file-upload-button" title="Attach files">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
              </svg>
            </label>
            
            <button
              type="submit"
              disabled={isLoading || isUploading || (!input.trim() && attachments.length === 0)}
              className="send-button"
            >
              {isLoading || isUploading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 