// Example Express.js server to receive chat history exports
const express = require('express');
const app = express();

// Middleware to parse text body
app.use(express.text({ type: 'text/plain', limit: '10mb' }));

// Endpoint to receive chat history
app.post('/api/receive-chat', (req, res) => {
  try {
    // The body is now a plain text string
    const chatHistory = req.body;
    
    // Log the raw chat history
    console.log('=== Received Chat History ===');
    console.log(chatHistory);
    console.log('=== End of Chat History ===\n');
    
    // Parse metadata from the header section if needed
    const lines = chatHistory.split('\n');
    let theme = 'unknown';
    let exportDate = null;
    let messageCount = 0;
    
    // Extract metadata from header
    for (const line of lines) {
      if (line.startsWith('Theme:')) {
        theme = line.split(': ')[1].trim();
      } else if (line.startsWith('Exported at:')) {
        exportDate = line.split(': ')[1].trim();
      } else if (line.startsWith('Total messages:')) {
        messageCount = parseInt(line.split(': ')[1]);
      }
    }
    
    console.log('Parsed metadata:', {
      theme,
      exportDate,
      messageCount
    });
    
    // You can process the chat history here
    // For example:
    // - Save to database
    // - Send to another service
    // - Analyze the conversation
    // - Extract key information
    
    // Example: Extract all user messages
    const userMessages = [];
    const assistantMessages = [];
    
    lines.forEach(line => {
      const userMatch = line.match(/\[.*\] User: (.*)/);
      const assistantMatch = line.match(/\[.*\] Assistant: (.*)/);
      
      if (userMatch) {
        userMessages.push(userMatch[1]);
      } else if (assistantMatch) {
        assistantMessages.push(assistantMatch[1]);
      }
    });
    
    console.log(`Found ${userMessages.length} user messages and ${assistantMessages.length} assistant messages`);
    
    // Send success response
    res.status(200).send('Chat history received successfully');
  } catch (error) {
    console.error('Error processing chat history:', error);
    res.status(500).send('Error processing chat history');
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Chat history receiver listening on port ${PORT}`);
  console.log(`POST /api/receive-chat - Receive chat history exports`);
  console.log(`GET  /health - Health check`);
});

// Example usage with authentication
/*
app.post('/api/receive-chat', (req, res) => {
  // Check for authentication
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send('Unauthorized');
  }
  
  const token = authHeader.substring(7);
  if (token !== process.env.API_TOKEN) {
    return res.status(401).send('Invalid token');
  }
  
  // Process the chat history...
});
*/

// Example: Save to file
/*
const fs = require('fs');
const path = require('path');

app.post('/api/receive-chat', (req, res) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `chat-export-${timestamp}.txt`;
  const filepath = path.join(__dirname, 'exports', filename);
  
  fs.writeFileSync(filepath, req.body);
  console.log(`Saved chat history to ${filename}`);
  
  res.status(200).send('Chat history saved');
});
*/ 