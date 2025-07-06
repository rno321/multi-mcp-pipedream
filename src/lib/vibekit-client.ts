import { VibeKit, VibeConfig } from "@vibe-kit/sdk";

export interface VibeKitClientOptions {
  agent: {
    type: "codex" | "claude-code" | "gemini-cli" | "opencode";
    model: {
      apiKey: string;
      modelName?: string;
    };
  };
  environment?: {
    e2b?: {
      apiKey: string;
    };
    daytona?: {
      apiKey: string;
    };
  };
  github?: {
    token: string;
    repository: string;
  };
  observability?: {
    enabled: boolean;
    tracing?: boolean;
    metrics?: boolean;
  };
}

export interface GenerateCodeRequest {
  prompt: string;
  mode: "code" | "ask";
  history?: Array<{
    role: "user" | "assistant" | "system";
    content: string;
  }>;
  language?: string;
  context?: string;
  files?: Array<{
    path: string;
    content: string;
  }>;
}

export interface GenerateCodeResponse {
  code?: string;
  answer?: string;
  files?: Array<{
    path: string;
    content: string;
  }>;
  metadata?: {
    executionTime: number;
    tokensUsed: number;
    sandboxId: string;
  };
}

export interface StreamCallback {
  onUpdate?: (update: any) => void;
  onError?: (error: Error) => void;
  onComplete?: (result: GenerateCodeResponse) => void;
}

export class VibeKitClient {
  private vibeKit: VibeKit;
  private config: VibeConfig;

  constructor(options: VibeKitClientOptions) {
    this.config = this.buildConfig(options);
    this.vibeKit = new VibeKit(this.config);
  }

  private buildConfig(options: VibeKitClientOptions): VibeConfig {
    const config: VibeConfig = {
      agent: {
        type: options.agent.type,
        model: {
          apiKey: options.agent.model.apiKey,
          ...(options.agent.model.modelName && { modelName: options.agent.model.modelName }),
        },
      },
    };

    // Add environment configuration if provided
    if (options.environment) {
      config.environment = {};
      
      if (options.environment.e2b) {
        config.environment.e2b = {
          apiKey: options.environment.e2b.apiKey,
        };
      }
      
      if (options.environment.daytona) {
        config.environment.daytona = {
          apiKey: options.environment.daytona.apiKey,
        };
      }
    }

    // Add GitHub configuration if provided
    if (options.github) {
      config.github = {
        token: options.github.token,
        repository: options.github.repository,
      };
    }

    return config;
  }

