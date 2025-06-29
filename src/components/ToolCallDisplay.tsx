'use client';

interface ToolCall {
  toolCallId: string;
  toolName: string;
  args: any;
}

interface ToolCallDisplayProps {
  toolCall: ToolCall;
  isComplete?: boolean;
}

export function ToolCallDisplay({ toolCall, isComplete = false }: ToolCallDisplayProps) {
  // Extract server and tool name from the namespaced tool name
  const [server, toolName] = toolCall.toolName.split(':');
  
  return (
    <div className="tool-call-container">
      <div className="tool-call-header">
        <div className="tool-call-icon">
          {isComplete ? '✅' : '⚙️'}
        </div>
        <div className="tool-call-info">
          <span className="tool-call-name">
            <strong>{server}</strong>: {toolName || toolCall.toolName}
          </span>
          <span className="tool-call-status">
            {isComplete ? 'Completed' : 'Executing...'}
          </span>
        </div>
      </div>
      
      {/* Show arguments if available */}
      {toolCall.args && Object.keys(toolCall.args).length > 0 && (
        <details className="tool-call-details">
          <summary>Parameters</summary>
          <pre className="tool-call-args">
            {JSON.stringify(toolCall.args, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
} 