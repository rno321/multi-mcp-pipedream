import { getMCPAgent } from '@/lib/agent-mcp';

export async function GET() {
  try {
    console.log('[MCP Init API] Starting MCP initialization check...');
    
    // Get or create the agent instance
    const agent = getMCPAgent();
    
    // Get current initialization status
    const status = agent.getInitializationStatus();
    
    // If not initialized yet, trigger initialization
    if (!status.initialized) {
      console.log('[MCP Init API] MCP not initialized, triggering initialization...');
      
      // Start initialization in background
      agent.initialize().catch(err => {
        console.error('[MCP Init API] Background initialization error:', err);
      });
      
      return new Response(JSON.stringify({ 
        status: 'initializing',
        message: 'MCP tools are being initialized...',
        details: status
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Already initialized
    console.log('[MCP Init API] MCP already initialized');
    return new Response(JSON.stringify({ 
      status: 'initialized',
      message: `MCP tools initialized with ${Object.keys(status.servers || {}).length} servers`,
      details: status
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('[MCP Init API] Error:', error);
    return new Response(JSON.stringify({ 
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      details: null
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
} 