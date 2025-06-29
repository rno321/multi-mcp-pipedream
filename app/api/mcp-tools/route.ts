import { getMCPAgent } from '@/lib/agent-mcp';

export async function GET() {
  try {
    console.log('[MCP API] Starting MCP tools fetch...');
    const startTime = Date.now();
    
    // Get or create the agent instance
    const agent = getMCPAgent();
    
    // Ensure initialization is complete
    console.log('[MCP API] Ensuring MCP agent is initialized...');
    await agent.ensureInitialized();
    
    // Get tools
    const tools = await agent.getTools();
    const elapsedTime = Date.now() - startTime;
    
    // Get initialization status
    const initStatus = agent.getInitializationStatus();
    
    // Get tool names separately
    const toolNames = await agent.getToolNames();
    console.log(`[MCP API] Found ${toolNames.length} MCP tools in ${elapsedTime}ms:`, toolNames);
    
    // Group tools by server
    const toolsByServer: Record<string, string[]> = {};
    toolNames.forEach(name => {
      const [server, toolName] = name.split(':');
      if (!toolsByServer[server]) {
        toolsByServer[server] = [];
      }
      toolsByServer[server].push(toolName);
    });
    
    return new Response(JSON.stringify({ 
      tools: toolNames,
      toolsByServer,
      count: toolNames.length,
      initialized: true,
      initializationTime: elapsedTime,
      initializationStatus: initStatus,
      message: `Successfully loaded ${toolNames.length} MCP tools from ${Object.keys(toolsByServer).length} servers in ${elapsedTime}ms`,
      servers: Object.keys(toolsByServer)
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('[MCP API] Failed to fetch MCP tools:', error);
    return new Response(JSON.stringify({ 
      tools: [],
      count: 0,
      initialized: false,
      error: 'Failed to fetch tools',
      message: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 