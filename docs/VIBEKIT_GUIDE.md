# VibeKit SDK Integration Guide

This guide covers how to use the VibeKit SDK to run coding agents in secure sandbox environments. VibeKit allows you to safely execute AI-generated code using various AI models and sandbox providers.

## Overview

VibeKit is a secure sandbox platform for running coding agents. It supports multiple AI providers (OpenAI Codex, Claude Code, Gemini CLI) and sandbox environments (E2B, Daytona, etc.). This integration provides a clean TypeScript interface for interacting with VibeKit's capabilities.

## Features

- 🔒 **Secure Sandboxing**: Run code in isolated environments
- 🤖 **Multiple AI Agents**: Support for Codex, Claude, and Gemini
- 📡 **Streaming Support**: Real-time code generation with callbacks
- 🐙 **GitHub Integration**: Automatic PR creation and branch management
- 🎯 **High-level APIs**: Simplified methods for common tasks
- 🔄 **Session Management**: Pause, resume, and manage sandbox sessions

## Installation

The VibeKit SDK is already installed in this project:

```bash
pnpm add @vibe-kit/sdk
```

## Configuration

### Environment Variables

Add these to your `.env.local` file:

```bash
# Required: AI Provider API Keys
OPENAI_API_KEY=sk-proj-your-openai-key-here
ANTHROPIC_API_KEY=your-claude-api-key-here
GEMINI_API_KEY=your-gemini-api-key-here

# Optional: Sandbox Providers
E2B_API_KEY=e2b_your-e2b-key-here

# Optional: GitHub Integration
GITHUB_TOKEN=ghp_your-github-token-here
```

### Getting API Keys

