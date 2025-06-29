#!/bin/bash

# Example curl commands for external endpoints that receive chat history as JSON
# These examples show what your external endpoint will receive from the Next.js app

# 1. Basic example - What your endpoint receives
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: finance\nExported at: 2024-01-15T10:00:00.000Z\nTotal messages: 4\n===================\n\n[1/15/2024, 10:00:00 AM] User: Hello, I need help with investing\n\n[1/15/2024, 10:00:15 AM] Assistant: I'\''d be happy to help you clarify your investment question! What specific aspect of investing would you like to know about?\n\n[1/15/2024, 10:00:30 AM] User: How do I start investing with $1000?\n\n[1/15/2024, 10:00:45 AM] Assistant: Great! Let me clarify a few things to ensure we get you the best advice:\n\n1. **Investment Timeline**: Are you looking to invest for the short-term (1-2 years), medium-term (3-5 years), or long-term (5+ years)?\n2. **Risk Tolerance**: How comfortable are you with potential fluctuations in value?\n3. **Investment Goals**: What are you hoping to achieve with this investment?\n4. **Current Financial Situation**: Do you have an emergency fund set aside?\n\nOnce I understand these details, your request will be ready to send to a financial expert."
  }'

# 2. Tech support conversation example
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: tech\nExported at: 2024-01-15T14:30:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 2:30:00 PM] User: My computer is running slow\n\n[1/15/2024, 2:30:15 PM] Assistant: I can help clarify your technical issue. Let me ask a few questions:\n\n1. What operating system are you using?\n2. How long has it been running slowly?\n3. Have you installed any new programs recently?\n4. Are there any specific tasks that cause the slowdown?"
  }'

# 3. With authentication header
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: general\nExported at: 2024-01-15T16:00:00.000Z\nTotal messages: 1\n===================\n\n[1/15/2024, 4:00:00 PM] User: Test message with authentication"
  }'

# 4. E-commerce conversation
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: ecommerce\nExported at: 2024-01-15T09:00:00.000Z\nTotal messages: 3\n===================\n\n[1/15/2024, 9:00:00 AM] User: What are the best practices for e-commerce SEO?\n\n[1/15/2024, 9:00:20 AM] Assistant: I'\''d like to help clarify your e-commerce SEO question. Could you tell me:\n\n1. **Business Stage**: Are you planning, launching, or growing an existing store?\n2. **Platform**: Which e-commerce platform are you using?\n3. **Product Type**: What kind of products do you sell?\n4. **Current Challenges**: Are there specific SEO issues you'\''re facing?\n\n[1/15/2024, 9:01:00 AM] User: I have a Shopify store selling handmade jewelry, been running for 6 months but not getting much organic traffic"
  }'

# 5. With file attachment mention
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: finance\nExported at: 2024-01-15T11:00:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 11:00:00 AM] User: Can you analyze this sales data?\n\n[File: sales-q4-2023.csv (125.3KB)]\n\n[1/15/2024, 11:00:30 AM] Assistant: I see you have sales data to analyze. To clarify your request:\n\n1. What specific insights are you looking for?\n2. Are you comparing to previous periods?\n3. Do you need help with specific metrics?\n4. What decisions will this analysis inform?"
  }'

# 6. Save response to file
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Chat History Export\n===================\nTheme: general\nExported at: 2024-01-15T15:00:00.000Z\nTotal messages: 1\n===================\n\n[1/15/2024, 3:00:00 PM] User: This chat will be saved"}' \
  -o response.json

# 7. Verbose output for debugging
curl -v -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Chat History Export\n===================\nTheme: general\nExported at: 2024-01-15T17:00:00.000Z\nTotal messages: 1\n===================\n\n[1/15/2024, 5:00:00 PM] User: Debug test"}'

# 8. Using a file for the body content
cat > chat_export.json << 'EOF'
{
  "query_text": "Chat History Export\n===================\nTheme: cooking\nExported at: 2024-01-15T18:00:00.000Z\nTotal messages: 3\n===================\n\n[1/15/2024, 6:00:00 PM] User: What's a good recipe for pasta carbonara?\n\n[1/15/2024, 6:00:30 PM] Assistant: I'd love to help clarify your pasta carbonara request! Let me ask:\n\n1. **Skill Level**: How experienced are you with cooking?\n2. **Dietary Restrictions**: Any allergies or dietary preferences?\n3. **Serving Size**: How many people are you cooking for?\n4. **Authenticity**: Do you want traditional Italian or are variations okay?\n5. **Equipment**: Do you have all basic kitchen equipment?\n\n[1/15/2024, 6:01:00 PM] User: I'm intermediate level, cooking for 4, want traditional Italian recipe"
}
EOF

curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d @chat_export.json

# 9. With custom headers for webhook processing
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: your-webhook-secret" \
  -H "X-User-ID: user123" \
  -H "X-Session-ID: session456" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: health\nExported at: 2024-01-15T20:00:00.000Z\nTotal messages: 2\n===================\n\n[1/15/2024, 8:00:00 PM] User: What are good exercises for lower back pain?\n\n[1/15/2024, 8:00:30 PM] Assistant: I want to help clarify your exercise needs for lower back pain. Please tell me:\n\n1. **Pain Duration**: How long have you been experiencing this pain?\n2. **Pain Level**: On a scale of 1-10, how severe is it?\n3. **Medical Consultation**: Have you seen a doctor about this?\n4. **Current Activity Level**: How active are you currently?\n5. **Previous Injuries**: Any past back injuries?\n\nRemember to consult a healthcare professional before starting any exercise program for pain management."
  }'

# 10. Pretty print with jq
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": "Test chat history"}' | jq '.

# 11. Testing empty query_text (should return error)
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"query_text": ""}'

# 12. Complete clarification example ready for expert
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query_text": "Chat History Export\n===================\nTheme: travel\nExported at: 2024-01-15T21:00:00.000Z\nTotal messages: 5\n===================\n\n[1/15/2024, 9:00:00 PM] User: I want to plan a trip\n\n[1/15/2024, 9:00:30 PM] Assistant: I'\''d love to help clarify your travel plans! Could you tell me:\n\n1. **Destination**: Where would you like to go?\n2. **Duration**: How long is your trip?\n3. **Budget**: What'\''s your approximate budget?\n4. **Travel Style**: Adventure, relaxation, cultural, etc?\n5. **Group Size**: How many people are traveling?\n\n[1/15/2024, 9:01:00 PM] User: Japan, 10 days, $3000 per person, cultural experience, 2 adults\n\n[1/15/2024, 9:01:30 PM] Assistant: Great! A few more details to clarify:\n\n1. **Travel Dates**: When are you planning to go?\n2. **Cities**: Any specific cities you want to visit?\n3. **Interests**: Temples, food, gardens, technology?\n4. **Accommodation**: Hotel, ryokan, or Airbnb preference?\n\n[1/15/2024, 9:02:00 PM] User: April 2024, Tokyo and Kyoto mainly, interested in temples and traditional food, prefer ryokan\n\n[1/15/2024, 9:02:30 PM] Assistant: Perfect! Your travel request is now fully clarified:\n\n- **Destination**: Japan (Tokyo and Kyoto)\n- **Duration**: 10 days in April 2024\n- **Budget**: $3000 per person (2 adults)\n- **Focus**: Cultural experience, temples, traditional food\n- **Accommodation**: Ryokan preference\n\nThis comprehensive request is ready to be sent to a travel expert who can create a detailed itinerary for your Japanese cultural journey!"
  }' 