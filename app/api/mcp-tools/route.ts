import { getMCPAgent } from '@/lib/agent-mcp';

export async function GET() {
  try {
    const agent = getMCPAgent();
    const tools = await agent.getTools();
    
    const toolNames = tools.map(tool => tool.name);
    
    return new Response(JSON.stringify({ 
      tools: toolNames,
      count: toolNames.length 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Failed to fetch MCP tools:', error);
    return new Response(JSON.stringify({ 
      tools: [],
      error: 'Failed to fetch tools' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 