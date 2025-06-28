import { CoreMessage, CoreTool, generateText, streamText } from 'ai';
import { z } from 'zod';
import { AIAgent, AgentConfig } from './agent';

// Example tools that the agent can use
const weatherTool: CoreTool = {
  name: 'get_weather',
  description: 'Get the current weather for a location',
  parameters: z.object({
    location: z.string().describe('The city and country, e.g., "London, UK"'),
    unit: z.enum(['celsius', 'fahrenheit']).optional().describe('Temperature unit'),
  }),
};

const calculatorTool: CoreTool = {
  name: 'calculator',
  description: 'Perform mathematical calculations',
  parameters: z.object({
    expression: z.string().describe('Mathematical expression to evaluate'),
  }),
};

const searchTool: CoreTool = {
  name: 'search',
  description: 'Search the web for information',
  parameters: z.object({
    query: z.string().describe('Search query'),
    limit: z.number().optional().default(5).describe('Number of results to return'),
  }),
};

export class AIAgentWithTools extends AIAgent {
  private tools: CoreTool[] = [];

  constructor(config: AgentConfig = {}) {
    super({
      ...config,
      systemPrompt: config.systemPrompt || 
        'You are a helpful AI assistant with access to tools. Use tools when appropriate to provide accurate information.',
    });
    
    // Initialize with default tools
    this.tools = [weatherTool, calculatorTool, searchTool];
  }

  addTool(tool: CoreTool) {
    this.tools.push(tool);
  }

  removeTool(toolName: string) {
    this.tools = this.tools.filter(tool => tool.name !== toolName);
  }

  getTools() {
    return [...this.tools];
  }

  async generateResponseWithTools(messages: CoreMessage[]) {
    const model = this.getModel();
    
    const result = await generateText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      tools: this.tools,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
      // Tool execution handler
      async onToolCall({ toolCall }) {
        // Here you would implement actual tool execution
        // For demo purposes, we'll return mock results
        switch (toolCall.toolName) {
          case 'get_weather':
            return {
              result: `The weather in ${toolCall.args.location} is sunny, 22°C`,
            };
          case 'calculator':
            try {
              // Simple eval for demo - in production use a proper math parser
              const result = eval(toolCall.args.expression);
              return { result: `${toolCall.args.expression} = ${result}` };
            } catch (error) {
              return { result: 'Invalid mathematical expression' };
            }
          case 'search':
            return {
              result: `Found ${toolCall.args.limit} results for "${toolCall.args.query}": [Mock search results]`,
            };
          default:
            return { result: 'Tool not implemented' };
        }
      },
    });

    return result.text;
  }

  async streamResponseWithTools(messages: CoreMessage[]) {
    const model = this.getModel();
    
    const result = await streamText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      tools: this.tools,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
      // Tool execution handler for streaming
      async onToolCall({ toolCall }) {
        switch (toolCall.toolName) {
          case 'get_weather':
            return {
              result: `The weather in ${toolCall.args.location} is sunny, 22°C`,
            };
          case 'calculator':
            try {
              const result = eval(toolCall.args.expression);
              return { result: `${toolCall.args.expression} = ${result}` };
            } catch (error) {
              return { result: 'Invalid mathematical expression' };
            }
          case 'search':
            return {
              result: `Found ${toolCall.args.limit} results for "${toolCall.args.query}": [Mock search results]`,
            };
          default:
            return { result: 'Tool not implemented' };
        }
      },
    });

    return result;
  }
}

// Example usage:
/*
const agent = new AIAgentWithTools({
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
});

// Add a custom tool
agent.addTool({
  name: 'send_email',
  description: 'Send an email',
  parameters: z.object({
    to: z.string().email(),
    subject: z.string(),
    body: z.string(),
  }),
});

// Use the agent
const response = await agent.generateResponseWithTools([
  { role: 'user', content: 'What\'s the weather in London?' }
]);
*/ 