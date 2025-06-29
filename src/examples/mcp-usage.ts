import { MCPAgent } from '@/lib/agent-mcp';
import { CoreMessage } from 'ai';

// Example 1: Basic MCP Agent Usage
async function basicUsage() {
  // Create an MCP agent with default configuration
  const agent = new MCPAgent({
    provider: 'openai',
    model: 'gpt-4-turbo-preview',
    mcpConfigPath: './mcp/config.json',
    autoInitialize: true,
  });

  try {
    // Wait for initialization
    await agent.initialize();

    // Get available tools
    const tools = await agent.getTools();
    console.log('Available MCP tools:', tools.map(t => t.name));

    // Generate a response using MCP tools
    const messages: CoreMessage[] = [
      { 
        role: 'user', 
        content: 'Send an email to user@example.com with subject "Hello from MCP" and body "This is a test email sent via MCP tools."'
      }
    ];

    const response = await agent.generateResponseWithMCP(messages);
    console.log('Response:', response);
  } finally {
    // Always close the agent to cleanup connections
    await agent.close();
  }
}

// Example 2: Streaming Response with MCP Tools
async function streamingUsage() {
  const agent = new MCPAgent({
    provider: 'anthropic',
    model: 'claude-3-opus-20240229',
    systemPrompt: 'You are a helpful assistant that can search the web and interact with various services.',
  });

  try {
    await agent.initialize();

    const messages: CoreMessage[] = [
      { 
        role: 'user', 
        content: 'Search for the latest news about AI agents and summarize the top 3 results.'
      }
    ];

    const stream = await agent.streamResponseWithMCP(messages);
    
    // Process the stream
    for await (const chunk of stream.textStream) {
      process.stdout.write(chunk);
    }
    console.log('\n');
  } finally {
    await agent.close();
  }
}

// Example 3: Using Multiple MCP Servers
async function multiServerUsage() {
  // Custom configuration with multiple MCP servers
  const agent = new MCPAgent({
    provider: 'openai',
    model: 'gpt-4-turbo-preview',
    mcpConfigPath: './mcp/config.json', // Points to config with Gmail, filesystem, GitHub, etc.
    systemPrompt: 'You have access to email, filesystem, and GitHub. Use these tools to complete tasks efficiently.',
  });

  try {
    await agent.initialize();

    const messages: CoreMessage[] = [
      { 
        role: 'user', 
        content: 'Create a new GitHub issue in the project repository about implementing MCP support, then send me an email confirmation.'
      }
    ];

    const response = await agent.generateResponseWithMCP(messages);
    console.log('Multi-tool response:', response);
  } finally {
    await agent.close();
  }
}

// Example 4: Error Handling and Retry
async function errorHandlingExample() {
  const agent = new MCPAgent({
    provider: 'openai',
    model: 'gpt-4-turbo-preview',
    temperature: 0.7,
    maxTokens: 2000,
  });

  try {
    await agent.initialize();

    const messages: CoreMessage[] = [
      { 
        role: 'user', 
        content: 'Try to access a file and handle any errors gracefully.'
      }
    ];

    const response = await agent.generateResponseWithMCP(messages);
    console.log('Response with error handling:', response);
  } catch (error) {
    console.error('Error occurred:', error);
    // Handle specific error types
    if (error instanceof Error && error.message.includes('MCP')) {
      console.log('MCP-specific error, retrying with fallback...');
      // Implement retry logic or fallback
    }
  } finally {
    await agent.close();
  }
}

// Example 5: Dynamic Tool Discovery
async function toolDiscoveryExample() {
  const agent = new MCPAgent({
    provider: 'openai',
    model: 'gpt-4-turbo-preview',
  });

  try {
    await agent.initialize();

    // Discover available tools
    const tools = await agent.getTools();
    
    console.log('Discovered MCP tools:');
    tools.forEach(tool => {
      console.log(`- ${tool.name}: ${tool.description}`);
      if (tool.parameters) {
        console.log(`  Parameters: ${JSON.stringify(tool.parameters, null, 2)}`);
      }
    });

    // Use discovered tools dynamically
    if (tools.some(t => t.name.includes('search'))) {
      const messages: CoreMessage[] = [
        { 
          role: 'user', 
          content: 'Search for information about Model Context Protocol (MCP).'
        }
      ];

      const response = await agent.generateResponseWithMCP(messages);
      console.log('Search response:', response);
    }
  } finally {
    await agent.close();
  }
}

// Run examples
if (require.main === module) {
  (async () => {
    console.log('=== Basic Usage Example ===');
    await basicUsage();
    
    console.log('\n=== Streaming Usage Example ===');
    await streamingUsage();
    
    console.log('\n=== Multi-Server Usage Example ===');
    await multiServerUsage();
    
    console.log('\n=== Error Handling Example ===');
    await errorHandlingExample();
    
    console.log('\n=== Tool Discovery Example ===');
    await toolDiscoveryExample();
  })();
} 