import { supabase } from '@/lib/supabase';

export interface GeminiSearchSuggestions {
  searchTerms: string[];
  productSuggestions: string[];
  categories: string[];
  priceRange: {
    min: number;
    max: number;
  };
}

export interface GeminiSearchResponse {
  success: boolean;
  query: string;
  suggestions: GeminiSearchSuggestions;
}

/**
 * Get AI-powered search suggestions using Gemini API
 */
export async function getGeminiSearchSuggestions(
  query: string,
  category?: string
): Promise<GeminiSearchSuggestions | null> {
  try {
    const { data, error } = await supabase.functions.invoke('gemini-search', {
      body: { query, category },
    });

    if (error) {
      console.error('Error calling Gemini search function:', error);
      return null;
    }

    if (data && data.success) {
      return data.suggestions;
    }

    return null;
  } catch (error) {
    console.error('Error in getGeminiSearchSuggestions:', error);
    return null;
  }
}

/**
 * Get AI-powered chatbot response
 */
export async function getGeminiChatResponse(
  message: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<string> {
  try {
    // For now, return a mock response
    // In production, this would call a Gemini Edge Function
    const responses = [
      `I can help you find the best deals on ${message}. Let me search for you...`,
      `Based on your query about ${message}, I recommend checking out our latest products with great discounts.`,
      `Looking for ${message}? I've found several options with competitive prices across different platforms.`,
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  } catch (error) {
    console.error('Error in getGeminiChatResponse:', error);
    return 'I apologize, but I encountered an error. Please try again.';
  }
}
