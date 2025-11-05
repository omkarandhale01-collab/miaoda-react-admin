# Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│  (React + TypeScript + Tailwind CSS + shadcn/ui)              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND SERVICES                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Product    │  │    Gemini    │  │    Voice     │        │
│  │   Service    │  │   Service    │  │   Search     │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SUPABASE BACKEND                             │
│  ┌──────────────────────────────────────────────────────┐     │
│  │              Edge Functions (Serverless)              │     │
│  │  ┌──────────────────┐  ┌──────────────────┐         │     │
│  │  │  gemini-search   │  │  Future: fetch-  │         │     │
│  │  │  (AI Suggestions)│  │  products (APIs) │         │     │
│  │  └──────────────────┘  └──────────────────┘         │     │
│  └──────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Google     │  │  E-commerce  │  │   Image      │        │
│  │   Gemini AI  │  │     APIs     │  │     CDN      │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Layer

```
src/
├── pages/                      # Main application pages
│   ├── HomePage.tsx           # Landing page with trending products
│   ├── SearchPage.tsx         # Search results with AI suggestions
│   ├── ProductDetailPage.tsx # Product details and comparison
│   ├── ComparePage.tsx        # Side-by-side product comparison
│   └── ChatPage.tsx           # AI chatbot interface
│
├── components/                 # Reusable UI components
│   ├── ui/                    # shadcn/ui components
│   └── common/                # Custom shared components
│
├── services/                   # Business logic
│   ├── productService.ts      # Product search and filtering
│   ├── geminiService.ts       # AI integration
│   └── mockData.ts            # Product database (38 products)
│
├── hooks/                      # Custom React hooks
│   ├── use-voice-search.ts    # Voice recognition
│   └── use-toast.ts           # Toast notifications
│
├── lib/                        # Utilities and configurations
│   └── supabase.ts            # Supabase client
│
└── types/                      # TypeScript type definitions
    └── index.ts               # Shared types
```

## Data Flow

### 1. Product Search Flow

```
User Input (Search Query)
        │
        ▼
┌───────────────────┐
│  SearchPage.tsx   │
└───────────────────┘
        │
        ├─────────────────────┐
        │                     │
        ▼                     ▼
┌───────────────┐    ┌──────────────────┐
│ productService│    │  geminiService   │
│  .search()    │    │  .getSuggestions()│
└───────────────┘    └──────────────────┘
        │                     │
        ▼                     ▼
┌───────────────┐    ┌──────────────────┐
│  Mock Data    │    │ Supabase Edge    │
│  (38 products)│    │   Function       │
└───────────────┘    └──────────────────┘
        │                     │
        │                     ▼
        │            ┌──────────────────┐
        │            │   Gemini API     │
        │            │  (AI Analysis)   │
        │            └──────────────────┘
        │                     │
        └─────────┬───────────┘
                  ▼
        ┌──────────────────┐
        │  Display Results │
        │  + AI Suggestions│
        └──────────────────┘
```

### 2. AI Suggestion Flow

```
User searches "laptop"
        │
        ▼
┌─────────────────────────────────────┐
│  SearchPage triggers AI fetch       │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  geminiService.getSearchSuggestions()│
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Supabase Edge Function             │
│  (gemini-search)                    │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Google Gemini API                  │
│  - Analyzes query                   │
│  - Generates suggestions            │
│  - Estimates price range            │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Returns JSON:                      │
│  {                                  │
│    searchTerms: [...],              │
│    productSuggestions: [...],       │
│    categories: [...],               │
│    priceRange: {min, max}           │
│  }                                  │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Display as clickable badges        │
│  on search results page             │
└─────────────────────────────────────┘
```

### 3. Product Link Flow

```
User clicks "View on Platform"
        │
        ▼
┌─────────────────────────────────────┐
│  Button onClick handler             │
│  Creates <a> element dynamically    │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Sets attributes:                   │
│  - href: product URL                │
│  - target: _blank                   │
│  - rel: noopener noreferrer         │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  Programmatically clicks link       │
│  Opens in new tab                   │
└─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────┐
│  User lands on e-commerce site      │
│  (Amazon, Flipkart, etc.)           │
└─────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Routing**: React Router v6
- **State Management**: React Hooks (useState, useEffect)
- **Build Tool**: Vite

### Backend
- **Platform**: Supabase
- **Edge Functions**: Deno runtime
- **API Integration**: Gemini AI

### External Services
- **AI**: Google Gemini Pro
- **Images**: CDN (miaoda-site-img.s3cdn.medo.dev)
- **E-commerce**: Links to Amazon India, Flipkart, Croma, etc.

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
└─────────────────────────────────────────────────────────────┘

1. Environment Variables
   ├── VITE_SUPABASE_URL (Public)
   ├── VITE_SUPABASE_ANON_KEY (Public, limited permissions)
   └── Stored in .env file

2. Supabase Secrets (Server-side only)
   ├── GEMINI_API_KEY (Never exposed to client)
   └── Future: E-commerce API keys

3. Edge Functions
   ├── Run on Supabase servers
   ├── Handle sensitive API calls
   └── CORS enabled for your domain

4. Link Security
   ├── rel="noopener noreferrer"
   └── Prevents tab-nabbing attacks
```

