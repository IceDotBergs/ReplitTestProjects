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

      <div className="p-6 h-[calc(100vh-80px)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* Product Catalog */}
          <div className="lg:col-span-2 overflow-y-auto pb-6">
            <Card data-testid="product-catalog-card" className="border-none shadow-none bg-transparent">
              <CardHeader className="px-0 pt-0">
                <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                  <CardTitle className="text-lg font-bold">Products</CardTitle>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64 bg-gray-50 border-gray-200"
                        data-testid="input-search-products"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                        <Skeleton className="w-full h-32 rounded-xl mb-3" />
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
                        className="group bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-pointer overflow-hidden"
                        onClick={() => addToCart(product)}
                      >
                        <div className="relative overflow-hidden rounded-xl mb-3 h-32">
                          <img 
                            src={product.imageUrl || ''} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                        </div>
                        <h4 className="font-bold text-gray-800 text-sm truncate mb-0.5" data-testid={`product-name-${product.id}`}>
                          {product.name}
                        </h4>
                        <p className="text-gray-400 text-[10px] font-medium mb-2 uppercase tracking-wider" data-testid={`product-category-${product.id}`}>
                          {product.category}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                          <span className="font-bold text-primary text-sm" data-testid={`product-price-${product.id}`}>
                            {formatCurrency(parseFloat(product.price))}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${product.stock <= 10 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`} data-testid={`product-stock-${product.id}`}>
                            {product.stock} left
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
          <div className="h-full">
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
