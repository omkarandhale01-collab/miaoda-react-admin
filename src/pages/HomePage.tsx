import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Mic, Sparkles, TrendingUp, Tag, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useVoiceSearch } from '@/hooks/use-voice-search';
import { getTrendingProducts, getBestDeals, getLowestPrice } from '@/services/productService';
import { categories } from '@/services/mockData';
import type { Product } from '@/types';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [bestDeals, setBestDeals] = useState<Product[]>([]);
  const { isListening, transcript, startListening, stopListening, isSupported } = useVoiceSearch();

  useEffect(() => {
    setTrendingProducts(getTrendingProducts(6));
    setBestDeals(getBestDeals(6));
  }, []);

  useEffect(() => {
    if (transcript && !isListening) {
      setSearchQuery(transcript);
      handleSearch(transcript);
    }
  }, [transcript, isListening]);

  const handleSearch = (query?: string) => {
    const searchTerm = query || searchQuery;
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12 pt-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-primary" />
            <h1 className="text-5xl font-bold gradient-text">AI Powered Comparison</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8">
            Smart Price & Specification Comparison for India
          </p>

          <div className="max-w-3xl mx-auto">
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search for products, brands, or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-12 pr-4 h-14 text-lg rounded-xl border-2 focus:border-primary transition-smooth"
                />
              </div>
              {isSupported && (
                <Button
                  size="lg"
                  onClick={handleVoiceSearch}
                  className={`h-14 px-6 rounded-xl transition-smooth ${
                    isListening ? 'gradient-accent-bg animate-pulse' : 'gradient-bg'
                  }`}
                >
                  <Mic className="w-5 h-5" />
                </Button>
              )}
              <Button
                size="lg"
                onClick={() => handleSearch()}
                className="h-14 px-8 rounded-xl gradient-bg transition-smooth hover:shadow-glow"
              >
                Search
              </Button>
            </div>
            {isListening && (
              <p className="mt-3 text-accent font-medium animate-pulse">
                🎤 Listening... Speak now
              </p>
            )}
          </div>
        </header>

        <section className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Tag className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Browse Categories</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {categories.map((category) => (
              <Card
                key={category.id}
                className="cursor-pointer hover:shadow-elegant transition-smooth hover:scale-105 border-2 hover:border-primary"
                onClick={() => navigate(`/search?category=${category.id}`)}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-2">{category.icon}</div>
                  <p className="text-sm font-medium">{category.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Trending Products</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingProducts.map((product) => {
              const lowestPrice = getLowestPrice(product);
              return (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:shadow-elegant transition-smooth hover:scale-105 border-2 hover:border-primary overflow-hidden"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-4">
                    <Badge className="mb-2 bg-primary">{product.brand}</Badge>
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold text-primary">
                        ₹{lowestPrice.price.toLocaleString('en-IN')}
                      </span>
                      {lowestPrice.originalPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ₹{lowestPrice.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>⭐ {product.rating}</span>
                      <span>•</span>
                      <span>{product.reviewCount} reviews</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      From {lowestPrice.platform}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Zap className="w-6 h-6 text-accent" />
            <h2 className="text-2xl font-bold">Best Deals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bestDeals.map((product) => {
              const lowestPrice = getLowestPrice(product);
              const discount = lowestPrice.originalPrice
                ? Math.round(((lowestPrice.originalPrice - lowestPrice.price) / lowestPrice.originalPrice) * 100)
                : 0;
              
              return (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:shadow-elegant transition-smooth hover:scale-105 border-2 hover:border-accent overflow-hidden relative"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  {discount > 0 && (
                    <Badge className="absolute top-4 right-4 z-10 gradient-accent-bg text-white">
                      {discount}% OFF
                    </Badge>
                  )}
                  <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-4">
                    <Badge className="mb-2 bg-primary">{product.brand}</Badge>
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold text-accent">
                        ₹{lowestPrice.price.toLocaleString('en-IN')}
                      </span>
                      {lowestPrice.originalPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ₹{lowestPrice.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>⭐ {product.rating}</span>
                      <span>•</span>
                      <span>{product.reviewCount} reviews</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      From {lowestPrice.platform}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <div className="fixed bottom-8 right-8 z-50">
          <Button
            size="lg"
            onClick={() => navigate('/chat')}
            className="h-16 w-16 rounded-full gradient-bg shadow-glow hover:scale-110 transition-smooth"
          >
            <Sparkles className="w-6 h-6" />
          </Button>
        </div>

        {/* Floating Admin Button */}
        <div className="fixed bottom-6 left-6 z-50">
          <Button
            size="lg"
            onClick={() => navigate('/admin')}
            className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 shadow-glow hover:scale-110 transition-smooth"
            title="Admin Dashboard"
          >
            <Shield className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
