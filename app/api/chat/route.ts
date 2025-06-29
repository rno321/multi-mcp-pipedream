import { getMCPAgent } from '@/lib/agent-mcp';
import { CoreMessage } from 'ai';

// Use MCP-enabled agent singleton
const agent = getMCPAgent();

export async function POST(req: Request) {
  try {
    // Parse JSON request
    const { messages } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid request: messages array is required', { 
        status: 400 
      });
    }

    // Debug: Check if MCP tools are loaded
    const tools = await agent.getTools();
    const toolNames = await agent.getToolNames();
    console.log('[Chat API] Available MCP tools:', tools.length);
    console.log('[Chat API] Processing message with', messages.length, 'messages');

    // Check if the last user message might trigger tool use
    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    if (lastUserMessage && lastUserMessage.content) {
      console.log('[Chat API] Last user message preview:', lastUserMessage.content.substring(0, 100));
    }

    // Use MCP-enabled streaming response
    const result = await agent.streamResponseWithMCP(messages as CoreMessage[]);
    
    // Log that streaming has started
    console.log('[Chat API] Streaming response started');
    
    // Return the streaming response
    return result.toDataStreamResponse({
      headers: {
        'X-MCP-Tools-Count': tools.length.toString(),
      }
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const statusCode = error instanceof Error && error.message.includes('API key') ? 401 : 500;
    
    return new Response(JSON.stringify({ 
      error: 'Failed to process chat request',
      details: errorMessage 
    }), { 
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Cleanup MCP connections on process exit
if (typeof process !== 'undefined') {
  process.on('SIGINT', async () => {
    await agent.close();
    process.exit(0);
  });
  
  process.on('SIGTERM', async () => {
    await agent.close();
    process.exit(0);
  });
}

// Increase the body size limit for file uploads (default is 4MB)
export const runtime = 'nodejs';
export const maxDuration = 60; // Maximum function duration in seconds 