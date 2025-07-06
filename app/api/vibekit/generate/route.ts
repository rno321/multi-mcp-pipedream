import { NextRequest, NextResponse } from 'next/server';
import { createVibeKitClient, VibeKitPresets } from '../../../../src/lib/vibekit-client.js';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      prompt,
      mode = 'code',
      agentType = 'codex',
      language,
      history,
      context,
      files,
      streaming = false
    } = body;

    // Validate required fields
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Get API key based on agent type
    let apiKey: string | undefined;
    switch (agentType) {
      case 'codex':
        apiKey = process.env.OPENAI_API_KEY;
        break;
      case 'claude-code':
        apiKey = process.env.ANTHROPIC_API_KEY;
        break;
      case 'gemini-cli':
        apiKey = process.env.GEMINI_API_KEY;
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid agent type' },
          { status: 400 }
        );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: `API key not configured for ${agentType}` },
        { status: 500 }
      );
    }

    // Create VibeKit client
    const client = createVibeKitClient(
      VibeKitPresets[agentType as keyof typeof VibeKitPresets](
        apiKey,
        process.env.E2B_API_KEY
      )
    );

    // Handle streaming vs non-streaming requests
    if (streaming) {
      // For streaming, we'll use Server-Sent Events
      const encoder = new TextEncoder();
      
      const stream = new ReadableStream({
        async start(controller) {
          try {
            await client.generateCodeStream(
              {
                prompt,
                mode,
                language,
                history,
                context,
                files
              },
              {
                onUpdate: (update) => {
                  const data = `data: ${JSON.stringify({ type: 'update', data: update })}\n\n`;
                  controller.enqueue(encoder.encode(data));
                },
                onError: (error) => {
                  const data = `data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`;
                  controller.enqueue(encoder.encode(data));
                  controller.close();
                },
                onComplete: (result) => {
                  const data = `data: ${JSON.stringify({ type: 'complete', result })}\n\n`;
                  controller.enqueue(encoder.encode(data));
                  controller.close();
                }
              }
            );
          } catch (error) {
            const data = `data: ${JSON.stringify({ 
              type: 'error', 
              error: error instanceof Error ? error.message : 'Unknown error' 
            })}\n\n`;
            controller.enqueue(encoder.encode(data));
            controller.close();
          }
        }
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      // Non-streaming request
      const result = await client.generateCode({
        prompt,
        mode,
        language,
        history,
        context,
        files
      });

      return NextResponse.json({
        success: true,
        result
      });
    }

  } catch (error) {
    console.error('VibeKit API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'VibeKit API endpoint',
    usage: 'POST to this endpoint with your generation request',
    supportedAgents: ['codex', 'claude-code', 'gemini-cli'],
    requiredFields: ['prompt'],
    optionalFields: [
      'mode (code|ask)',
      'agentType',
      'language',
      'history',
      'context',
      'files',
      'streaming'
    ]
  });
} 