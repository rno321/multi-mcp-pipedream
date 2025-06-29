import { MCPManager } from '@/lib/mcp-manager';

async function testMCPSetup() {
  console.log('🧪 Testing MCP Setup...\n');
  
  const manager = new MCPManager('./mcp/config.json');
  
  try {
    console.log('📋 Loading MCP configuration...');
    await manager.initialize();
    
    const tools = manager.getAllTools();
    const toolCount = Object.keys(tools).length;
    
    if (toolCount === 0) {
      console.log('⚠️  No MCP tools found. Please check your mcp/config.json file.');
      return;
    }
    
    console.log(`✅ Successfully loaded ${toolCount} MCP tools:\n`);
    
    // Display tool information
    for (const [name, tool] of Object.entries(tools)) {
      console.log(`📌 ${name}`);
      console.log(`   Description: ${tool.description || 'No description'}`);
      
      if (tool.parameters && typeof tool.parameters === 'object' && 'properties' in tool.parameters) {
        const params = Object.keys(tool.parameters.properties || {});
        if (params.length > 0) {
          console.log(`   Parameters: ${params.join(', ')}`);
        }
      }
      console.log('');
    }
    
    console.log('✅ MCP setup is working correctly!');
  } catch (error) {
    console.error('❌ Error during MCP setup:', error);
    console.log('\nTroubleshooting tips:');
    console.log('1. Make sure mcp/config.json exists');
    console.log('2. Check that your MCP server configurations are correct');
    console.log('3. Ensure required environment variables are set');
  } finally {
    await manager.close();
  }
}

// Run the test
if (require.main === module) {
  testMCPSetup().catch(console.error);
} 