import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { messages, themeId } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid request: messages array is required', { 
        status: 400 
      });
    }

    const endpoint = process.env.CHAT_HISTORY_ENDPOINT;
    
    if (!endpoint) {
      return new Response('Chat history endpoint not configured', { 
        status: 500 
      });
    }

    // Format chat history as a string
    const chatHistory = messages.map(msg => {
      const timestamp = new Date(msg.createdAt || Date.now()).toLocaleString();
      const role = msg.role === 'user' ? 'User' : 'Assistant';
      return `[${timestamp}] ${role}: ${msg.content}`;
    }).join('\n\n');

    // Add metadata
    const metadata = {
      timestamp: new Date().toISOString(),
      messageCount: messages.length,
      theme: themeId || 'general',
    };

    const fullExport = `Chat History Export
===================
Theme: ${metadata.theme}
Exported at: ${metadata.timestamp}
Total messages: ${metadata.messageCount}
===================

${chatHistory}`;

    // Send to external endpoint as JSON with query_text field
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add any required authentication headers here
        // 'Authorization': `Bearer ${process.env.API_KEY}`,
      },
      body: JSON.stringify({
        query_text: fullExport
      }),
    });

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    // Handle response - it might be JSON or text
    let result;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      result = await response.json();
    } else {
      result = await response.text();
    }
    
    return Response.json({ 
      success: true, 
      message: 'Chat history sent successfully',
      result,
    });
  } catch (error) {
    console.error('Send chat history error:', error);
    
    if (error instanceof Error) {
      return new Response(`Error: ${error.message}`, { 
        status: 500 
      });
    }
    
    return new Response('Failed to send chat history', { 
      status: 500 
    });
  }
} 