import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Mic, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useVoiceSearch } from '@/hooks/use-voice-search';
import { searchProducts, getLowestPrice } from '@/services/productService';
import { categories, platforms } from '@/services/mockData';
import { getGeminiSearchSuggestions, type GeminiSearchSuggestions } from '@/services/geminiService';
import { useToast } from '@/hooks/use-toast';
import type { Product, SearchFilters } from '@/types';

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<Product[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({
    category: searchParams.get('category') || undefined,
    sortBy: 'relevance',
  });
  const [aiSuggestions, setAiSuggestions] = useState<GeminiSearchSuggestions | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const { isListening, transcript, startListening, stopListening, isSupported } = useVoiceSearch();
  const { toast } = useToast();

  useEffect(() => {
    performSearch();
    if (searchQuery.trim()) {
      fetchAISuggestions();
    }
  }, [searchQuery, filters]);

  useEffect(() => {
    if (transcript && !isListening) {
      setSearchQuery(transcript);
    }
  }, [transcript, isListening]);

  const fetchAISuggestions = async () => {
    setLoadingAI(true);
    try {
      const suggestions = await getGeminiSearchSuggestions(searchQuery, filters.category);
      if (suggestions) {
        setAiSuggestions(suggestions);
      }
    } catch (error) {
      console.error('Error fetching AI suggestions:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const performSearch = () => {
    const products = searchProducts(searchQuery, filters);
    setResults(products);
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (filters.category) params.set('category', filters.category);
    setSearchParams(params);
    performSearch();
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const togglePlatform = (platform: string) => {
    setFilters(prev => {
      const platforms = prev.platforms || [];
      const updated = platforms.includes(platform)
        ? platforms.filter(p => p !== platform)
        : [...platforms, platform];
      return { ...prev, platforms: updated };
    });
  };

  const clearFilters = () => {
    setFilters({ sortBy: 'relevance' });
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <h1
              className="text-2xl font-bold gradient-text cursor-pointer"
              onClick={() => navigate('/')}
            >
              AI Powered Comparison
            </h1>
            <div className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-12 h-12 rounded-xl"
                />
              </div>
              {isSupported && (
                <Button
                  size="lg"
                  onClick={handleVoiceSearch}
                  className={`h-12 rounded-xl ${
                    isListening ? 'gradient-accent-bg animate-pulse' : 'gradient-bg'
                  }`}
                >
                  <Mic className="w-5 h-5" />
                </Button>
              )}
              <Button
                size="lg"
                onClick={handleSearch}
                className="h-12 px-6 rounded-xl gradient-bg"
              >
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 space-y-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Filters</h3>
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="mb-2 block">Category</Label>
                    <Select
                      value={filters.category || 'all'}
                      onValueChange={(value) => updateFilter('category', value === 'all' ? undefined : value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.icon} {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="mb-2 block">Sort By</Label>
                    <Select
                      value={filters.sortBy || 'relevance'}
                      onValueChange={(value) => updateFilter('sortBy', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="price-low">Price: Low to High</SelectItem>
                        <SelectItem value="price-high">Price: High to Low</SelectItem>
                        <SelectItem value="rating">Highest Rated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="mb-3 block">Platforms</Label>
                    <div className="space-y-2">
                      {platforms.map((platform) => (
                        <div key={platform.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={platform.id}
                            checked={filters.platforms?.includes(platform.name)}
                            onCheckedChange={() => togglePlatform(platform.name)}
                          />
                          <Label htmlFor={platform.id} className="cursor-pointer">
                            {platform.logo} {platform.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="inStock"
                      checked={filters.inStockOnly}
                      onCheckedChange={(checked) => updateFilter('inStockOnly', checked)}
                    />
                    <Label htmlFor="inStock" className="cursor-pointer">
                      In Stock Only
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">
                  {searchQuery ? `Results for "${searchQuery}"` : 'All Products'}
                </h2>
                <p className="text-muted-foreground">{results.length} products found</p>
              </div>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    <div>
                      <Label className="mb-2 block">Category</Label>
                      <Select
                        value={filters.category || 'all'}
                        onValueChange={(value) => updateFilter('category', value === 'all' ? undefined : value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.icon} {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-2 block">Sort By</Label>
                      <Select
                        value={filters.sortBy || 'relevance'}
                        onValueChange={(value) => updateFilter('sortBy', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="relevance">Relevance</SelectItem>
                          <SelectItem value="price-low">Price: Low to High</SelectItem>
                          <SelectItem value="price-high">Price: High to Low</SelectItem>
                          <SelectItem value="rating">Highest Rated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-3 block">Platforms</Label>
                      <div className="space-y-2">
                        {platforms.map((platform) => (
                          <div key={platform.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`mobile-${platform.id}`}
                              checked={filters.platforms?.includes(platform.name)}
                              onCheckedChange={() => togglePlatform(platform.name)}
                            />
                            <Label htmlFor={`mobile-${platform.id}`} className="cursor-pointer">
                              {platform.logo} {platform.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* AI-Powered Suggestions */}
            {loadingAI && searchQuery && (
              <Card className="mb-6 border-primary/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                    <h3 className="font-semibold">AI is analyzing your search...</h3>
                  </div>
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            )}

            {aiSuggestions && searchQuery && !loadingAI && (
              <Card className="mb-6 border-primary/50 bg-gradient-to-br from-primary/5 to-secondary/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">AI-Powered Suggestions</h3>
                  </div>
                  
                  {aiSuggestions.searchTerms && aiSuggestions.searchTerms.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-2">Related searches:</p>
                      <div className="flex flex-wrap gap-2">
                        {aiSuggestions.searchTerms.map((term, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => {
                              setSearchQuery(term);
                              handleSearch();
                            }}
                          >
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiSuggestions.productSuggestions && aiSuggestions.productSuggestions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-2">You might be looking for:</p>
                      <div className="flex flex-wrap gap-2">
                        {aiSuggestions.productSuggestions.slice(0, 5).map((product, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="cursor-pointer hover:bg-secondary transition-colors"
                            onClick={() => {
                              setSearchQuery(product);
                              handleSearch();
                            }}
                          >
                            {product}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiSuggestions.priceRange && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Estimated price range: ₹{aiSuggestions.priceRange.min.toLocaleString('en-IN')} - ₹{aiSuggestions.priceRange.max.toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {results.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-xl text-muted-foreground mb-4">No products found</p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {results.map((product) => {
                  const lowestPrice = getLowestPrice(product);
                  const discount = lowestPrice.originalPrice
                    ? Math.round(((lowestPrice.originalPrice - lowestPrice.price) / lowestPrice.originalPrice) * 100)
                    : 0;

                  return (
                    <Card
                      key={product.id}
                      className="cursor-pointer hover:shadow-elegant transition-smooth hover:scale-105 border-2 hover:border-primary overflow-hidden relative"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      {discount > 0 && (
                        <Badge className="absolute top-4 right-4 z-10 gradient-accent-bg">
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
                          <span className="text-2xl font-bold text-primary">
                            ₹{lowestPrice.price.toLocaleString('en-IN')}
                          </span>
                          {lowestPrice.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through">
                              ₹{lowestPrice.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <span>⭐ {product.rating}</span>
                          <span>•</span>
                          <span>{product.reviewCount} reviews</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          From {lowestPrice.platform}
                        </p>
                        <Button
                          className="w-full mt-3 gradient-bg"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/product/${product.id}`);
                          }}
                        >
                          Compare Prices
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
