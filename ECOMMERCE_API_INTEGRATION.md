# E-Commerce API Integration Guide

This document explains how to integrate real-time product data from Indian e-commerce platforms.

## Current Status

The application currently uses **mock data** for demonstration purposes. To make it production-ready with real-time prices and product information, you need to integrate with e-commerce APIs.

## Recommended API Services

### 1. RapidAPI - Real-Time Product Search
**Best for**: Multi-platform product search with real-time data

- **Service**: Real-Time Product Search API
- **URL**: https://rapidapi.com/letscrape-6bRBa3QguO5/api/real-time-product-search
- **Features**:
  - Search products across Amazon, Flipkart, eBay, Walmart
  - Real-time pricing and availability
  - Product images and specifications
  - Seller ratings and reviews

**Pricing**: Free tier available (100 requests/month)

### 2. Price API by Metoda
**Best for**: Price monitoring and comparison

- **Service**: Price API
- **URL**: https://www.priceapi.com
- **Features**:
  - Real-time price tracking
  - Product specifications
  - Shipping costs
  - Availability status
  - Historical price data

**Pricing**: Starts at $49/month

### 3. APISCRAPY E-commerce API
**Best for**: Indian e-commerce platforms

- **Service**: APISCRAPY
- **URL**: https://apiscrapy.com/ecommerce-apis/
- **Features**:
  - Flipkart, Amazon India, Snapdeal support
  - Real-time product data
  - Price and inventory updates
  - Product reviews and ratings

**Pricing**: Custom pricing based on usage

### 4. SellerApp E-commerce Data API
**Best for**: Comprehensive marketplace data

- **Service**: SellerApp
- **URL**: https://www.sellerapp.com/ecommerce-data-api.html
- **Features**:
  - 45+ marketplaces including Indian platforms
  - Historical pricing data
  - Competitor analysis
  - Product trends

**Pricing**: Contact for pricing

## Integration Architecture

### Step 1: Create Supabase Edge Function

Create a new Edge Function to handle API calls securely:

```typescript
// supabase/functions/fetch-products/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const RAPIDAPI_KEY = Deno.env.get('RAPIDAPI_KEY');

serve(async (req) => {
  const { query, category } = await req.json();

  // Call RapidAPI
  const response = await fetch(
    `https://real-time-product-search.p.rapidapi.com/search?q=${encodeURIComponent(query)}&country=in`,
    {
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY!,
        'X-RapidAPI-Host': 'real-time-product-search.p.rapidapi.com'
      }
    }
  );

  const data = await response.json();

  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### Step 2: Store API Keys in Supabase Secrets

```bash
# Add your API keys as secrets
supabase secrets set RAPIDAPI_KEY=your_rapidapi_key_here
supabase secrets set PRICEAPI_KEY=your_priceapi_key_here
```

### Step 3: Update Product Service

Modify `src/services/productService.ts` to call the Edge Function:

```typescript
import { supabase } from '@/lib/supabase';

export async function searchProductsRealTime(query: string, filters?: SearchFilters) {
  try {
    const { data, error } = await supabase.functions.invoke('fetch-products', {
      body: { query, filters }
    });

    if (error) throw error;

    // Transform API response to match our Product type
    return transformAPIResponse(data);
  } catch (error) {
    console.error('Error fetching real-time products:', error);
    // Fallback to mock data
    return searchProducts(query, filters);
  }
}
```

### Step 4: Implement Caching

To reduce API calls and costs, implement caching:

```sql
-- Create a products cache table
CREATE TABLE product_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  filters jsonb,
  data jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL
);

-- Create index for faster lookups
CREATE INDEX idx_product_cache_query ON product_cache(query);
CREATE INDEX idx_product_cache_expires ON product_cache(expires_at);

-- Auto-delete expired cache
CREATE OR REPLACE FUNCTION delete_expired_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM product_cache WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql;
```

## Implementation Steps

### 1. Choose Your API Provider
- Sign up for an account with your chosen provider
- Get your API key
- Review the API documentation

