import type { Product, SearchFilters } from '@/types';
import { mockProducts } from './mockData';

export function searchProducts(query: string, filters?: SearchFilters): Product[] {
  let results = [...mockProducts];

  if (query) {
    const lowerQuery = query.toLowerCase();
    results = results.filter(
      product =>
        product.name.toLowerCase().includes(lowerQuery) ||
        product.brand.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery)
    );
  }

  if (filters?.category) {
    results = results.filter(p => p.category === filters.category);
  }

  if (filters?.brands && filters.brands.length > 0) {
    results = results.filter(p => filters.brands?.includes(p.brand));
  }

  if (filters?.priceMin !== undefined || filters?.priceMax !== undefined) {
    results = results.filter(p => {
      const minPrice = Math.min(...p.prices.map(price => price.price + price.shipping));
      return (
        (filters.priceMin === undefined || minPrice >= filters.priceMin) &&
        (filters.priceMax === undefined || minPrice <= filters.priceMax)
      );
    });
  }

  if (filters?.inStockOnly) {
    results = results.filter(p => p.prices.some(price => price.inStock));
  }

  if (filters?.platforms && filters.platforms.length > 0) {
    results = results.filter(p =>
      p.prices.some(price => filters.platforms?.includes(price.platform))
    );
  }

  if (filters?.sortBy) {
    switch (filters.sortBy) {
      case 'price-low':
        results.sort((a, b) => {
          const aMin = Math.min(...a.prices.map(p => p.price + p.shipping));
          const bMin = Math.min(...b.prices.map(p => p.price + p.shipping));
          return aMin - bMin;
        });
        break;
      case 'price-high':
        results.sort((a, b) => {
          const aMax = Math.max(...a.prices.map(p => p.price + p.shipping));
          const bMax = Math.max(...b.prices.map(p => p.price + p.shipping));
          return bMax - aMax;
        });
        break;
      case 'rating':
        results.sort((a, b) => b.rating - a.rating);
        break;
    }
  }

  return results;
}

export function getProductById(id: string): Product | undefined {
  return mockProducts.find(p => p.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return mockProducts.filter(p => p.category === category);
}

export function getTrendingProducts(limit = 6): Product[] {
  return mockProducts
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, limit);
}

export function getBestDeals(limit = 6): Product[] {
  return mockProducts
    .filter(p => p.prices.some(price => price.originalPrice))
    .sort((a, b) => {
      const aDiscount = a.prices.reduce((max, p) => {
        if (!p.originalPrice) return max;
        const discount = ((p.originalPrice - p.price) / p.originalPrice) * 100;
        return Math.max(max, discount);
      }, 0);
      const bDiscount = b.prices.reduce((max, p) => {
        if (!p.originalPrice) return max;
        const discount = ((p.originalPrice - p.price) / p.originalPrice) * 100;
        return Math.max(max, discount);
      }, 0);
      return bDiscount - aDiscount;
    })
    .slice(0, limit);
}

export function getLowestPrice(product: Product) {
  return product.prices.reduce((min, price) => {
    const total = price.price + price.shipping;
    const minTotal = min.price + min.shipping;
    return total < minTotal ? price : min;
  }, product.prices[0]);
}
