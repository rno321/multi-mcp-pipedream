import { VibeKitClient, createVibeKitClient, VibeKitPresets } from '../lib/vibekit-client.js';

// Example: Basic VibeKit setup and usage
async function basicExample() {
  console.log('🚀 Basic VibeKit Example');
  console.log('========================\n');

  // Create a VibeKit client using OpenAI Codex
  const client = createVibeKitClient(VibeKitPresets.codex(
    process.env.OPENAI_API_KEY || 'sk-proj-your-api-key-here',
    process.env.E2B_API_KEY // Optional E2B sandbox
  ));

  try {
    // Generate a simple web app
    console.log('📝 Generating a simple web app...');
    const result = await client.generateCode({
      prompt: "Create a simple web app that displays a list of users",
      mode: "code",
      history: [
        { role: "user", content: "Use Next.js and ShadCN for styling" }
      ]
    });

    console.log('✅ Code generated successfully!');
    console.log('Generated files:', result.files?.length || 0);
    console.log('Execution time:', result.metadata?.executionTime || 0, 'ms');
    
    if (result.code) {
      console.log('\n📄 Generated Code Preview:');
      console.log(result.code.substring(0, 500) + '...');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Example: Streaming code generation with callbacks
async function streamingExample() {
  console.log('\n🌊 Streaming Example');
  console.log('====================\n');

  const client = createVibeKitClient(VibeKitPresets.claudeCode(
    process.env.ANTHROPIC_API_KEY || 'your-claude-api-key-here'
  ));

  try {
    console.log('📝 Generating React component with streaming...');
    
    const result = await client.generateCodeStream(
      {
        prompt: "Create a React component for a modern dashboard with charts",
        mode: "code",
        language: "typescript",
        history: [
          { role: "user", content: "Use TypeScript and include responsive design" }
        ]
      },
      {
        onUpdate: (update) => {
          console.log('📡 Update received:', update.type || 'progress');
        },
        onError: (error) => {
          console.error('❌ Streaming error:', error.message);
        },
        onComplete: (result) => {
          console.log('✅ Streaming completed!');
          console.log('Final result received with', result.files?.length || 0, 'files');
        }
      }
    );

    console.log('\n📊 Final Result:');
    console.log('- Execution time:', result.metadata?.executionTime || 0, 'ms');
    console.log('- Tokens used:', result.metadata?.tokensUsed || 0);
    console.log('- Sandbox ID:', result.metadata?.sandboxId || 'N/A');

  } catch (error) {
    console.error('❌ Streaming error:', error);
  }
}

// Example: Todo app creation with customizations
async function todoAppExample() {
  console.log('\n📋 Todo App Example');
  console.log('===================\n');

  const client = createVibeKitClient(VibeKitPresets.codex(
    process.env.OPENAI_API_KEY || 'your-openai-api-key-here',
    process.env.E2B_API_KEY
  ));

  try {
    console.log('📝 Creating a customized todo app...');
    
    const result = await client.createTodoApp({
      framework: "react",
      styling: "Tailwind CSS",
      features: [
        "drag and drop",
        "categories",
        "due dates",
        "priority levels",
        "dark mode"
      ]
    });

    console.log('✅ Todo app generated successfully!');
    
    if (result.files) {
      console.log('\n📁 Generated Files:');
      result.files.forEach((file, index) => {
        console.log(`${index + 1}. ${file.path}`);
      });
    }

  } catch (error) {
    console.error('❌ Todo app generation error:', error);
  }
}

// Example: Code debugging and refactoring
async function debuggingExample() {
  console.log('\n🐛 Debugging Example');
  console.log('====================\n');

  const client = createVibeKitClient(VibeKitPresets.claudeCode(
    process.env.ANTHROPIC_API_KEY || 'your-claude-api-key-here'
  ));

  const buggyCode = `
function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i <= items.length; i++) {
    total += items[i].price;
  }
  return total;
}
  `;

  try {
    console.log('🔍 Debugging buggy code...');
    
    const debugResult = await client.debugCode(
      buggyCode,
      "TypeError: Cannot read property 'price' of undefined"
    );

    console.log('✅ Debug completed!');
    if (debugResult.code) {
      console.log('\n🔧 Fixed Code:');
      console.log(debugResult.code);
    }

    // Now refactor the fixed code
    console.log('\n🔄 Refactoring the code...');
    
    const refactorResult = await client.refactorCode(
      debugResult.code || buggyCode,
      "Make it more functional and add TypeScript types",
      "typescript"
    );

    console.log('✅ Refactoring completed!');
    if (refactorResult.code) {
      console.log('\n✨ Refactored Code:');
      console.log(refactorResult.code);
    }

  } catch (error) {
    console.error('❌ Debugging/refactoring error:', error);
  }
}

// Example: GitHub integration
async function githubIntegrationExample() {
  console.log('\n🐙 GitHub Integration Example');
  console.log('=============================\n');

  // Create client with GitHub integration
  const baseConfig = VibeKitPresets.codex(
    process.env.OPENAI_API_KEY || 'your-openai-api-key-here'
  );

  const clientWithGitHub = createVibeKitClient(
    VibeKitPresets.withGitHub(
      baseConfig,
      process.env.GITHUB_TOKEN || 'your-github-token-here',
      'your-username/your-repo'
    )
  );

  try {
    console.log('📝 Generating code for GitHub integration...');
    
    // Generate some code
    const result = await clientWithGitHub.generateCode({
      prompt: "Create a utility function for API rate limiting",
      mode: "code",
      language: "typescript"
    });

    if (result.code) {
      console.log('✅ Code generated successfully!');
      
      // Push to a new branch
      console.log('📤 Pushing to GitHub branch...');
      await clientWithGitHub.pushToBranch(
        'feature/api-rate-limiting',
        'Add API rate limiting utility function'
      );
      
      // Create a pull request
      console.log('🔄 Creating pull request...');
      await clientWithGitHub.createPullRequest(
        'Add API Rate Limiting Utility',
        'This PR adds a utility function for handling API rate limiting with exponential backoff.',
        'feature/api-rate-limiting'
      );
      
      console.log('✅ GitHub integration completed!');
    }

  } catch (error) {
    console.error('❌ GitHub integration error:', error);
  }
}

// Example: Sandbox management
async function sandboxManagementExample() {
  console.log('\n🏗️ Sandbox Management Example');
  console.log('==============================\n');

  const client = createVibeKitClient(VibeKitPresets.codex(
    process.env.OPENAI_API_KEY || 'your-openai-api-key-here',
    process.env.E2B_API_KEY
  ));

  try {
    // Get sandbox host
    console.log('🌐 Getting sandbox host...');
    const host = await client.getHost();
    console.log('Sandbox host:', host);

    // Execute a command in the sandbox
    console.log('\n⚡ Executing command in sandbox...');
    const commandResult = await client.executeCommand('npm --version');
    console.log('Command result:', commandResult);

    // Run tests
    console.log('\n🧪 Running tests...');
    const testResult = await client.runTests('npm test');
    console.log('Test result:', testResult);

    // Get session info
    console.log('\n📊 Getting session info...');
    const session = await client.getSession();
    console.log('Session:', session);

    // Pause and resume sandbox
    console.log('\n⏸️ Pausing sandbox...');
    await client.pause();
    
    console.log('▶️ Resuming sandbox...');
    await client.resume();
    
    console.log('✅ Sandbox management completed!');

  } catch (error) {
    console.error('❌ Sandbox management error:', error);
  }
}

// Example: Question and answer mode
async function questionAnswerExample() {
  console.log('\n❓ Question & Answer Example');
  console.log('============================\n');

  const client = createVibeKitClient(VibeKitPresets.geminiCLI(
    process.env.GEMINI_API_KEY || 'your-gemini-api-key-here'
  ));

  const codeContext = `
const express = require('express');
const app = express();

app.get('/api/users', (req, res) => {
  // TODO: Implement user fetching logic
  res.json({ users: [] });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
  `;

  try {
    console.log('🤔 Asking questions about the code...');
    
    const questions = [
      "How can I add authentication middleware to this Express app?",
      "What's the best way to handle errors in this API?",
      "How should I structure the database queries for the users endpoint?"
    ];

    for (let i = 0; i < questions.length; i++) {
      console.log(`\n❓ Question ${i + 1}: ${questions[i]}`);
      
      const answer = await client.askQuestion(questions[i], codeContext);
      
      if (answer.answer) {
        console.log(`💡 Answer: ${answer.answer.substring(0, 200)}...`);
      }
    }

    console.log('\n✅ Q&A session completed!');

  } catch (error) {
    console.error('❌ Q&A error:', error);
  }
}

// Main function to run all examples
async function main() {
  console.log('🎯 VibeKit SDK Examples');
  console.log('========================\n');
  
  console.log('This script demonstrates various VibeKit SDK capabilities.');
  console.log('Make sure to set your API keys in environment variables:\n');
  console.log('- OPENAI_API_KEY (for Codex)');
  console.log('- ANTHROPIC_API_KEY (for Claude)');
  console.log('- GEMINI_API_KEY (for Gemini)');
  console.log('- E2B_API_KEY (optional, for E2B sandbox)');
  console.log('- GITHUB_TOKEN (optional, for GitHub integration)\n');

  const examples = [
    { name: 'Basic Example', fn: basicExample },
    { name: 'Streaming Example', fn: streamingExample },
    { name: 'Todo App Example', fn: todoAppExample },
    { name: 'Debugging Example', fn: debuggingExample },
    { name: 'GitHub Integration Example', fn: githubIntegrationExample },
    { name: 'Sandbox Management Example', fn: sandboxManagementExample },
    { name: 'Question & Answer Example', fn: questionAnswerExample },
  ];

  // Run examples based on command line argument or run all
  const exampleToRun = process.argv[2];
  
  if (exampleToRun) {
    const example = examples.find(ex => 
      ex.name.toLowerCase().includes(exampleToRun.toLowerCase())
    );
    
    if (example) {
      await example.fn();
    } else {
      console.log('❌ Example not found. Available examples:');
      examples.forEach((ex, i) => console.log(`${i + 1}. ${ex.name}`));
    }
  } else {
    // Run all examples
    for (const example of examples) {
      try {
        await example.fn();
        await new Promise(resolve => setTimeout(resolve, 1000)); // Brief pause between examples
      } catch (error) {
        console.error(`❌ Error in ${example.name}:`, error.message);
      }
    }
  }

  console.log('\n🎉 Examples completed!');
  console.log('\nTo run a specific example, use:');
  console.log('npm run vibekit:example <example-name>');
  console.log('\nExample: npm run vibekit:example basic');
}

// Run the examples
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export {
  basicExample,
  streamingExample,
  todoAppExample,
  debuggingExample,
  githubIntegrationExample,
  sandboxManagementExample,
  questionAnswerExample,
}; 