### 2. Set Up Edge Function
```bash
# Create the function
mkdir -p supabase/functions/fetch-products

# Add the function code (see example above)
# Deploy the function
supabase functions deploy fetch-products
```

### 3. Add API Keys
```bash
# Add secrets
supabase secrets set RAPIDAPI_KEY=your_key_here
```

### 4. Update Frontend Code
- Modify `productService.ts` to use real API
- Add error handling and fallbacks
- Implement loading states
- Add retry logic for failed requests

### 5. Test Integration
- Test with various search queries
- Verify price accuracy
- Check image loading
- Test error scenarios

## Data Transformation

Most APIs return data in different formats. You'll need to transform it:

```typescript
function transformAPIResponse(apiData: any): Product[] {
  return apiData.products.map((item: any) => ({
    id: item.product_id,
    name: item.product_title,
    category: mapCategory(item.category),
    brand: item.brand,
    image: item.product_photo,
    description: item.product_description,
    specifications: parseSpecifications(item.product_attributes),
    prices: item.offers.map((offer: any) => ({
      platform: offer.store_name,
      price: parseFloat(offer.offer_price),
      originalPrice: parseFloat(offer.original_price),
      shipping: parseFloat(offer.shipping_price || 0),
      deliveryDays: offer.delivery_time,
      inStock: offer.in_stock,
      sellerRating: offer.seller_rating,
      url: offer.offer_page_url
    })),
    rating: item.product_rating,
    reviewCount: item.product_num_reviews
  }));
}
```

## Cost Optimization

### 1. Implement Smart Caching
- Cache popular searches for 1 hour
- Cache product details for 30 minutes
- Use Redis or Supabase for caching

### 2. Rate Limiting
- Limit API calls per user
- Implement request queuing
- Use debouncing for search inputs

### 3. Batch Requests
- Combine multiple product lookups
- Use bulk API endpoints when available

### 4. Fallback Strategy
```typescript
async function fetchProductWithFallback(productId: string) {
  try {
    // Try primary API
    return await fetchFromPrimaryAPI(productId);
  } catch (error) {
    try {
      // Try secondary API
      return await fetchFromSecondaryAPI(productId);
    } catch (error) {
      // Use cached data
      return await fetchFromCache(productId);
    }
  }
}
```

## Legal Considerations

### Terms of Service
- Review each platform's Terms of Service
- Ensure compliance with scraping policies
- Respect rate limits
- Attribute data sources properly

### Data Usage
- Don't store copyrighted images permanently
- Update prices regularly
- Display disclaimers about price accuracy
- Link to original product pages

### Affiliate Programs
Consider joining affiliate programs:
- Amazon Associates (India)
- Flipkart Affiliate Program
- Croma Affiliate Program

This can monetize your app while providing value to users.

## Testing Checklist

- [ ] API keys are stored securely
- [ ] Error handling is implemented
- [ ] Caching is working correctly
- [ ] Rate limits are respected
- [ ] Fallback to mock data works
- [ ] Images load correctly
- [ ] Prices are formatted properly
- [ ] Links open correctly
- [ ] Mobile responsiveness is maintained
- [ ] Loading states are shown
- [ ] Error messages are user-friendly

## Monitoring

Set up monitoring for:
- API response times
- Error rates
- Cache hit rates
- API quota usage
- User search patterns

## Next Steps

1. **Start Small**: Begin with one API provider
2. **Test Thoroughly**: Ensure data quality
3. **Monitor Usage**: Track API costs
4. **Iterate**: Add more providers as needed
5. **Optimize**: Improve caching and performance

## Support

For questions or issues:
- Check API provider documentation
- Review Supabase Edge Functions docs
- Test with small datasets first
- Monitor error logs carefully

## Resources

- [RapidAPI Documentation](https://docs.rapidapi.com/)
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Price API Documentation](https://www.priceapi.com/en/product/overview/)
- [Web Scraping Best Practices](https://www.scrapehero.com/web-scraping-best-practices/)