1. **OpenAI API Key**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Anthropic API Key**: Get from [Anthropic Console](https://console.anthropic.com/)
3. **Google AI API Key**: Get from [Google AI Studio](https://aistudio.google.com/app/apikey)
4. **E2B API Key**: Get from [E2B Platform](https://e2b.dev/) (optional)
5. **GitHub Token**: Create from [GitHub Settings](https://github.com/settings/tokens)

## Quick Start

### Basic Usage

```typescript
import { createVibeKitClient, VibeKitPresets } from '../lib/vibekit-client';

// Create a client using OpenAI Codex
const client = createVibeKitClient(VibeKitPresets.codex(
  process.env.OPENAI_API_KEY!
));

// Generate code
const result = await client.generateCode({
  prompt: "Create a React todo component",
  mode: "code",
  language: "typescript"
});

console.log(result.code);
```

### Streaming Example

```typescript
const result = await client.generateCodeStream(
  {
    prompt: "Create a REST API with Express.js",
    mode: "code",
    language: "javascript"
  },
  {
    onUpdate: (update) => console.log('Progress:', update),
    onError: (error) => console.error('Error:', error),
    onComplete: (result) => console.log('Done!', result)
  }
);
```

## API Reference

### VibeKitClient

#### Core Methods

##### `generateCode(request: GenerateCodeRequest)`
Generate code or get answers from the VibeKit sandbox.

```typescript
const result = await client.generateCode({
  prompt: "Create a user authentication system",
  mode: "code", // or "ask"
  language: "typescript",
  history: [
    { role: "user", content: "Use JWT for tokens" }
  ]
});
```

##### `generateCodeStream(request, callbacks)`
Generate code with real-time streaming updates.

```typescript
await client.generateCodeStream(request, {
  onUpdate: (data) => console.log(data),
  onError: (error) => console.error(error),
  onComplete: (result) => console.log(result)
});
```

#### Sandbox Management

##### `executeCommand(command: string)`
Execute shell commands in the sandbox.

```typescript
const result = await client.executeCommand('npm install express');
```

##### `getHost()`
Get the sandbox host URL.

```typescript
const host = await client.getHost();
console.log('Sandbox URL:', host);
```

##### `pause()` / `resume()`
Control sandbox execution.

```typescript
await client.pause();
// ... do something else
await client.resume();
```

#### GitHub Integration

##### `createPullRequest(title, description, branch?)`
Create a pull request with generated code.

```typescript
await client.createPullRequest(
  'Add user authentication',
  'Implements JWT-based authentication system',
  'feature/auth'
);
```

##### `pushToBranch(branch, commitMessage)`
Push code to a specific branch.

```typescript
await client.pushToBranch('main', 'Add new feature');
```

#### High-Level Helpers

##### `createTodoApp(customizations?)`
Generate a customized todo application.

```typescript
const result = await client.createTodoApp({
  framework: "react",
  styling: "Tailwind CSS",
  features: ["drag-and-drop", "categories", "dark-mode"]
});
```

##### `debugCode(code, error?)`
Debug and fix problematic code.

```typescript
const fixed = await client.debugCode(buggyCode, errorMessage);
```

##### `refactorCode(code, instructions, language?)`
Refactor code according to instructions.

```typescript
const refactored = await client.refactorCode(
  code,
  "Make it more functional and add error handling",
  "typescript"
);
```

##### `generateTests(code, framework?, language?)`
Generate unit tests for code.

```typescript
const tests = await client.generateTests(code, "jest", "typescript");
```

##### `askQuestion(question, codeContext?)`
Ask questions about code.

```typescript
const answer = await client.askQuestion(
  "How can I optimize this function?",
  codeContext
);
```

### Configuration Presets

#### Basic Presets

```typescript
// OpenAI Codex
const codexConfig = VibeKitPresets.codex(apiKey, e2bApiKey?);

// Claude Code
const claudeConfig = VibeKitPresets.claudeCode(apiKey, e2bApiKey?);

// Gemini CLI
const geminiConfig = VibeKitPresets.geminiCLI(apiKey, e2bApiKey?);
```

#### Advanced Configurations

```typescript
// With GitHub integration
const configWithGitHub = VibeKitPresets.withGitHub(
  baseConfig,
  githubToken,
  'username/repository'
);

// With Daytona sandbox
const configWithDaytona = VibeKitPresets.withDaytona(
  baseConfig,
  daytonaApiKey
);
```

## Running Examples

### Command Line Examples

```bash
# Run all examples
pnpm run vibekit:example

# Run specific examples
pnpm run vibekit:basic
pnpm run vibekit:streaming
pnpm run vibekit:todo

# Run with custom example
pnpm run vibekit:example debugging
```

### Web Interface

The project includes a React component for testing VibeKit functionality:

1. Start the development server:
   ```bash
   pnpm dev
   ```

2. Navigate to the VibeKit demo page
3. Enter your prompt and select configuration
4. Click "Generate" to see results

## REST API Endpoints

### POST `/api/vibekit/generate`

Generate code via HTTP API.

**Request Body:**
```json
{
  "prompt": "Create a React component",
  "mode": "code",
  "agentType": "codex",
  "language": "typescript",
  "streaming": false,
  "history": [
    {"role": "user", "content": "Use hooks"}
  ]
}
```

**Response:**
```json
{
  "success": true,
  "result": {
    "code": "// Generated code here",
    "files": [...],
    "metadata": {
      "executionTime": 1500,
      "tokensUsed": 250,
      "sandboxId": "sandbox_123"
    }
  }
}
```

### Streaming Requests

Set `streaming: true` in the request body to receive Server-Sent Events:

```javascript
const response = await fetch('/api/vibekit/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...request, streaming: true })
});

const reader = response.body.getReader();
// Handle streaming data...
```

## Error Handling

### Common Errors

1. **API Key Not Configured**
   ```
   Error: API key not configured for codex
   ```
   Solution: Set the appropriate environment variable.

2. **Sandbox Connection Failed**
   ```
   Error: Failed to connect to sandbox
   ```
   Solution: Check E2B API key or sandbox configuration.

3. **Generation Timeout**
   ```
   Error: Request timeout
   ```
   Solution: Try with a simpler prompt or different agent.

### Best Practices

1. **Always handle errors gracefully**:
   ```typescript
   try {
     const result = await client.generateCode(request);
   } catch (error) {
     console.error('Generation failed:', error.message);
   }
   ```

2. **Use streaming for long-running requests**:
   ```typescript
   // For complex code generation
   await client.generateCodeStream(request, callbacks);
   ```

3. **Validate inputs**:
   ```typescript
   if (!prompt.trim()) {
     throw new Error('Prompt cannot be empty');
   }
   ```

## Supported Sandbox Providers

### E2B (Recommended)
- **Website**: [e2b.dev](https://e2b.dev/)
- **Features**: Full Linux environment, persistent storage
- **Setup**: Sign up and get API key

### Daytona
- **Website**: [daytona.io](https://www.daytona.io/)
- **Features**: Cloud development environments
- **Setup**: Create account and configure API access

## Security Considerations

1. **API Key Security**: Never expose API keys in client-side code
2. **Sandbox Isolation**: Code runs in isolated environments
3. **Rate Limiting**: Implement rate limiting for production use
4. **Input Validation**: Always validate user inputs
5. **Error Handling**: Don't expose sensitive error details

## Troubleshooting

### Common Issues

1. **Module Resolution Errors**
   - Ensure TypeScript paths are configured correctly
   - Check import statements use correct file extensions

2. **API Rate Limits**
   - Implement exponential backoff
   - Monitor usage and upgrade plans as needed

3. **Sandbox Timeouts**
   - Use streaming for long operations
   - Break complex tasks into smaller chunks

### Debug Mode

Enable debug logging:

```typescript
const client = createVibeKitClient({
  ...config,
  debug: true
});
```

## Advanced Usage

### Custom Agent Configuration

```typescript
const customConfig: VibeKitClientOptions = {
  agent: {
    type: "claude-code",
    model: {
      apiKey: process.env.ANTHROPIC_API_KEY!,
      modelName: "claude-3-sonnet-20240229"
    }
  },
  environment: {
    e2b: {
      apiKey: process.env.E2B_API_KEY!
    }
  },
  github: {
    token: process.env.GITHUB_TOKEN!,
    repository: "your-org/your-repo"
  }
};

const client = new VibeKitClient(customConfig);
```

### Session Management

```typescript
// Save session state
const session = await client.getSession();
localStorage.setItem('vibekit-session', JSON.stringify(session));

// Restore session
const savedSession = JSON.parse(localStorage.getItem('vibekit-session'));
await client.setSession(savedSession);
```

## Resources

- **VibeKit Documentation**: [docs.vibekit.sh](https://docs.vibekit.sh/)
- **GitHub Repository**: [github.com/superagent-ai/vibekit](https://github.com/superagent-ai/vibekit)
- **Discord Community**: Join for support and discussions
- **Examples Repository**: Check the `/src/examples` directory

## Contributing

To contribute to the VibeKit integration:

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## License

This integration is provided under the MIT license. VibeKit itself may have different licensing terms. 