import { streamText } from 'ai';
import { createStreamableValue } from 'ai/rsc';

export async function GET() {
  // Create a simple test response that simulates tool calls
  const stream = createStreamableValue();

  // Simulate streaming response with tool calls
  (async () => {
    // First, simulate a tool call
    stream.append({
      type: 'tool-call',
      toolCallId: 'test-call-1',
      toolName: 'Gmail:GMAIL-SEND-EMAIL',
      args: {
        to: ['test@example.com'],
        subject: 'Test Email',
        body: 'This is a test email',
        bodyType: 'plaintext'
      }
    });

    // Wait a bit to simulate execution
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Then simulate tool result
    stream.append({
      type: 'tool-result',
      toolCallId: 'test-call-1',
      toolName: 'Gmail:GMAIL-SEND-EMAIL',
      result: {
        success: true,
        data: {
          id: '12345',
          threadId: 'thread-123'
        }
      }
    });

    // Finally, add text response
    stream.append({
      type: 'text',
      text: 'I\'ve successfully sent the email to test@example.com with the subject "Test Email".'
    });

    stream.done();
  })();

  return new Response(JSON.stringify({
    message: 'Test tool call simulation',
    info: 'This endpoint simulates a tool call for testing the UI'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
} 