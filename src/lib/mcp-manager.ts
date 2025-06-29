import { 
  experimental_createMCPClient as createMCPClient,
  MCPClient
} from 'ai';
import { CoreTool } from 'ai';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface MCPServerConfig {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface MCPConfig {
  mcpServers: Record<string, MCPServerConfig>;
}

export class MCPManager {
  private clients: Map<string, MCPClient> = new Map();
  private tools: Map<string, CoreTool> = new Map();
  private configPath: string;
  private initializationStatus: {
    initialized: boolean;
    servers: Record<string, { status: 'pending' | 'success' | 'failed'; error?: string; toolCount?: number }>;
    startTime?: number;
    endTime?: number;
  } = { initialized: false, servers: {} };

  constructor(configPath: string = './mcp/config.json') {
    this.configPath = configPath;
  }

  async initialize() {
    console.log('[MCPManager] Starting initialization...');
    this.initializationStatus.startTime = Date.now();
    
    try {
      const configContent = await fs.readFile(this.configPath, 'utf-8');
      const config: MCPConfig = JSON.parse(configContent);
      console.log(`[MCPManager] Loaded configuration with ${Object.keys(config.mcpServers).length} servers`);

      // Initialize status for all servers
      for (const name of Object.keys(config.mcpServers)) {
        this.initializationStatus.servers[name] = { status: 'pending' };
      }

      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        try {
          console.log(`[MCPManager] Initializing server: ${name}...`);
          const serverStartTime = Date.now();
          
          await this.initializeServer(name, serverConfig);
          
          const serverTools = Array.from(this.tools.entries())
            .filter(([key]) => key.startsWith(`${name}:`))
            .length;
          
          this.initializationStatus.servers[name] = { 
            status: 'success',
            toolCount: serverTools
          };
          
          console.log(`[MCPManager] ✓ Server ${name} initialized successfully with ${serverTools} tools (${Date.now() - serverStartTime}ms)`);
        } catch (error) {
          this.initializationStatus.servers[name] = { 
            status: 'failed',
            error: error instanceof Error ? error.message : 'Unknown error'
          };
          console.error(`[MCPManager] ✗ Failed to initialize server ${name}:`, error);
        }
      }

      this.initializationStatus.endTime = Date.now();
      this.initializationStatus.initialized = true;
      
      const totalTime = this.initializationStatus.endTime - this.initializationStatus.startTime;
      console.log(`[MCPManager] Initialization complete: ${this.clients.size} servers, ${this.tools.size} tools (${totalTime}ms)`);
      
      // Log summary
      const summary = Object.entries(this.initializationStatus.servers)
        .map(([name, status]) => `  - ${name}: ${status.status}${status.toolCount ? ` (${status.toolCount} tools)` : ''}`)
        .join('\n');
      console.log(`[MCPManager] Server summary:\n${summary}`);
    } catch (error) {
      console.error('[MCPManager] Failed to load MCP configuration:', error);
      this.initializationStatus.initialized = false;
      throw error;
    }
  }

  private async initializeServer(name: string, config: MCPServerConfig) {
    // Check if this is an SSE server (using npx with supergateway)
    const isSSE = config.args.includes('--sse');
    
    if (isSSE) {
      // Extract the SSE URL from args
      const sseIndex = config.args.indexOf('--sse');
      const url = config.args[sseIndex + 1];
      
      if (!url) {
        throw new Error(`SSE server ${name} requires URL after --sse flag`);
      }

      // Create SSE transport client
      const client = await createMCPClient({
        name: `mcp-${name}`,
        transport: {
          type: 'sse',
          url: url,
        },
      });

      this.clients.set(name, client);

      // Get and store tools from this server
      const serverTools = await client.tools();
      console.log(`[MCPManager] Server ${name} tools:`, Object.keys(serverTools).length);
      
      for (const [toolName, tool] of Object.entries(serverTools)) {
        // Store with namespaced key
        const namespacedName = `${name}:${toolName}`;
        this.tools.set(namespacedName, tool as CoreTool);
        console.log(`[MCPManager] Registered tool: ${namespacedName}`);
      }
    } else {
      // Create stdio transport client
      const { 
        Experimental_StdioMCPTransport: StdioMCPTransport 
      } = await import('ai/mcp-stdio');
      
      // Process environment variables
      const env = this.processEnvVariables(config.env || {});

      const transport = new StdioMCPTransport({
        command: config.command,
        args: config.args,
        env: {
          ...process.env,
          ...env,
        },
      });

      const client = await createMCPClient({
        name: `mcp-${name}`,
        transport,
      });

      this.clients.set(name, client);

      // Get and store tools from this server
      const serverTools = await client.tools();
      for (const [toolName, tool] of Object.entries(serverTools)) {
        // Store with namespaced key
        this.tools.set(`${name}:${toolName}`, tool as CoreTool);
      }
    }
  }

  private processEnvVariables(env: Record<string, string>): Record<string, string> {
    const processed: Record<string, string> = {};
    
    for (const [key, value] of Object.entries(env)) {
      // Replace ${VAR_NAME} with actual environment variable values
      if (value.startsWith('${') && value.endsWith('}')) {
        const envVarName = value.slice(2, -1);
        processed[key] = process.env[envVarName] || '';
      } else {
        processed[key] = value;
      }
    }
    
    return processed;
  }

  getAllTools(): Record<string, CoreTool> {
    return Object.fromEntries(this.tools);
  }

  getToolsArray(): CoreTool[] {
    return Array.from(this.tools.values());
  }

  getToolsWithNames(): Array<{ name: string; tool: CoreTool }> {
    return Array.from(this.tools.entries()).map(([name, tool]) => ({
      name,
      tool
    }));
  }

  getTool(name: string): CoreTool | undefined {
    return this.tools.get(name);
  }

  getClient(name: string): MCPClient | undefined {
    return this.clients.get(name);
  }

  async close() {
    for (const [name, client] of this.clients) {
      try {
        await client.close();
      } catch (error) {
        console.error(`Failed to close MCP client ${name}:`, error);
      }
    }
    this.clients.clear();
    this.tools.clear();
  }

  getInitializationStatus() {
    return { ...this.initializationStatus };
  }
} 