'use client';

import React, { useState, useRef } from 'react';

interface GenerateCodeRequest {
  prompt: string;
  mode: 'code' | 'ask';
  agentType: 'codex' | 'claude-code' | 'gemini-cli';
  language?: string;
  streaming?: boolean;
}

interface GenerateCodeResponse {
  code?: string;
  answer?: string;
  files?: Array<{
    path: string;
    content: string;
  }>;
  metadata?: {
    executionTime: number;
    tokensUsed: number;
    sandboxId: string;
  };
}

export default function VibeKitDemo() {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'code' | 'ask'>('code');
  const [agentType, setAgentType] = useState<'codex' | 'claude-code' | 'gemini-cli'>('codex');
  const [language, setLanguage] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateCodeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [streamingLogs, setStreamingLogs] = useState<string[]>([]);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setStreamingLogs([]);

    // Create abort controller for cancellation
    abortControllerRef.current = new AbortController();

    try {
      const requestBody: GenerateCodeRequest = {
        prompt,
        mode,
        agentType,
        streaming,
        ...(language && { language }),
      };

      if (streaming) {
        await handleStreamingRequest(requestBody);
      } else {
        await handleNonStreamingRequest(requestBody);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Request was cancelled');
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleNonStreamingRequest = async (requestBody: GenerateCodeRequest) => {
    const response = await fetch('/api/vibekit/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: abortControllerRef.current?.signal,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    setResult(data.result);
  };

  const handleStreamingRequest = async (requestBody: GenerateCodeRequest) => {
    const response = await fetch('/api/vibekit/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: abortControllerRef.current?.signal,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const eventData = JSON.parse(line.slice(6));
              
              switch (eventData.type) {
                case 'update':
                  setStreamingLogs(prev => [...prev, `Update: ${JSON.stringify(eventData.data)}`]);
                  break;
                case 'error':
                  throw new Error(eventData.error);
                case 'complete':
                  setResult(eventData.result);
                  setStreamingLogs(prev => [...prev, 'Generation completed!']);
                  break;
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', parseError);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const examples = [
    {
      name: 'Todo App',
      prompt: 'Create a React todo application with add, delete, and toggle functionality using TypeScript and Tailwind CSS',
      mode: 'code' as const,
      language: 'typescript'
    },
    {
      name: 'API Endpoint',
      prompt: 'Create an Express.js API endpoint for user authentication with JWT tokens',
      mode: 'code' as const,
      language: 'javascript'
    },
    {
      name: 'Code Question',
      prompt: 'How do I implement pagination in a React component?',
      mode: 'ask' as const,
      language: ''
    },
    {
      name: 'Database Schema',
      prompt: 'Create a PostgreSQL schema for an e-commerce application with users, products, and orders',
      mode: 'code' as const,
      language: 'sql'
    }
  ];

  const loadExample = (example: typeof examples[0]) => {
    setPrompt(example.prompt);
    setMode(example.mode);
    setLanguage(example.language);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          VibeKit Code Generation Demo
        </h1>
        
        {/* Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'code' | 'ask')}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="code">Code Generation</option>
              <option value="ask">Question & Answer</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Agent Type
            </label>
            <select
              value={agentType}
              onChange={(e) => setAgentType(e.target.value as any)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="codex">OpenAI Codex</option>
              <option value="claude-code">Claude Code</option>
              <option value="gemini-cli">Gemini CLI</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language (optional)
            </label>
            <input
              type="text"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="e.g., typescript, python"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Streaming toggle */}
        <div className="mb-6">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={streaming}
              onChange={(e) => setStreaming(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Enable streaming (real-time updates)
            </span>
          </label>
        </div>

        {/* Examples */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Quick Examples
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {examples.map((example, index) => (
              <button
                key={index}
                onClick={() => loadExample(example)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded transition-colors"
                disabled={loading}
              >
                {example.name}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt here... e.g., 'Create a React component for a user profile card'"
            className="w-full h-32 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>

        {/* Action buttons */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-md font-medium transition-colors"
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
          
          {loading && (
            <button
              onClick={handleCancel}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Error display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800">
              <strong>Error:</strong> {error}
            </p>
          </div>
        )}

        {/* Streaming logs */}
        {streaming && streamingLogs.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Streaming Updates
            </h3>
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-40 overflow-y-auto">
              {streamingLogs.map((log, index) => (
                <div key={index} className="text-sm text-gray-600 mb-1">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-800">Results</h3>
            
            {/* Metadata */}
            {result.metadata && (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <h4 className="font-medium text-gray-700 mb-2">Metadata</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Execution Time:</span>
                    <span className="ml-2 font-medium">{result.metadata.executionTime}ms</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Tokens Used:</span>
                    <span className="ml-2 font-medium">{result.metadata.tokensUsed}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Sandbox ID:</span>
                    <span className="ml-2 font-medium text-xs">{result.metadata.sandboxId}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Code result */}
            {result.code && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Generated Code</h4>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-md overflow-x-auto text-sm">
                  <code>{result.code}</code>
                </pre>
              </div>
            )}

            {/* Answer result */}
            {result.answer && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Answer</h4>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <p className="text-gray-800 whitespace-pre-wrap">{result.answer}</p>
                </div>
              </div>
            )}

            {/* Files */}
            {result.files && result.files.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Generated Files</h4>
                <div className="space-y-4">
                  {result.files.map((file, index) => (
                    <div key={index} className="border border-gray-200 rounded-md">
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <span className="font-medium text-gray-700">{file.path}</span>
                      </div>
                      <pre className="bg-white p-4 overflow-x-auto text-sm">
                        <code>{file.content}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 