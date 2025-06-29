import { CoreMessage, generateText, streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';

export type AIProvider = 'openai' | 'anthropic';

export interface AgentConfig {
  provider?: AIProvider;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

const DEFAULT_CONFIG: Required<AgentConfig> = {
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
  temperature: 0.7,
  maxTokens: 1000,
  systemPrompt: 'You are a helpful AI assistant. You provide clear, accurate, and helpful responses.'
};

export class AIAgent {
  private config: Required<AgentConfig>;

  constructor(config: AgentConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  private getModel() {
    const { provider, model } = this.config;
    
    switch (provider) {
      case 'openai':
        return openai(model);
      case 'anthropic':
        return anthropic(model);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  async generateResponse(messages: CoreMessage[]) {
    const model = this.getModel();
    
    const { text } = await generateText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    });

    return text;
  }

  async streamResponse(messages: CoreMessage[]) {
    const model = this.getModel();
    
    const result = await streamText({
      model,
      messages: [
        { role: 'system', content: this.config.systemPrompt },
        ...messages
      ],
      temperature: this.config.temperature,
      maxTokens: this.config.maxTokens,
    });

    return result;
  }

  updateConfig(config: Partial<AgentConfig>) {
    this.config = { ...this.config, ...config };
  }

  getConfig(): Required<AgentConfig> {
    return { ...this.config };
  }
} 