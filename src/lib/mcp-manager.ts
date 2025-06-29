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

  constructor(configPath: string = './mcp/config.json') {
    this.configPath = configPath;
  }

  async initialize() {
    try {
      const configContent = await fs.readFile(this.configPath, 'utf-8');
      const config: MCPConfig = JSON.parse(configContent);

      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        try {
          await this.initializeServer(name, serverConfig);
        } catch (error) {
          console.error(`Failed to initialize MCP server ${name}:`, error);
        }
      }

      console.log(`Initialized ${this.clients.size} MCP servers with ${this.tools.size} total tools`);
    } catch (error) {
      console.error('Failed to load MCP configuration:', error);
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
      for (const [toolName, tool] of Object.entries(serverTools)) {
        // Store with namespaced key
        this.tools.set(`${name}:${toolName}`, tool as CoreTool);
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
} 