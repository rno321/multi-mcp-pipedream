#!/bin/bash

# Example curl commands for external endpoints that receive chat history as plain text
# These examples show what your external endpoint will receive from the Next.js app

# 1. Basic example - What your endpoint receives
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: finance
Exported at: 2024-01-15T10:00:00.000Z
Total messages: 4
===================

[1/15/2024, 10:00:00 AM] User: Hello, I need help with investing

[1/15/2024, 10:00:15 AM] Assistant: I'\''d be happy to help you with investing! What specific aspect of investing would you like to know about?

[1/15/2024, 10:00:30 AM] User: How do I start investing with $1000?

[1/15/2024, 10:00:45 AM] Assistant: Great question! Here are some steps to start investing with $1000:

1. **Emergency Fund First**: Ensure you have 3-6 months of expenses saved
2. **Open a Brokerage Account**: Consider low-fee options like Vanguard, Fidelity, or Charles Schwab
3. **Start with Index Funds**: Low-cost, diversified options like S&P 500 index funds
4. **Consider ETFs**: Exchange-traded funds offer flexibility and diversification
5. **Dollar-Cost Averaging**: Invest regularly rather than all at once

Would you like more details on any of these options?'

# 2. Tech support conversation example
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: tech
Exported at: 2024-01-15T14:30:00.000Z
Total messages: 2
===================

[1/15/2024, 2:30:00 PM] User: My computer is running slow

[1/15/2024, 2:30:15 PM] Assistant: I can help you speed up your computer. Let me ask a few questions:

1. What operating system are you using?
2. How long has it been running slowly?
3. Have you installed any new programs recently?'

# 3. With authentication header
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -d 'Chat History Export
===================
Theme: general
Exported at: 2024-01-15T16:00:00.000Z
Total messages: 1
===================

[1/15/2024, 4:00:00 PM] User: Test message with authentication'

# 4. E-commerce conversation
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: ecommerce
Exported at: 2024-01-15T09:00:00.000Z
Total messages: 2
===================

[1/15/2024, 9:00:00 AM] User: What are the best practices for e-commerce SEO?

[1/15/2024, 9:00:20 AM] Assistant: Here are key e-commerce SEO best practices:

1. **Product Page Optimization**
   - Unique product descriptions
   - High-quality images with alt text
   - Customer reviews

2. **Technical SEO**
   - Fast page load times
   - Mobile-responsive design
   - SSL certificate

3. **Keyword Research**
   - Long-tail product keywords
   - Category page optimization
   - Search intent matching'

# 5. With file attachment mention
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: finance
Exported at: 2024-01-15T11:00:00.000Z
Total messages: 2
===================

[1/15/2024, 11:00:00 AM] User: Can you analyze this sales data?

[File: sales-q4-2023.csv (125.3KB)]

[1/15/2024, 11:00:30 AM] Assistant: I see you'\''ve attached a Q4 2023 sales data file. While I cannot directly process the CSV file in this example, I can guide you on how to analyze it:

1. Look for sales trends by month
2. Identify top-performing products
3. Compare with previous quarters
4. Calculate growth rates'

# 6. Save response to file
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: general
Exported at: 2024-01-15T15:00:00.000Z
Total messages: 1
===================

[1/15/2024, 3:00:00 PM] User: This chat will be saved' \
  -o response.txt

# 7. Verbose output for debugging
curl -v -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -d 'Chat History Export
===================
Theme: general
Exported at: 2024-01-15T17:00:00.000Z
Total messages: 1
===================

[1/15/2024, 5:00:00 PM] User: Debug test'

# 8. Using a file for the body content
echo 'Chat History Export
===================
Theme: cooking
Exported at: 2024-01-15T18:00:00.000Z
Total messages: 2
===================

[1/15/2024, 6:00:00 PM] User: What'\''s a good recipe for pasta carbonara?

[1/15/2024, 6:00:30 PM] Assistant: Here'\''s a classic pasta carbonara recipe:

Ingredients:
- 400g spaghetti
- 200g guanciale (or pancetta)
- 4 egg yolks
- 100g Pecorino Romano cheese
- Black pepper

Instructions:
1. Cook pasta al dente
2. Crisp the guanciale
3. Mix egg yolks with cheese
4. Combine everything off heat' > chat_export.txt

curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  --data-binary @chat_export.txt

# 9. With custom headers for webhook processing
curl -X POST https://your-endpoint.com/api/receive-chat \
  -H "Content-Type: text/plain" \
  -H "X-Webhook-Secret: your-webhook-secret" \
  -H "X-User-ID: user123" \
  -H "X-Session-ID: session456" \
  -d 'Chat History Export
===================
Theme: health
Exported at: 2024-01-15T20:00:00.000Z
Total messages: 1
===================

[1/15/2024, 8:00:00 PM] User: What are good exercises for lower back pain?' 