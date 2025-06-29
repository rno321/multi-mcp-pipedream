# Curl Examples for External Chat History Endpoint

This document provides example curl commands showing what your external endpoint will receive when the Next.js app sends chat history.

## Request Format

The external endpoint will receive:
- **Method**: POST
- **Content-Type**: text/plain
- **Body**: Plain text string containing formatted chat history

## Basic Example

Your external endpoint will receive a request like this:

```bash
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: finance
Exported at: 2024-01-15T10:00:00.000Z
Total messages: 2
===================

[1/15/2024, 10:00:00 AM] User: Hello, I need help with investing

[1/15/2024, 10:00:15 AM] Assistant: I'\''d be happy to help you with investing! What specific aspect would you like to know about?'
```

## Body Format

The text body follows this structure:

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
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: finance
Exported at: 2024-01-15T10:00:00.000Z
Total messages: 2
===================

[1/15/2024, 10:00:00 AM] User: How do I start investing with $1000?

[1/15/2024, 10:00:30 AM] Assistant: Great question! Here are some steps:
1. Open a brokerage account
2. Start with index funds
3. Consider dollar-cost averaging'
```

### Tech Support Theme
```bash
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: tech
Exported at: 2024-01-15T14:30:00.000Z
Total messages: 2
===================

[1/15/2024, 2:30:00 PM] User: My computer is running slow

[1/15/2024, 2:30:15 PM] Assistant: I can help! Let me ask:
1. What OS are you using?
2. When did this start?'
```

## With Authentication

If your endpoint requires authentication:

```bash
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -d 'Chat History Export
===================
Theme: general
Exported at: 2024-01-15T16:00:00.000Z
Total messages: 1
===================

[1/15/2024, 4:00:00 PM] User: Authenticated message'
```

## Handling the Request in Your Endpoint

### Node.js Express Example
```javascript
app.post('/api/receive-chat', (req, res) => {
  // Raw text body
  const chatHistory = req.body; // This is the plain text string
  
  // Parse the header section if needed
  const lines = chatHistory.split('\n');
  const theme = lines.find(l => l.startsWith('Theme:'))?.split(': ')[1];
  
  // Process the chat history
  console.log('Received chat history:', chatHistory);
  
  res.send('OK');
});
```

### Python Flask Example
```python
from flask import Flask, request

app = Flask(__name__)

@app.route('/api/receive-chat', methods=['POST'])
def receive_chat():
    # Get the plain text body
    chat_history = request.get_data(as_text=True)
    
    # Parse if needed
    lines = chat_history.split('\n')
    theme_line = next((l for l in lines if l.startswith('Theme:')), None)
    theme = theme_line.split(': ')[1] if theme_line else 'unknown'
    
    # Process the chat history
    print(f"Received chat history with theme: {theme}")
    
    return 'OK', 200
```

## With Custom Headers

You can add custom headers for webhook processing:

```bash
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -H "X-Webhook-Secret: your-webhook-secret" \
  -H "X-User-ID: user123" \
  -H "X-Session-ID: session456" \
  -d 'Chat History Export
===================
Theme: general
Exported at: 2024-01-15T20:00:00.000Z
Total messages: 1
===================

[1/15/2024, 8:00:00 PM] User: Message with custom headers'
```

## Testing Your Endpoint

To test that your endpoint correctly receives the text body:

```bash
# 1. Save a test file
echo 'Chat History Export
===================
Theme: test
Exported at: 2024-01-15T10:00:00.000Z
Total messages: 1
===================

[1/15/2024, 10:00:00 AM] User: Test message' > test_chat.txt

# 2. Send it to your endpoint
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  --data-binary @test_chat.txt

# 3. Check verbose output
curl -v -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Test chat history'
```

## Environment Configuration

In your Next.js app's `.env.local` file:
```
CHAT_HISTORY_ENDPOINT=https://your-endpoint.com/api/receive-chat
```

The Next.js app will automatically send chat history to this endpoint when users click the "Send" button. 