## Performance Optimizations

### Current
1. **Lazy Loading**: Images load on demand
2. **Code Splitting**: React Router lazy loading
3. **Memoization**: React.memo for expensive components
4. **Debouncing**: Search input debounced
5. **Optimized Images**: WebP format, compressed

### Future (with Real APIs)
1. **Caching**: Redis or Supabase cache
2. **CDN**: Static assets on CDN
3. **Rate Limiting**: Prevent API abuse
4. **Pagination**: Load products in batches
5. **Service Worker**: Offline support

## Scalability Considerations

### Current Capacity
- **Products**: 38 (mock data)
- **Concurrent Users**: Unlimited (static data)
- **Search Speed**: Instant (client-side)

### With Real APIs
- **Products**: Unlimited (from APIs)
- **Concurrent Users**: Limited by API quotas
- **Search Speed**: 1-3 seconds (API dependent)
- **Caching**: Required for performance
- **Rate Limiting**: Essential for cost control

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PRODUCTION SETUP                         │
└─────────────────────────────────────────────────────────────┘

Frontend (Static)
├── Hosted on: Vercel / Netlify / Cloudflare Pages
├── CDN: Global edge network
└── HTTPS: Automatic SSL

Backend (Supabase)
├── Edge Functions: Global deployment
├── Database: PostgreSQL (if needed)
└── Storage: For future file uploads

External Services
├── Gemini API: Google Cloud
├── E-commerce APIs: Various providers
└── Image CDN: S3-compatible storage
```

## Error Handling

```
┌─────────────────────────────────────────────────────────────┐
│                    ERROR HANDLING FLOW                      │
└─────────────────────────────────────────────────────────────┘

API Call Fails
    │
    ▼
┌─────────────────┐
│ Try-Catch Block │
└─────────────────┘
    │
    ├─── Success ──────────────────────────┐
    │                                      │
    └─── Error ────┐                       │
                   ▼                       ▼
         ┌──────────────────┐    ┌──────────────────┐
         │ Log to Console   │    │ Return Data      │
         └──────────────────┘    └──────────────────┘
                   │                       │
                   ▼                       ▼
         ┌──────────────────┐    ┌──────────────────┐
         │ Fallback to      │    │ Display to User  │
         │ Mock Data        │    └──────────────────┘
         └──────────────────┘
                   │
                   ▼
         ┌──────────────────┐
         │ Show User-       │
         │ Friendly Message │
         └──────────────────┘
```

## Future Architecture (with Real APIs)

```
┌─────────────────────────────────────────────────────────────┐
│                    ENHANCED ARCHITECTURE                    │
└─────────────────────────────────────────────────────────────┘

Frontend
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                        │
│  (Supabase Edge Functions)                                 │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Product    │  │    Price     │  │   Gemini     │    │
│  │   Search     │  │  Monitoring  │  │     AI       │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│                    Caching Layer                            │
│  (Redis / Supabase Cache)                                  │
│  - Product data: 30 min TTL                                │
│  - Search results: 1 hour TTL                              │
│  - AI suggestions: 24 hour TTL                             │
└─────────────────────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│                    External APIs                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   RapidAPI   │  │  Price API   │  │   Gemini     │    │
│  │   (Products) │  │  (Prices)    │  │     AI       │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Monitoring & Analytics

### Recommended Tools
1. **Error Tracking**: Sentry
2. **Analytics**: Google Analytics / Plausible
3. **Performance**: Lighthouse CI
4. **API Monitoring**: Supabase Dashboard
5. **User Behavior**: Hotjar / Microsoft Clarity

### Key Metrics to Track
- Search queries
- Click-through rates
- API response times
- Error rates
- User engagement
- Conversion rates (if affiliate links)

## Conclusion

This architecture is designed to be:
- **Scalable**: Easy to add more features
- **Maintainable**: Clean code structure
- **Secure**: API keys protected
- **Performant**: Optimized for speed
- **Extensible**: Ready for real API integration

The current implementation uses mock data for demonstration, but the architecture is ready to integrate with real e-commerce APIs following the patterns established.
