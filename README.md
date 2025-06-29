# Vercel AI Agent

A TypeScript project featuring an AI agent built with Vercel AI SDK, Next.js 14, and support for multiple AI providers.

## Features

- 🤖 **Multi-Provider Support**: Switch between OpenAI and Anthropic models
- 💬 **Real-time Streaming**: Stream AI responses for better user experience
- 🎨 **Modern UI**: Clean and responsive chat interface
- 📝 **Markdown Rendering**: Full markdown support with syntax highlighting
- 🎭 **Multiple AI Personalities**: Choose from 8 specialized assistants (Fashion, Finance, E-commerce, Health, Tech, Travel, Cooking, General)
- 📎 **File Upload Support**: Drag & drop or click to attach files (images, text documents)
- 🖼️ **Vision Model Support**: Automatically handles images for vision-capable models
- 📤 **Chat History Export**: Send entire conversation history to external endpoints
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

# For Chat Export (optional)
CHAT_HISTORY_ENDPOINT=https://your-api-endpoint.com/chat-history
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
| `CHAT_HISTORY_ENDPOINT` | External endpoint to export chat history | None (required for export) |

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
│       ├── file-handler.ts # File upload processing
│       └── themes.ts     # AI personality themes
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

### AI Themes/Personalities

The chat interface includes a dropdown to select different AI personalities:

- **🤖 General Assistant**: Default helpful AI for any topic
- **👗 Fashion Advisor**: Style consultant for fashion and wardrobe advice
- **💰 Finance Expert**: Financial planning and investment guidance
- **🛒 E-commerce Consultant**: Online business and selling strategies
- **🏃 Health & Wellness Coach**: Fitness, nutrition, and wellness tips
- **💻 Tech Support**: Computer and technology troubleshooting
- **✈️ Travel Guide**: Trip planning and destination recommendations
- **👨‍🍳 Chef Assistant**: Cooking tips, recipes, and culinary advice

Each theme:
- Has a specialized system prompt with domain expertise
- Suggests relevant example questions
- Applies a unique color scheme to the interface
- Maintains conversation context specific to that domain

### Exporting Chat History

The chat interface includes a "Send" button in the header that allows you to send the entire conversation history to an external endpoint.

**Features:**
- Exports complete chat history as plain text
- Includes metadata (timestamp, message count, theme)
- Shows success/error status after export
- Disabled when no messages are present

**Configuration:**
Set the external endpoint in `.env.local`:
```bash
CHAT_HISTORY_ENDPOINT=https://your-endpoint.com/api/receive-chat
```

**Export Format:**
Your external endpoint will receive a POST request with:
- **Content-Type**: text/plain
- **Body**: Plain text string containing:

```
Chat History Export
===================
Theme: Finance Expert
Exported at: 2024-01-15T10:30:00.000Z
Total messages: 10
===================

[1/15/2024, 10:25:00 AM] User: How should I start investing?
[1/15/2024, 10:25:15 AM] Assistant: Here are some steps to start investing...
```

**Example Implementation:**
See `docs/example-receiver.js` for a sample Node.js endpoint that receives and processes the chat history. For detailed curl examples, see `docs/curl-examples.md`.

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

## Creating Custom Themes

To add your own AI personality theme, edit `src/lib/themes.ts`:

```typescript
{
  id: 'legal',
  name: 'Legal Advisor',
  emoji: '⚖️',
  systemPrompt: `You are a legal advisor specializing in:
  - Contract law and agreements
  - Intellectual property
  - Business law
  - Consumer rights
  Always remind users to consult with a licensed attorney for specific legal advice.`,
  suggestedQuestions: [
    'What are my rights in this situation?',
    'Explain this legal term',
    'How do I draft a basic contract?'
  ],
  color: '#9333ea' // Purple
}
```

The theme system allows you to:
- Define specialized expertise areas
- Set custom color schemes
- Provide domain-specific example questions
- Create consistent personality traits

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT 