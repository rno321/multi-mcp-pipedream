import { AIAgent } from '@/lib/agent';
import { CoreMessage } from 'ai';

// Create and initialize agent with MCP support
let agentInitialized = false;
const agent = new AIAgent({
  provider: process.env.AI_PROVIDER as 'openai' | 'anthropic' || 'openai',
  model: process.env.AI_MODEL || 'gpt-4-turbo-preview',
  temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.AI_MAX_TOKENS || '1000'),
  systemPrompt: process.env.AI_SYSTEM_PROMPT || undefined,
  enableMCP: process.env.ENABLE_MCP === 'true',
  mcpConfigPath: process.env.MCP_CONFIG_PATH || './mcp/config.json',
});

// Initialize agent once on first request
async function ensureAgentInitialized() {
  if (!agentInitialized) {
    await agent.initialize();
    agentInitialized = true;
    console.log('AI Agent initialized with MCP support:', agent.getConfig().enableMCP);
  }
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json() as { messages: CoreMessage[] };

    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid request: messages array is required', { 
        status: 400 
      });
    }

    // Ensure agent is initialized
    await ensureAgentInitialized();

    // Use streaming response
    const result = await agent.streamResponse(messages);
    
    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    
    if (error instanceof Error) {
      return new Response(`Error: ${error.message}`, { 
        status: 500 
      });
    }
    
    return new Response('Internal server error', { 
      status: 500 
    });
  }
} 