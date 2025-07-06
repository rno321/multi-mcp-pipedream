import { VibeKit, VibeConfig } from "@vibe-kit/sdk";
import { createVibeKitClient, VibeKitPresets } from '../lib/vibekit-client.js';

async function vibeKitDemo() {
  console.log('🎯 VibeKit SDK Integration Demo');
  console.log('================================\n');

  console.log('✅ VibeKit SDK successfully integrated!');
  console.log('📚 This demo shows both the direct SDK usage and our wrapper client.\n');

  // Demo 1: Direct SDK usage (official pattern)
  console.log('1️⃣ Direct SDK Usage (Official Pattern)');
  console.log('---------------------------------------');
  
  const config: VibeConfig = {
    agent: {
      type: "codex",
      model: {
        apiKey: process.env.OPENAI_API_KEY || "sk-proj-demo-key",
      },
    },
    environment: {
      e2b: {
        apiKey: process.env.E2B_API_KEY || "e2b_demo_key",
      },
    },
    github: {
      token: process.env.GITHUB_TOKEN || "ghp_demo_token",
      repository: "your-username/your-repo",
    },
  };

  console.log('📋 Configuration:');
  console.log(JSON.stringify({
    agent: { type: config.agent.type, model: { apiKey: config.agent.model.apiKey.substring(0, 10) + '...' } },
    environment: { e2b: { apiKey: config.environment.e2b?.apiKey?.substring(0, 10) + '...' } },
    github: { repository: config.github?.repository }
  }, null, 2));

  console.log('\n2️⃣ Wrapper Client Usage (Our Abstraction)');
  console.log('------------------------------------------');

  // Demo 2: Using our wrapper client
  const client = createVibeKitClient(VibeKitPresets.codex(
    process.env.OPENAI_API_KEY || "sk-proj-demo-key",
    process.env.E2B_API_KEY || "e2b_demo_key"
  ));

  console.log('📋 Available preset configurations:');
  console.log('   • VibeKitPresets.codex() - OpenAI Codex agent');
  console.log('   • VibeKitPresets.claude() - Anthropic Claude agent');
  console.log('   • VibeKitPresets.gemini() - Google Gemini agent');
  console.log('   • VibeKitPresets.opencode() - OpenCode agent');

  console.log('\n📋 Available sandbox providers:');
  console.log('   • E2B - Secure cloud sandboxes');
  console.log('   • Daytona - Development environments');
  console.log('   • Northflank - Container platform');

  console.log('\n📋 Example usage patterns:');
  console.log(`
// Basic code generation
const result = await vibeKit.generateCode({
  prompt: "Create a simple web app that displays a list of users",
  mode: "code",
  history: [{ role: "user", content: "Use Next.js and ShadCN" }],
  callbacks: {
    onUpdate: (update) => console.log(update),
    onError: (error) => console.error(error),
  },
});

// Using our wrapper for convenience
const todoApp = await client.createTodoApp({
  framework: "react",
  styling: "tailwind",
  features: ["drag-and-drop", "categories", "due-dates"]
});

// Debugging code
const debugResult = await client.debugCode(code, errorMessage);

// Generating tests
const tests = await client.generateTests(code, "jest", "typescript");
  `);

  console.log('\n3️⃣ API Routes & Frontend Integration');
  console.log('------------------------------------');
  console.log('📁 Created files:');
  console.log('   • app/api/vibekit/generate/route.ts - REST API endpoint');
  console.log('   • src/components/VibeKitDemo.tsx - React component');
  console.log('   • src/lib/vibekit-client.ts - TypeScript wrapper');
  console.log('   • docs/VIBEKIT_GUIDE.md - Complete documentation');

  console.log('\n4️⃣ Environment Setup Required');
  console.log('------------------------------');
  console.log('🔑 Required environment variables:');
  console.log('   • OPENAI_API_KEY - For Codex/OpenCode agents');
  console.log('   • ANTHROPIC_API_KEY - For Claude agent');
  console.log('   • GEMINI_API_KEY - For Gemini agent');
  console.log('   • E2B_API_KEY - For E2B sandbox (get from https://e2b.dev)');
  console.log('   • GITHUB_TOKEN - For GitHub integration (optional)');

  console.log('\n✨ Next Steps:');
  console.log('1. Get API keys from the respective providers');
  console.log('2. Add them to your .env.local file');
  console.log('3. Run: pnpm vibekit:simple');
  console.log('4. Explore the API routes and React components');

  console.log('\n🎉 VibeKit SDK integration complete!');
  console.log('Ready to build secure AI coding agents in sandboxed environments.');
}

// Run the demo
if (require.main === module) {
  vibeKitDemo().catch(console.error);
}

export { vibeKitDemo }; 