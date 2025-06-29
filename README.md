# Vercel AI Agent

A TypeScript project featuring an AI agent built with Vercel AI SDK, Next.js 14, and support for multiple AI providers.

## Features

- 🤖 **Multi-Provider Support**: Switch between OpenAI and Anthropic models
- 💬 **Real-time Streaming**: Stream AI responses for better user experience
- 🎨 **Modern UI**: Clean and responsive chat interface
- 📎 **File Upload Support**: Drag & drop or click to attach files (images, text documents)
- 🖼️ **Vision Model Support**: Automatically handles images for vision-capable models
- ⚡ **Fast & Type-Safe**: Built with TypeScript and Next.js App Router
- 🔧 **Configurable**: Easy configuration through environment variables

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI SDK**: Vercel AI SDK
- **Styling**: CSS Modules
- **Package Manager**: pnpm

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (install with `npm install -g pnpm`)
- API key for OpenAI or Anthropic

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd vercel-ai-agent
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your API keys:
```env
# For OpenAI
OPENAI_API_KEY=your-openai-api-key

# For Anthropic
ANTHROPIC_API_KEY=your-anthropic-api-key
```

5. Start the development server:
```bash
pnpm dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Configuration

The AI agent can be configured through environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `AI_PROVIDER` | AI provider to use (`openai` or `anthropic`) | `openai` |
| `AI_MODEL` | Model to use (e.g., `gpt-4-turbo-preview`) | `gpt-4-turbo-preview` |
| `AI_TEMPERATURE` | Temperature for response generation (0-1) | `0.7` |
| `AI_MAX_TOKENS` | Maximum tokens for response | `1000` |
| `AI_SYSTEM_PROMPT` | System prompt for the AI | Default helpful assistant prompt |

### Available Models

**OpenAI:**
- `gpt-4-turbo-preview`
- `gpt-4`
- `gpt-3.5-turbo`

**Anthropic:**
- `claude-3-opus-20240229`
- `claude-3-sonnet-20240229`
- `claude-3-haiku-20240307`

## Project Structure

```
vercel-ai-agent/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── chat/          # Chat endpoint
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Chat interface
│   └── globals.css        # Global styles
├── src/                   # Source code
│   └── lib/              # Library code
│       ├── agent.ts      # AI agent implementation
│       ├── agent-with-tools.ts # Agent with tool calling
│       └── file-handler.ts # File upload processing
├── .env.example          # Example environment variables
├── tsconfig.json         # TypeScript configuration
├── next.config.js        # Next.js configuration
└── package.json          # Project dependencies
```

## Usage

### Basic Chat

Simply type a message in the input field and press Enter or click Send. The AI agent will respond with streaming text.

### File Uploads

The chat interface supports file uploads with the following features:

- **Drag & Drop**: Drag files anywhere on the chat area to attach them
- **Click to Upload**: Click the 📎 button to select files
- **Multiple Files**: Upload multiple files at once
- **File Types Supported**:
  - Images: JPEG, PNG, GIF, WebP (automatically converted to base64 for vision models)
  - Text Documents: TXT, Markdown, PDF
- **File Size Limit**: 10MB per file (configurable)

When using vision-capable models (like GPT-4 Turbo or Claude 3), uploaded images are automatically processed and included in the conversation context.

### Customizing the Agent

You can customize the AI agent by modifying `src/lib/agent.ts`:

```typescript
const agent = new AIAgent({
  provider: 'anthropic',
  model: 'claude-3-opus-20240229',
  temperature: 0.5,
  systemPrompt: 'You are a coding assistant...'
});
```

### API Endpoint

The chat API is available at `POST /api/chat` and expects:

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello, AI!"
    }
  ]
}
```

## Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript type checking

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

Build the project and deploy the `.next` folder:

```bash
pnpm build
pnpm start
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT 