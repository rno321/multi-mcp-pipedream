import { 
  experimental_createMCPClient as createMCPClient,
  MCPTool
} from 'ai';
import { 
  Experimental_StdioMCPTransport as StdioClientTransport 
} from 'ai/mcp-stdio';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface MCPServerConfig {
  type: 'stdio' | 'sse';
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
}

export interface MCPConfig {
  mcpServers: Record<string, MCPServerConfig>;
}

export class MCPManager {
  private clients: Map<string, any> = new Map();
  private tools: Map<string, MCPTool> = new Map();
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
          if (serverConfig.type === 'stdio') {
            await this.initializeStdioServer(name, serverConfig);
          } else if (serverConfig.type === 'sse' && serverConfig.url) {
            await this.initializeSseServer(name, serverConfig);
          }
        } catch (error) {
          console.error(`Failed to initialize MCP server ${name}:`, error);
        }
      }

      console.log(`Initialized ${this.clients.size} MCP servers with ${this.tools.size} total tools`);
    } catch (error) {
      console.error('Failed to load MCP configuration:', error);
    }
  }

  private async initializeStdioServer(name: string, config: MCPServerConfig) {
    if (!config.command || !config.args) {
      throw new Error(`STDIO server ${name} requires command and args`);
    }

    // Process environment variables
    const env = this.processEnvVariables(config.env || {});

    const transport = new StdioClientTransport({
      command: config.command,
      args: config.args,
      env,
    });

    const client = await createMCPClient({
      name: `mcp-${name}`,
      transport,
    });

    this.clients.set(name, client);

    // Get and store tools from this server
    const serverTools = await client.tools();
    for (const [toolName, tool] of Object.entries(serverTools)) {
      this.tools.set(`${name}:${toolName}`, tool as MCPTool);
    }
  }

  private async initializeSseServer(name: string, config: MCPServerConfig) {
    if (!config.url) {
      throw new Error(`SSE server ${name} requires url`);
    }

    const client = await createMCPClient({
      name: `mcp-${name}`,
      transport: {
        type: 'sse',
        url: config.url,
      },
    });

    this.clients.set(name, client);

    // Get and store tools from this server
    const serverTools = await client.tools();
    for (const [toolName, tool] of Object.entries(serverTools)) {
      this.tools.set(`${name}:${toolName}`, tool as MCPTool);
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

  getAllTools(): Record<string, MCPTool> {
    return Object.fromEntries(this.tools);
  }

  getTool(name: string): MCPTool | undefined {
    return this.tools.get(name);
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