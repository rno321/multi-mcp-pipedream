# Request Clarification Agent

A TypeScript project featuring an AI agent that helps users clarify their requests before sending them to another agent for detailed answers. Built with Vercel AI SDK, Next.js 14, and support for multiple AI providers.

## Features

- 🎯 **Request Clarification**: Specialized AI that helps users clarify their requests before sending to experts
- 🤖 **Multi-Provider Support**: Switch between OpenAI and Anthropic models
- 💬 **Real-time Streaming**: Stream AI responses for better user experience
- 🎨 **Modern UI**: Clean and responsive chat interface
- 📝 **Markdown Rendering**: Full markdown support with syntax highlighting
- 🎭 **Multiple Clarification Specialists**: Choose from 8 domain-specific clarifiers (Fashion, Finance, E-commerce, Health, Tech, Travel, Cooking, General)
- 📎 **File Upload Support**: Drag & drop or click to attach files for context
- 📤 **Send to Expert**: Export clarified requests to external expert agents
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

### How It Works

1. **Initial Request**: Type your question or request in the input field
2. **Clarification**: The AI specialist will ask clarifying questions to understand your needs
3. **Refinement**: Continue the conversation until your request is fully clarified
4. **Send to Expert**: Click the "Send" button to export the clarified request to an expert agent

The AI will never provide direct answers to your questions. Instead, it focuses on understanding exactly what you need so that an expert agent can provide the best possible response.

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

### AI Clarification Specialists

The chat interface includes a dropdown to select different clarification specialists:

- **🤖 General Clarifier**: Helps clarify any type of request
- **👗 Fashion Request Clarifier**: Clarifies fashion and style-related questions
- **💰 Finance Request Clarifier**: Clarifies financial and investment questions
- **🛒 E-commerce Request Clarifier**: Clarifies online business questions
- **🏃 Health Request Clarifier**: Clarifies health and wellness questions
- **💻 Tech Request Clarifier**: Clarifies technology and computer questions
- **✈️ Travel Request Clarifier**: Clarifies travel planning questions
- **👨‍🍳 Cooking Request Clarifier**: Clarifies cooking and recipe questions

Each specialist:
- Focuses on gathering specific information relevant to their domain
- Asks targeted clarifying questions
- Never provides direct answers, only clarifies the request
- Confirms when the request is ready to be sent to an expert

### Sending Clarified Request to Expert

The chat interface includes a "Send" button in the header that sends the clarified request conversation to an expert agent endpoint.

**Features:**
- Exports the entire clarification conversation as plain text
- Includes metadata (timestamp, message count, clarification specialist type)
- Shows success/error status after sending
- Disabled when no messages are present (nothing to send)

**Configuration:**
Set the expert agent endpoint in `.env.local`:
```bash
CHAT_HISTORY_ENDPOINT=http://localhost:8000/query
```

**Export Format:**
Your expert agent endpoint will receive a POST request with:
- **Method**: POST
- **Content-Type**: application/json
- **Body**: JSON object with `query_text` field:

```json
{
  "query_text": "Chat History Export\n===================\nTheme: Finance Request Clarifier\nExported at: 2024-01-15T10:30:00.000Z\nTotal messages: 4\n===================\n\n[1/15/2024, 10:25:00 AM] User: I want to start investing\n\n[1/15/2024, 10:25:15 AM] Assistant: I'd like to help you clarify your investment question. Could you tell me:\n- What's your investment timeline?\n- What's your approximate budget?\n- What's your risk tolerance?\n\n[1/15/2024, 10:26:00 AM] User: I have $5000, looking for 5 years, moderate risk\n\n[1/15/2024, 10:26:30 AM] Assistant: Great! Your request is now clear. You're looking for investment advice for $5000 with a 5-year timeline and moderate risk tolerance. This is ready to be sent to a financial expert."
}
```

**Curl Example:**
```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "entire chat history here..."}'
```

**Example Implementation:**
See `docs/example-receiver.js` for a sample Node.js endpoint that receives and processes the clarified request. For detailed curl examples, see `docs/curl-examples.md`.

### Customizing the Clarification Agent

You can customize the clarification agent by modifying `src/lib/agent.ts`:

```typescript
const agent = new AIAgent({
  provider: 'anthropic',
  model: 'claude-3-opus-20240229',
  temperature: 0.5,
  systemPrompt: 'You are a request clarification specialist...'
});
```

Remember that the agent should always focus on clarifying requests, not providing answers.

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

## Creating Custom Clarification Specialists

To add your own clarification specialist, edit `src/lib/themes.ts`:

```typescript
{
  id: 'legal',
  name: 'Legal Request Clarifier',
  emoji: '⚖️',
  systemPrompt: `You are a legal request clarification specialist. Your role is to help users clarify their legal questions before they are sent to a legal expert. You should:
  - Understand the type of legal issue (contract, property, criminal, etc.)
  - Clarify jurisdiction and relevant laws
  - Ask about parties involved and timeline
  - Identify specific legal questions they need answered
  - Never provide legal advice, only gather information
  - Remind them to provide non-sensitive information only`,
  suggestedQuestions: [
    'Legal question',
    'Need legal help',
    'Contract issue'
  ],
  color: '#9333ea' // Purple
}
```

The specialist system allows you to:
- Define domain-specific clarification questions
- Set custom color schemes
- Provide relevant conversation starters
- Ensure consistent clarification behavior

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT 