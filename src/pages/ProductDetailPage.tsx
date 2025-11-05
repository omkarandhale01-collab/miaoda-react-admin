import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, TrendingUp, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getProductById, getLowestPrice } from '@/services/productService';
import { categories } from '@/services/mockData';
import type { Product } from '@/types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (id) {
      const foundProduct = getProductById(id);
      setProduct(foundProduct || null);
    }
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8">
          <p className="text-xl text-muted-foreground">Product not found</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  const lowestPrice = getLowestPrice(product);
  const sortedPrices = [...product.prices].sort((a, b) => (a.price + a.shipping) - (b.price + b.shipping));

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <h1
              className="text-2xl font-bold gradient-text cursor-pointer"
              onClick={() => navigate('/')}
            >
              AI Powered Comparison
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </Card>

          <div className="space-y-6">
            <div>
              <Badge className="mb-3 bg-primary">{product.brand}</Badge>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              <p className="text-lg text-muted-foreground">{product.description}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-2xl font-bold">{product.rating}</span>
              </div>
              <Separator orientation="vertical" className="h-8" />
              <span className="text-muted-foreground">{product.reviewCount} reviews</span>
            </div>

            <Card className="border-2 border-primary shadow-elegant">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Best Price
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-3 mb-4">
                  <span className="text-4xl font-bold text-primary">
                    ₹{lowestPrice.price.toLocaleString('en-IN')}
                  </span>
                  {lowestPrice.originalPrice && (
                    <>
                      <span className="text-xl text-muted-foreground line-through">
                        ₹{lowestPrice.originalPrice.toLocaleString('en-IN')}
                      </span>
                      <Badge className="gradient-accent-bg">
                        {Math.round(((lowestPrice.originalPrice - lowestPrice.price) / lowestPrice.originalPrice) * 100)}% OFF
                      </Badge>
                    </>
                  )}
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm">
                    <span className="font-medium">Platform:</span> {lowestPrice.platform}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Shipping:</span> {lowestPrice.shipping === 0 ? 'Free' : `₹${lowestPrice.shipping.toLocaleString('en-IN')}`}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Delivery:</span> {lowestPrice.deliveryDays}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Seller Rating:</span> ⭐ {lowestPrice.sellerRating}
                  </p>
                </div>
                <Button
                  className="w-full gradient-bg"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = lowestPrice.url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.click();
                  }}
                >
                  View on {lowestPrice.platform}
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Price Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Platform</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Shipping</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedPrices.map((price, index) => {
                  const total = price.price + price.shipping;
                  const isLowest = index === 0;
                  
                  return (
                    <TableRow key={price.platform} className={isLowest ? 'bg-primary/5' : ''}>
                      <TableCell className="font-medium">
                        {price.platformLogo} {price.platform}
                        {isLowest && (
                          <Badge className="ml-2 bg-primary">Best Price</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <span className="font-bold">₹{price.price.toLocaleString('en-IN')}</span>
                          {price.originalPrice && (
                            <span className="text-sm text-muted-foreground line-through ml-2">
                              ₹{price.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {price.shipping === 0 ? (
                          <Badge variant="secondary">Free</Badge>
                        ) : (
                          `₹${price.shipping.toLocaleString('en-IN')}`
                        )}
                      </TableCell>
                      <TableCell className="font-bold text-primary">
                        ₹{total.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>{price.deliveryDays}</TableCell>
                      <TableCell>⭐ {price.sellerRating}</TableCell>
                      <TableCell>
                        {price.inStock ? (
                          <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-red-500/10 text-red-700 dark:text-red-400">
                            Out of Stock
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = price.url;
                            link.target = '_blank';
                            link.rel = 'noopener noreferrer';
                            link.click();
                          }}
                        >
                          View
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Specifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="flex justify-between p-3 rounded-lg bg-muted">
                  <span className="font-medium">{key}</span>
                  <span className="text-muted-foreground">{value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
