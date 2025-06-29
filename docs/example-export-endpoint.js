// Example Express.js endpoint to receive chat history exports
// This shows how to set up an endpoint that the chat app can send data to

const express = require('express');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json({ limit: '10mb' })); // Increase limit for large chat histories

// CORS middleware (adjust origins as needed)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Endpoint to receive chat history
app.post('/chat-history', async (req, res) => {
  try {
    const { chatHistory, metadata, messages } = req.body;

    // Log received data
    console.log('Received chat export:', {
      theme: metadata.theme,
      messageCount: metadata.messageCount,
      timestamp: metadata.timestamp,
      historyLength: chatHistory.length,
    });

    // Example: Save to database
    // await saveChatHistory({
    //   chatHistory,
    //   metadata,
    //   messages,
    // });

    // Example: Save to file
    const fs = require('fs');
    const filename = `chat-export-${metadata.theme}-${Date.now()}.txt`;
    fs.writeFileSync(`./exports/${filename}`, chatHistory);

    // Example: Send to another service
    // await forwardToAnalytics({
    //   theme: metadata.theme,
    //   messageCount: metadata.messageCount,
    //   messages: messages,
    // });

    // Send success response
    res.json({
      success: true,
      message: 'Chat history received successfully',
      id: Date.now(), // Return a reference ID
    });

  } catch (error) {
    console.error('Error processing chat history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process chat history',
    });
  }
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Chat history receiver listening on port ${PORT}`);
});

// Example webhook for processing chat data
async function processWebhook(data) {
  // Example: Extract insights from chat
  const userQuestions = data.messages
    .filter(m => m.role === 'user')
    .map(m => m.content);

  // Example: Categorize by theme
  const themeStats = {
    theme: data.metadata.theme,
    totalMessages: data.metadata.messageCount,
    userMessages: userQuestions.length,
  };

  return themeStats;
} 