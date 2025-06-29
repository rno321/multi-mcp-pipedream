import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';

// Simple test tool that just returns a greeting
const testTool = {
  description: 'Get a greeting message',
  parameters: z.object({
    name: z.string().describe('Name to greet'),
  }),
  execute: async ({ name }: { name: string }) => {
    console.log('[Test Tool] Executing with name:', name);
    return `Hello, ${name}! This is a test tool response.`;
  },
};

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    
    console.log('[Test Continuation] Starting stream with test tool');
    
    const result = await streamText({
      model: openai('gpt-4-turbo-preview'),
      messages,
      tools: {
        greet: testTool,
      },
      toolChoice: 'auto',
      maxSteps: 3,
      onStepFinish: ({ text, toolCalls, toolResults, finishReason }) => {
        console.log('[Test Continuation] Step finished:', {
          hasText: !!text,
          toolCallsCount: toolCalls?.length || 0,
          toolResultsCount: toolResults?.length || 0,
          finishReason,
        });
      },
    });
    
    return result.toDataStreamResponse();
  } catch (error) {
    console.error('[Test Continuation] Error:', error);
    return new Response(JSON.stringify({ error: 'Test failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 