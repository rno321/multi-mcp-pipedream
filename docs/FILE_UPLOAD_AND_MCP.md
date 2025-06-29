# File Upload and MCP Integration

This document describes the file upload mechanism and Model Context Protocol (MCP) integration in the Vercel AI Agent.

## File Upload Mechanism

The file upload feature allows users to attach files to their chat messages. The AI agent can then process and understand the content of these files.

### Supported File Types

- **Text Files**: `.txt`, `.md`, `.json`, `.csv`, `.xml`
- **Documents**: `.pdf`, `.doc`, `.docx`
- **Spreadsheets**: `.xls`, `.xlsx`
- **Images**: `.jpg`, `.jpeg`, `.png`, `.gif`
- **Audio**: `.mp3`, `.wav`
- **Video**: `.mp4`

### How It Works

1. **Client-Side**:
   - Users can click the paperclip icon to select files
   - Multiple files can be selected at once
   - Files are displayed in a preview area with the option to remove them
   - File names and sizes are shown before sending

2. **Upload Process**:
   - Files are uploaded to `/api/upload` endpoint
   - The server extracts text content from supported file types
   - For text-based files, the actual content is extracted
   - For other files, metadata is preserved for context

3. **Chat Integration**:
   - File content is included in the chat message
   - Text files show a preview of the content
   - Non-text files show file information
   - The AI model receives the full context to provide relevant responses

### Implementation Details

```typescript
// File upload button in app/page.tsx
<input
  type="file"
  id="file-upload"
  onChange={handleFileChange}
  multiple
  accept=".txt,.pdf,.doc,.docx,.xls,.xlsx,.csv,.json,.xml,.jpg,.jpeg,.png,.gif,.mp3,.mp4,.wav"
/>

// Upload API endpoint in app/api/upload/route.ts
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const files = formData.getAll('files') as File[];
  // Process files and extract content...
}
```

## MCP (Model Context Protocol) Integration

MCP allows the AI agent to use external tools and services to enhance its capabilities.

### Configuration

MCP servers are configured in `mcp/config.json`:

```json
{
  "mcpServers": {
    "Gmail": {
      "command": "npx",
      "args": [
        "-y",
        "supergateway",
        "--sse",
        "https://mcp.pipedream.net/6751424f-baf5-45f3-9c9a-558210ae1df4/gmail"
      ]
    }
  }
}
```

### Available MCP Servers

You can add various MCP servers to extend functionality:

1. **Gmail**: Send and manage emails
2. **Filesystem**: Read and write files
3. **GitHub**: Interact with repositories
4. **Memory**: Store and retrieve information
5. **Web Search**: Search the web for information
6. **Kubernetes**: Manage Kubernetes clusters

### Enabling MCP

Set the following environment variables:

```env
ENABLE_MCP=true
MCP_CONFIG_PATH=./mcp/config.json
```

### How MCP Works

1. **Initialization**:
   - When the agent starts, it reads the MCP configuration
   - Each configured server is initialized
   - Available tools are discovered and registered

2. **Tool Usage**:
   - The AI model can automatically use available tools
   - Tools are invoked based on the conversation context
   - Results are integrated into the response

3. **Example Usage**:
   ```typescript
   // In src/lib/agent.ts
   const tools = this.mcpManager ? this.mcpManager.getAllTools() : undefined;
   
   const result = await streamText({
     model,
     messages,
     tools, // MCP tools are passed here
   });
   ```

### Adding New MCP Servers

1. Add the server configuration to `mcp/config.json`
2. Ensure required environment variables are set
3. Restart the application

Example for adding a new server:

```json
{
  "mcpServers": {
    "your-server": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@your-org/mcp-server"],
      "env": {
        "API_KEY": "${YOUR_API_KEY}"
      }
    }
  }
}
```

## Security Considerations

1. **File Upload**:
   - Files are processed server-side
   - Size limits should be implemented for production
   - File type validation is performed
   - Consider virus scanning for production deployments

2. **MCP**:
   - Environment variables should be kept secure
   - MCP servers run with limited permissions
   - Tool usage is logged for audit purposes

## Future Enhancements

1. **File Upload**:
   - Add support for more file types (e.g., code files)
   - Implement file size limits
   - Add progress indicators for large files
   - Support for drag-and-drop uploads

2. **MCP**:
   - Add more MCP server integrations
   - Implement tool usage analytics
   - Add custom MCP server support
   - Improve error handling and recovery 