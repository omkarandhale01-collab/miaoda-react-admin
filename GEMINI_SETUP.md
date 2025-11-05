# Gemini API Integration Setup

This application uses Google's Gemini AI to provide intelligent search suggestions and enhanced product recommendations.

## Features

- **AI-Powered Search Suggestions**: Get related search terms and product suggestions based on your query
- **Smart Price Estimates**: AI predicts price ranges for products you're searching for
- **Enhanced Product Discovery**: Find products more easily with AI-generated recommendations

## Setup Instructions

### 1. Get Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Add API Key to Supabase

The Gemini API key needs to be stored as a secret in Supabase Edge Functions:

```bash
# Using Supabase CLI (if you have it installed)
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

Or you can add it through the Supabase Dashboard:
1. Go to your Supabase project dashboard
2. Navigate to Edge Functions → Secrets
3. Add a new secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your Gemini API key

### 3. How It Works

When you search for a product:
1. The search query is sent to the Gemini Edge Function
2. Gemini AI analyzes your query and generates:
   - Related search terms
   - Specific product suggestions
   - Relevant categories
   - Estimated price range in INR
3. These suggestions appear on the search results page
4. Click on any suggestion to refine your search

## API Usage

The Gemini API is called through a Supabase Edge Function located at:
- `supabase/functions/gemini-search/index.ts`

The function is invoked from:
- `src/services/geminiService.ts`

## Important Notes

- **Free Tier**: Gemini API has a generous free tier (60 requests per minute)
- **Privacy**: Your API key is stored securely in Supabase and never exposed to the client
- **Fallback**: If the API is not configured, the app will still work with basic search functionality

## Testing

To test the Gemini integration:
1. Search for any product (e.g., "laptop", "smartphone", "headphones")
2. You should see an "AI-Powered Suggestions" card appear
3. The card will show:
   - Related search terms (clickable badges)
   - Product suggestions (clickable badges)
   - Estimated price range

## Troubleshooting

### No AI suggestions appearing?
- Check that your GEMINI_API_KEY is set correctly in Supabase secrets
- Check the browser console for any error messages
- Verify that the Edge Function is deployed successfully

### API quota exceeded?
- Gemini free tier allows 60 requests per minute
- If you exceed this, wait a minute and try again
- Consider upgrading to a paid plan for higher limits

## Future Enhancements

Potential improvements for the Gemini integration:
- Real-time product data fetching from e-commerce APIs
- Image-based product search using Gemini Vision
- Personalized recommendations based on search history
- Multi-language support for search queries
- Price prediction and trend analysis