  /**
   * Generate code or get answers from the VibeKit sandbox
   */
  async generateCode(request: GenerateCodeRequest): Promise<GenerateCodeResponse> {
    try {
      const result = await this.vibeKit.generateCode({
        prompt: request.prompt,
        mode: request.mode,
        ...(request.history && { history: request.history }),
        ...(request.language && { language: request.language }),
        ...(request.context && { context: request.context }),
        ...(request.files && { files: request.files }),
      });

      return this.formatResponse(result);
    } catch (error) {
      throw new Error(`VibeKit generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate code with streaming support
   */
  async generateCodeStream(
    request: GenerateCodeRequest,
    callbacks: StreamCallback
  ): Promise<GenerateCodeResponse> {
    try {
      const result = await this.vibeKit.generateCode({
        prompt: request.prompt,
        mode: request.mode,
        ...(request.history && { history: request.history }),
        ...(request.language && { language: request.language }),
        ...(request.context && { context: request.context }),
        ...(request.files && { files: request.files }),
        callbacks: {
          onUpdate: callbacks.onUpdate,
          onError: callbacks.onError,
        },
      });

      const response = this.formatResponse(result);
      callbacks.onComplete?.(response);
      return response;
    } catch (error) {
      const err = new Error(`VibeKit streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      callbacks.onError?.(err);
      throw err;
    }
  }

  /**
   * Execute a command in the sandbox
   */
  async executeCommand(command: string): Promise<any> {
    try {
      return await this.vibeKit.executeCommand(command);
    } catch (error) {
      throw new Error(`Command execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a pull request with generated code
   */
  async createPullRequest(title: string, description: string, branch?: string): Promise<any> {
    try {
      return await this.vibeKit.createPullRequest(title, description, branch);
    } catch (error) {
      throw new Error(`Pull request creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Push code to a specific branch
   */
  async pushToBranch(branch: string, commitMessage: string): Promise<any> {
    try {
      return await this.vibeKit.pushToBranch(branch, commitMessage);
    } catch (error) {
      throw new Error(`Push to branch failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Run tests in the sandbox
   */
  async runTests(testCommand?: string): Promise<any> {
    try {
      return await this.vibeKit.runTests(testCommand);
    } catch (error) {
      throw new Error(`Test execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a todo list application
   */
  async createTodoApp(customizations?: {
    styling?: string;
    features?: string[];
    framework?: string;
  }): Promise<GenerateCodeResponse> {
    const basePrompt = "Create a todo list application";
    let prompt = basePrompt;

    if (customizations) {
      const additions: string[] = [];
      
      if (customizations.framework) {
        additions.push(`using ${customizations.framework}`);
      }
      
      if (customizations.features && customizations.features.length > 0) {
        additions.push(`with features: ${customizations.features.join(', ')}`);
      }
      
      if (customizations.styling) {
        additions.push(`styled with ${customizations.styling}`);
      }

      if (additions.length > 0) {
        prompt = `${basePrompt} ${additions.join(' and ')}`;
      }
    }

    const history = customizations?.framework ? [{
      role: "user" as const,
      content: `Use ${customizations.framework} for the implementation`
    }] : undefined;

    return this.generateCode({
      prompt,
      mode: "code",
      history,
      language: customizations?.framework === "react" ? "typescript" : "javascript",
    });
  }

  /**
   * Ask a question about code
   */
  async askQuestion(question: string, codeContext?: string): Promise<GenerateCodeResponse> {
    let prompt = question;
    
    if (codeContext) {
      prompt = `Given this code:\n\n\`\`\`\n${codeContext}\n\`\`\`\n\nQuestion: ${question}`;
    }

    return this.generateCode({
      prompt,
      mode: "ask",
    });
  }

  /**
   * Debug code
   */
  async debugCode(code: string, error?: string): Promise<GenerateCodeResponse> {
    let prompt = `Debug this code and fix any issues:\n\n\`\`\`\n${code}\n\`\`\``;
    
    if (error) {
      prompt += `\n\nError encountered: ${error}`;
    }

    return this.generateCode({
      prompt,
      mode: "code",
    });
  }

  /**
   * Refactor code
   */
  async refactorCode(
    code: string, 
    instructions: string,
    language?: string
  ): Promise<GenerateCodeResponse> {
    const prompt = `Refactor this code according to the following instructions: ${instructions}\n\n\`\`\`\n${code}\n\`\`\``;

    return this.generateCode({
      prompt,
      mode: "code",
      language,
    });
  }

  /**
   * Generate tests for code
   */
  async generateTests(
    code: string,
    testFramework?: string,
    language?: string
  ): Promise<GenerateCodeResponse> {
    const framework = testFramework || "jest";
    const prompt = `Generate comprehensive unit tests for this code using ${framework}:\n\n\`\`\`\n${code}\n\`\`\``;

    return this.generateCode({
      prompt,
      mode: "code",
      language,
    });
  }

  /**
   * Kill the sandbox session
   */
  async kill(): Promise<void> {
    try {
      await this.vibeKit.kill();
    } catch (error) {
      throw new Error(`Failed to kill sandbox: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the sandbox host URL
   */
  async getHost(): Promise<string> {
    try {
      return await this.vibeKit.getHost();
    } catch (error) {
      throw new Error(`Failed to get host: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Pause the sandbox
   */
  async pause(): Promise<void> {
    try {
      await this.vibeKit.pause();
    } catch (error) {
      throw new Error(`Failed to pause sandbox: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Resume the sandbox
   */
  async resume(): Promise<void> {
    try {
      await this.vibeKit.resume();
    } catch (error) {
      throw new Error(`Failed to resume sandbox: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the current session
   */
  async getSession(): Promise<any> {
    try {
      return await this.vibeKit.getSession();
    } catch (error) {
      throw new Error(`Failed to get session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Set session data
   */
  async setSession(sessionData: any): Promise<void> {
    try {
      await this.vibeKit.setSession(sessionData);
    } catch (error) {
      throw new Error(`Failed to set session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private formatResponse(result: any): GenerateCodeResponse {
    return {
      code: result.code,
      answer: result.answer,
      files: result.files,
      metadata: {
        executionTime: result.executionTime || 0,
        tokensUsed: result.tokensUsed || 0,
        sandboxId: result.sandboxId || '',
      },
    };
  }

  /**
   * Get the current configuration
   */
  getConfig(): VibeConfig {
    return { ...this.config };
  }

  /**
   * Update agent configuration
   */
  updateAgent(agentConfig: Partial<VibeKitClientOptions['agent']>): void {
    this.config.agent = { ...this.config.agent, ...agentConfig };
    this.vibeKit = new VibeKit(this.config);
  }
}

// Factory function for easy client creation
export function createVibeKitClient(options: VibeKitClientOptions): VibeKitClient {
  return new VibeKitClient(options);
}

// Predefined configurations for common use cases based on official docs
export const VibeKitPresets = {
  /**
   * OpenAI Codex configuration
   */
  codex: (apiKey: string, e2bApiKey?: string): VibeKitClientOptions => ({
    agent: {
      type: "codex",
      model: {
        apiKey,
      },
    },
    ...(e2bApiKey && {
      environment: {
        e2b: {
          apiKey: e2bApiKey,
        },
      },
    }),
  }),

  /**
   * Claude Code configuration
   */
  claudeCode: (apiKey: string, e2bApiKey?: string): VibeKitClientOptions => ({
    agent: {
      type: "claude-code",
      model: {
        apiKey,
      },
    },
    ...(e2bApiKey && {
      environment: {
        e2b: {
          apiKey: e2bApiKey,
        },
      },
    }),
  }),

  /**
   * Gemini CLI configuration
   */
  geminiCLI: (apiKey: string, e2bApiKey?: string): VibeKitClientOptions => ({
    agent: {
      type: "gemini-cli",
      model: {
        apiKey,
      },
    },
    ...(e2bApiKey && {
      environment: {
        e2b: {
          apiKey: e2bApiKey,
        },
      },
    }),
  }),

  /**
   * Configuration with GitHub integration
   */
  withGitHub: (
    baseConfig: VibeKitClientOptions, 
    githubToken: string, 
    repository: string
  ): VibeKitClientOptions => ({
    ...baseConfig,
    github: {
      token: githubToken,
      repository,
    },
  }),

  /**
   * Configuration with Daytona sandbox
   */
  withDaytona: (baseConfig: VibeKitClientOptions, daytonaApiKey: string): VibeKitClientOptions => ({
    ...baseConfig,
    environment: {
      ...baseConfig.environment,
      daytona: {
        apiKey: daytonaApiKey,
      },
    },
  }),
}; 