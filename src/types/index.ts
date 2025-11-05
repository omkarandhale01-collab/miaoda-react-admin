export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  image: string;
  description: string;
  specifications: Record<string, string>;
  prices: ProductPrice[];
  rating: number;
  reviewCount: number;
}

export interface ProductPrice {
  platform: string;
  platformLogo: string;
  price: number;
  originalPrice?: number;
  shipping: number;
  deliveryDays: string;
  inStock: boolean;
  sellerRating: number;
  url: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  products?: Product[];
}

export interface SearchFilters {
  category?: string;
  priceMin?: number;
  priceMax?: number;
  platforms?: string[];
  brands?: string[];
  inStockOnly?: boolean;
  sortBy?: 'price-low' | 'price-high' | 'rating' | 'relevance';
}
