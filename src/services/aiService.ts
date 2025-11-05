import type { ChatMessage } from '@/types';

const API_URL = 'https://api-integrations.appmedo.com/app-7c9xvej0nta9/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse';
const APP_ID = import.meta.env.VITE_APP_ID || 'app-7c9xvej0nta9';

interface AIRequestContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk: (text: string) => void
): Promise<void> {
  const contents: AIRequestContent[] = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Id': APP_ID,
      },
      body: JSON.stringify({ contents }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (errorData.status === 999) {
        throw new Error(errorData.msg || 'API request failed');
      }
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('Response body is not readable');
    }

    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              onChunk(text);
            }
          } catch (e) {
            console.error('Error parsing SSE data:', e);
          }
        }
      }
    }
  } catch (error) {
    console.error('AI Service Error:', error);
    throw error;
  }
}

export function getProductRecommendationPrompt(query: string): string {
  return `You are PriceWise AI, a helpful shopping assistant. A user is asking: "${query}"

Please provide helpful product recommendations and shopping advice. If they're asking about specific products, suggest popular options in that category and mention key features to consider.

Keep your response conversational, helpful, and focused on helping them make informed purchasing decisions. If relevant, mention factors like price range, key features, and what to look for.`;
}
