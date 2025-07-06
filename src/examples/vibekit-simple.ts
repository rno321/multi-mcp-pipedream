import { VibeKit, VibeConfig } from "@vibe-kit/sdk";

async function simpleVibeKitExample() {
  console.log('🚀 Simple VibeKit Example (Following Official Docs)');
  console.log('=====================================================\n');

  // Step 1: Configure your VibeKit client (exact pattern from docs)
  const config: VibeConfig = {
    agent: {
      type: "codex",
      model: {
        apiKey: process.env.OPENAI_API_KEY || "sk-proj-****",
      },
    },
    environment: {
      e2b: {
        apiKey: process.env.E2B_API_KEY || "e2b_****",
      },
    },
    github: {
      token: process.env.GITHUB_TOKEN || "ghp_****",
      repository: "superagent-ai/vibekit",
    },
  };

  const vibeKit = new VibeKit(config);

  try {
    console.log('📝 Generating a simple web app...');
    
    // Step 2: Trigger the agent in code mode (exact pattern from docs)
    const result = await vibeKit.generateCode({
      prompt: "Create a simple web app that displays a list of users",
      mode: "code",
      history: [{ role: "user", content: "Use Next.js and ShadCN" }],
      callbacks: {
        // Streaming callbacks
        onUpdate: (update) => {
          console.log('📡 Update:', update);
        },
        onError: (error) => {
          console.error("❌ Error:", error);
        },
      },
    });

    console.log('\n✅ Generation completed!');
    console.log('📊 Result:', result);

  } catch (error) {
    console.error('❌ Failed to generate code:', error);
  } finally {
    // Clean up
    try {
      await vibeKit.kill();
      console.log('\n🧹 Sandbox cleaned up');
    } catch (cleanupError) {
      console.error('⚠️ Cleanup error:', cleanupError);
    }
  }
}

// Run the example
if (require.main === module) {
  simpleVibeKitExample().catch(console.error);
}

export { simpleVibeKitExample }; 