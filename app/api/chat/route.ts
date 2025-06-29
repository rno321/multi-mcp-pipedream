import { AIAgent } from '@/lib/agent';
import { getThemeById } from '@/lib/themes';
import { CoreMessage } from 'ai';

export async function POST(req: Request) {
  try {
    // Parse JSON request
    const { messages, themeId = 'general' } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid request: messages array is required', { 
        status: 400 
      });
    }

    // Get theme-specific system prompt
    const theme = getThemeById(themeId);

    // Create agent with theme-specific configuration
    const agent = new AIAgent({
      provider: process.env.AI_PROVIDER as 'openai' | 'anthropic' || 'openai',
      model: process.env.AI_MODEL || 'gpt-4-turbo-preview',
      temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
      maxTokens: parseInt(process.env.AI_MAX_TOKENS || '1000'),
      systemPrompt: theme.systemPrompt,
    });

    // Use streaming response
    const result = await agent.streamResponse(messages as CoreMessage[]);
    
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