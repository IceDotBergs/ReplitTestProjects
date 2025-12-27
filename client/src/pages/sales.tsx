import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ShoppingCart from "@/components/shopping-cart";
import { type Product, type CartItem } from "@shared/schema";
import { Search } from "lucide-react";

export default function Sales() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [currencyCode, setCurrencyCode] = useState("USD");

  useEffect(() => {
    const savedSettings = localStorage.getItem('posSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.currencySymbol) setCurrencySymbol(parsed.currencySymbol);
        if (parsed.currency) setCurrencyCode(parsed.currency);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
  }, []);

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(amount).replace(/^[A-Z]{3}/, currencySymbol);
    } catch (e) {
      return `${currencySymbol}${amount.toFixed(2)}`;
    }
  };

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { search: searchQuery }],
  });

  const addToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { 
                ...item, 
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * parseFloat(product.price)
              }
            : item
        );
      } else {
        return [...prevCart, {
          product,
          quantity: 1,
          total: parseFloat(product.price)
        }];
      }
    });
  };

  const updateCartItem = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.product.id === productId
            ? { 
                ...item, 
                quantity,
                total: quantity * parseFloat(item.product.price)
              }
            : item
        )
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <>
      <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800" data-testid="page-title">Sales</h2>
            <p className="text-sm text-gray-500">Process sales transactions</p>
          </div>
        </div>
      </header>

      <div className="p-6 overflow-y-auto h-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Catalog */}
          <div className="lg:col-span-2">
            <Card data-testid="product-catalog-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Products</CardTitle>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-products"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-4">
                        <Skeleton className="w-full h-32 rounded-md mb-3" />
                        <Skeleton className="h-4 w-full mb-1" />
                        <Skeleton className="h-3 w-16 mb-2" />
                        <div className="flex items-center justify-between">
                          <Skeleton className="h-4 w-12" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                    ))
                  ) : (
                    products?.map((product) => (
                      <div
                        key={product.id}
                        data-testid={`product-card-${product.id}`}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => addToCart(product)}
                      >
                        <img 
                          src={product.imageUrl || ''} 
                          alt={product.name}
                          className="w-full h-32 object-cover rounded-md mb-3"
                        />
                        <h4 className="font-medium text-gray-800 text-sm" data-testid={`product-name-${product.id}`}>
                          {product.name}
                        </h4>
                        <p className="text-gray-500 text-xs mb-2" data-testid={`product-category-${product.id}`}>
                          {product.category}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-gray-800" data-testid={`product-price-${product.id}`}>
                            {formatCurrency(parseFloat(product.price))}
                          </span>
                          <span className="text-xs text-gray-500" data-testid={`product-stock-${product.id}`}>
                            Stock: {product.stock}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Shopping Cart */}
          <div>
            <ShoppingCart
              cart={cart}
              onUpdateItem={updateCartItem}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
            />
          </div>
        </div>
      </div>
    </>
  );
}
