import { AIAgent } from '@/lib/agent';
import { FileHandler } from '@/lib/file-handler';
import { getThemeById } from '@/lib/themes';
import { CoreMessage } from 'ai';
import { NextRequest } from 'next/server';

const fileHandler = new FileHandler({ maxFileSize: 10 * 1024 * 1024 }); // 10MB limit

export async function POST(req: NextRequest) {
  try {
    // Parse FormData
    const formData = await req.formData();
    const messagesJson = formData.get('messages') as string;
    const themeId = formData.get('themeId') as string || 'general';
    const fileCount = parseInt(formData.get('fileCount') as string || '0');
    
    if (!messagesJson) {
      return new Response('Invalid request: messages are required', { 
        status: 400 
      });
    }

    const messages = JSON.parse(messagesJson) as CoreMessage[];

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

    // Process uploaded files
    const processedFiles = [];
    for (let i = 0; i < fileCount; i++) {
      const file = formData.get(`file-${i}`) as File;
      if (file) {
        try {
          const processed = await fileHandler.processFile(file);
          processedFiles.push(processed);
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          // Continue with other files
        }
      }
    }

    // Enhance the last user message with file context
    if (processedFiles.length > 0 && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'user') {
        const fileContext = fileHandler.formatFileContext(processedFiles);
        lastMessage.content += fileContext;

        // If using a vision model and have images, format accordingly
        const model = process.env.AI_MODEL || 'gpt-4-turbo-preview';
        if (fileHandler.supportsVision(model)) {
          // For vision models, we could structure the message differently
          // This is a simplified version - actual implementation would depend on the AI SDK
          const imageFiles = processedFiles.filter(f => f.type.startsWith('image/'));
          if (imageFiles.length > 0) {
            // Note: This is a conceptual example. The actual implementation
            // would depend on how your AI SDK handles multimodal inputs
            console.log('Vision model detected with image files:', imageFiles.map(f => f.name));
          }
        }
      }
    }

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

// Increase the body size limit for file uploads (default is 4MB)
export const runtime = 'nodejs';
export const maxDuration = 60; // Maximum function duration in seconds 