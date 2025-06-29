import { CoreMessage, CoreTool, generateText, streamText } from 'ai';
import { AIAgent, AgentConfig } from './agent';
import { MCPManager } from './mcp-manager';

export interface MCPAgentConfig extends AgentConfig {
  mcpConfigPath?: string;
  autoInitialize?: boolean;
}

export class MCPAgent extends AIAgent {
  private mcpManager: MCPManager;
  private initialized: boolean = false;
  private initializationPromise: Promise<void> | null = null;

  constructor(config: MCPAgentConfig = {}) {
    super({
      ...config,
      systemPrompt: config.systemPrompt || 
        `You are a helpful AI assistant with access to MCP tools. Use the available tools when appropriate to provide accurate information and complete tasks.

IMPORTANT: After using any tools, you MUST continue with a natural language response that:
1. Explains what action was taken
2. Summarizes the results
3. Provides any additional helpful information
4. Answers the user's original question

Never end your response immediately after a tool call. Always provide a complete, helpful response.`,
    });
    
    this.mcpManager = new MCPManager(config.mcpConfigPath);
    
    if (config.autoInitialize) {
      this.initialize().catch(console.error);
    }
  }

  async initialize() {
    // If already initialized, return immediately
    if (this.initialized) return;
    
    // If initialization is in progress, wait for it to complete
    if (this.initializationPromise) {
      return this.initializationPromise;
    }
    
    // Start initialization and store the promise
    this.initializationPromise = this._doInitialize();
    
    try {
      await this.initializationPromise;
    } finally {
      // Clear the promise after completion (success or failure)
      this.initializationPromise = null;
    }
  }

  private async _doInitialize() {
    try {
      await this.mcpManager.initialize();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize MCP agent:', error);
      throw error;
    }
  }

  async ensureInitialized() {
    if (!this.initialized && !this.initializationPromise) {
      await this.initialize();
    } else if (this.initializationPromise) {
      await this.initializationPromise;
    }
  }

  async getTools(): Promise<CoreTool[]> {
    await this.ensureInitialized();
    return this.mcpManager.getToolsArray();
  }

  async getToolNames(): Promise<string[]> {
    await this.ensureInitialized();
    const toolsWithNames = this.mcpManager.getToolsWithNames();
    return toolsWithNames.map(({ name }) => name);
  }

  async generateResponseWithMCP(messages: CoreMessage[]) {
    await this.ensureInitialized();
    
    const model = this.getModel();
    const tools = await this.getTools();
    
    const result = await generateText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      tools,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    });

    return result.text;
  }

  async streamResponseWithMCP(messages: CoreMessage[]) {
    await this.ensureInitialized();
    
    const model = this.getModel();
    const tools = await this.getTools();
    
    // Log available tools for debugging
    console.log(`[MCPAgent] Streaming with ${tools.length} available tools`);
    
    const result = await streamText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      tools,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
      toolChoice: 'auto', // Allow the model to decide when to use tools
      maxSteps: 5, // Allow up to 5 steps (tool calls + responses)
      onChunk: ({ chunk }) => {
        // Log tool calls for debugging
        if (chunk.type === 'tool-call') {
          console.log('[MCPAgent] Tool call:', chunk.toolName, chunk.args);
        }
      },
      onStepFinish: ({ text, toolCalls, toolResults, finishReason, usage }) => {
        console.log('[MCPAgent] Step finished:', {
          hasText: !!text,
          toolCallsCount: toolCalls?.length || 0,
          toolResultsCount: toolResults?.length || 0,
          finishReason,
        });
      },
    });

    return result;
  }

  async close() {
    await this.mcpManager.close();
  }

  getInitializationStatus() {
    return this.mcpManager.getInitializationStatus();
  }
}

// Singleton instance for the application
let mcpAgentInstance: MCPAgent | null = null;

export function getMCPAgent(config?: MCPAgentConfig): MCPAgent {
  if (!mcpAgentInstance) {
    mcpAgentInstance = new MCPAgent({
      provider: process.env.AI_PROVIDER as 'openai' | 'anthropic' || 'openai',
      model: process.env.AI_MODEL || 'gpt-4-turbo-preview',
      temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
      maxTokens: parseInt(process.env.AI_MAX_TOKENS || '1000'),
      systemPrompt: process.env.AI_SYSTEM_PROMPT || undefined,
      autoInitialize: true,
      ...config,
    });
  }
  return mcpAgentInstance;
} 