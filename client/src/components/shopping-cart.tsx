import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart as CartIcon, Minus, Plus, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type CartItem } from "@shared/schema";

interface ShoppingCartProps {
  cart: CartItem[];
  onUpdateItem: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

const TAX_RATE = 0.085; // 8.5% tax

export default function ShoppingCart({
  cart,
  onUpdateItem,
  onRemoveItem,
  onClearCart,
}: ShoppingCartProps) {
  const { toast } = useToast();

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const processPaymentMutation = useMutation({
    mutationFn: async () => {
      const transactionData = {
        transaction: {
          total: total.toFixed(2),
          subtotal: subtotal.toFixed(2),
          tax: tax.toFixed(2),
          itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
          status: "completed"
        },
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
          total: item.total.toFixed(2)
        }))
      };

      return apiRequest('POST', '/api/transactions', transactionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: `Sale completed! Total: $${total.toFixed(2)}`,
      });
      onClearCart();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <Card data-testid="shopping-cart">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CartIcon className="w-5 h-5 mr-2" />
          Cart
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mb-6">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 py-8" data-testid="empty-cart">
              <CartIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Your cart is empty</p>
              <p className="text-sm">Add products to start a sale</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="flex items-center space-x-3 py-2" data-testid={`cart-item-${item.product.id}`}>
                <img 
                  src={item.product.imageUrl || ''} 
                  alt={item.product.name}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-sm" data-testid={`cart-item-name-${item.product.id}`}>
                    {item.product.name}
                  </h4>
                  <p className="text-sm text-gray-500" data-testid={`cart-item-price-${item.product.id}`}>
                    {formatCurrency(parseFloat(item.product.price))} each
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onUpdateItem(item.product.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    data-testid={`button-decrease-${item.product.id}`}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => onUpdateItem(item.product.id, parseInt(e.target.value) || 1)}
                    className="w-16 text-center"
                    min="1"
                    data-testid={`input-quantity-${item.product.id}`}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onUpdateItem(item.product.id, item.quantity + 1)}
                    data-testid={`button-increase-${item.product.id}`}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRemoveItem(item.product.id)}
                    className="text-red-600 hover:text-red-800"
                    data-testid={`button-remove-${item.product.id}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
                <div className="text-right">
                  <p className="font-semibold" data-testid={`cart-item-total-${item.product.id}`}>
                    {formatCurrency(item.total)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div>
          <Separator className="mb-4" />
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span data-testid="cart-subtotal">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax (8.5%):</span>
              <span data-testid="cart-tax">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg border-t border-gray-200 pt-2">
              <span>Total:</span>
              <span data-testid="cart-total">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              className="w-full py-3 bg-secondary text-white hover:bg-secondary/90"
              disabled={cart.length === 0 || processPaymentMutation.isPending}
              onClick={() => processPaymentMutation.mutate()}
              data-testid="button-complete-sale"
            >
              {processPaymentMutation.isPending ? "Processing..." : "Complete Sale"}
            </Button>
            <Button
              variant="outline"
              className="w-full py-2"
              onClick={onClearCart}
              disabled={cart.length === 0}
              data-testid="button-clear-cart"
            >
              Clear Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
