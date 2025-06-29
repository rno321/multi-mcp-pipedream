// Example Express.js server to receive chat history exports
const express = require('express');
const app = express();

// Middleware to parse JSON body
app.use(express.json({ limit: '10mb' }));

// Endpoint to receive chat history
app.post('/query', (req, res) => {
  try {
    // Extract query_text from JSON body
    const { query_text } = req.body;
    
    if (!query_text) {
      return res.status(400).json({ error: 'query_text is required' });
    }
    
    // Log the raw chat history
    console.log('=== Received Chat History ===');
    console.log(query_text);
    console.log('=== End of Chat History ===\n');
    
    // Parse metadata from the header section if needed
    const lines = query_text.split('\n');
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
    res.json({ 
      status: 'received',
      theme,
      messageCount,
      message: 'Chat history processed successfully'
    });
  } catch (error) {
    console.error('Error processing chat history:', error);
    res.status(500).json({ error: 'Failed to process chat history' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Chat history receiver listening on port ${PORT}`);
  console.log(`POST /query - Receive chat history exports`);
  console.log(`GET  /health - Health check`);
});

// Example usage with authentication
/*
app.post('/query', (req, res) => {
  // Check for authentication
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const token = authHeader.substring(7);
  if (token !== process.env.API_TOKEN) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  // Process the chat history...
});
*/

// Example: Save to file
/*
const fs = require('fs');
const path = require('path');

app.post('/query', (req, res) => {
  const { query_text } = req.body;
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `chat-export-${timestamp}.txt`;
  const filepath = path.join(__dirname, 'exports', filename);
  
  fs.writeFileSync(filepath, query_text);
  console.log(`Saved chat history to ${filename}`);
  
  res.json({ status: 'saved', filename });
});
*/

// Example: Forward to another service
/*
const axios = require('axios');

app.post('/query', async (req, res) => {
  const { query_text } = req.body;
  
  try {
    // Forward to expert agent API
    const expertResponse = await axios.post('https://expert-agent-api.com/analyze', {
      conversation: query_text,
      requestType: 'clarified_request'
    });
    
    res.json({ 
      status: 'forwarded',
      expertResponse: expertResponse.data
    });
  } catch (error) {
    console.error('Failed to forward to expert:', error);
    res.status(500).json({ error: 'Failed to forward to expert agent' });
  }
});
*/ 