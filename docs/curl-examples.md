# Curl Examples for External Chat History Endpoint

This document provides example curl commands showing what your external endpoint will receive when the Next.js app sends chat history.

## Request Format

The external endpoint will receive:
- **Method**: POST
- **Content-Type**: application/json
- **Body**: JSON object with `query_text` field containing the formatted chat history

## Basic Example

Your external endpoint will receive a request like this:

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: finance\nExported at: 2024-01-15T10:00:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 10:00:00 AM] User: Hello, I need help with investing\n\n[1/15/2024, 10:00:15 AM] Assistant: I'\''d be happy to help you clarify your investment question. What specific aspect would you like to know about?"
  }'
```

## Body Format

The JSON body contains:
```json
{
  "query_text": "string containing the entire chat history"
}
```

The `query_text` field contains a formatted string with this structure:

```
Chat History Export
===================
Theme: [theme_name]
Exported at: [ISO_timestamp]
Total messages: [count]
===================

[timestamp] User: [message]

[timestamp] Assistant: [message]
```

## Examples by Theme

### Finance Theme
```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: finance\nExported at: 2024-01-15T10:00:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 10:00:00 AM] User: How do I start investing with $1000?\n\n[1/15/2024, 10:00:30 AM] Assistant: Great question! Let me clarify a few things:\n- What is your investment timeline?\n- What is your risk tolerance?\n- Do you have any specific investment goals?"
  }'
```

### Tech Support Theme
```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: tech\nExported at: 2024-01-15T14:30:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 2:30:00 PM] User: My computer is running slow\n\n[1/15/2024, 2:30:15 PM] Assistant: I can help clarify your issue. Let me ask:\n- What OS are you using?\n- When did this start?\n- Any recent software installations?"
  }'
```

## With Authentication

If your endpoint requires authentication:

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: general\nExported at: 2024-01-15T16:00:00.000Z\nTotal messages: 1\n===================\n\n[1/15/2024, 4:00:00 PM] User: Authenticated message"
  }'
```

## Handling the Request in Your Endpoint

### Python FastAPI Example
```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class QueryRequest(BaseModel):
    query_text: str

@app.post("/query")
async def receive_query(request: QueryRequest):
    # Access the chat history
    chat_history = request.query_text
    
    # Parse metadata if needed
    lines = chat_history.split('\n')
    theme = None
    for line in lines:
        if line.startswith('Theme:'):
            theme = line.split(': ')[1]
            break
    
    # Process the chat history
    print(f"Received chat history with theme: {theme}")
    
    return {"status": "received", "theme": theme}
```

### Node.js Express Example
```javascript
const express = require('express');
const app = express();

app.use(express.json());

app.post('/query', (req, res) => {
  // Extract the chat history from query_text
  const { query_text } = req.body;
  
  if (!query_text) {
    return res.status(400).json({ error: 'query_text is required' });
  }
  
  // Parse the header section if needed
  const lines = query_text.split('\n');
  const theme = lines.find(l => l.startsWith('Theme:'))?.split(': ')[1];
  
  // Process the chat history
  console.log('Received chat history:', query_text);
  console.log('Theme:', theme);
  
  res.json({ status: 'received', theme });
});
```

### Python Flask Example
```python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/query', methods=['POST'])
def receive_query():
    # Get JSON data
    data = request.get_json()
    
    if not data or 'query_text' not in data:
        return jsonify({'error': 'query_text is required'}), 400
    
    chat_history = data['query_text']
    
    # Parse if needed
    lines = chat_history.split('\n')
    theme_line = next((l for l in lines if l.startswith('Theme:')), None)
    theme = theme_line.split(': ')[1] if theme_line else 'unknown'
    
    # Process the chat history
    print(f"Received chat history with theme: {theme}")
    
    return jsonify({'status': 'received', 'theme': theme})
```

## With Custom Headers

You can add custom headers for webhook processing:

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: your-webhook-secret" \
  -H "X-User-ID: user123" \
  -H "X-Session-ID: session456" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: general\nExported at: 2024-01-15T20:00:00.000Z\nTotal messages: 1\n===================\n\n[1/15/2024, 8:00:00 PM] User: Message with custom headers"
  }'
```

## Testing Your Endpoint

To test that your endpoint correctly receives the JSON body:

```bash
# 1. Simple test
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Test chat history"}'

# 2. Pretty print response with jq
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Test chat history"}' | jq '.'

# 3. Save response to file
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Test chat history"}' \
  -o response.json

# 4. Verbose output for debugging
curl -v -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Test chat history"}'
```

## Environment Configuration

In your Next.js app's `.env.local` file:
```
CHAT_HISTORY_ENDPOINT=http://localhost:8000/query
```

The Next.js app will automatically send chat history to this endpoint when users click the "Send" button. 