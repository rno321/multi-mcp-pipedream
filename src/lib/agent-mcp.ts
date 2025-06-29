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

  constructor(config: MCPAgentConfig = {}) {
    super({
      ...config,
      systemPrompt: config.systemPrompt || 
        'You are a helpful AI assistant with access to MCP tools. Use the available tools when appropriate to provide accurate information and complete tasks.',
    });
    
    this.mcpManager = new MCPManager(config.mcpConfigPath);
    
    if (config.autoInitialize) {
      this.initialize().catch(console.error);
    }
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      await this.mcpManager.initialize();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize MCP agent:', error);
      throw error;
    }
  }

  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  async getTools(): Promise<CoreTool[]> {
    await this.ensureInitialized();
    return this.mcpManager.getToolsArray();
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
    
    const result = await streamText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      tools,
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    });

    return result;
  }

  async close() {
    await this.mcpManager.close();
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