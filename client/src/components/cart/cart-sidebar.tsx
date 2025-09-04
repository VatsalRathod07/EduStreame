import { X, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const { items, removeFromCart, checkout, total, itemCount, isLoading } = useCart();
  const { user } = useAuth();

  const handleCheckout = async () => {
    if (!user) return;
    await checkout();
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-96 sm:w-[400px]">
        <SheetHeader>
          <SheetTitle data-testid="text-cart-title">Shopping Cart</SheetTitle>
          <p className="text-sm text-muted-foreground" data-testid="text-cart-item-count">
            {itemCount} item{itemCount !== 1 ? 's' : ''} in cart
          </p>
        </SheetHeader>

        <div className="mt-6 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="text-center py-8" data-testid="empty-cart-state">
              <p className="text-muted-foreground">Your cart is empty</p>
              <Button 
                variant="outline" 
                className="mt-4" 
                onClick={onClose}
                data-testid="button-continue-shopping"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div 
                  key={item.id} 
                  className="flex items-start space-x-4 p-4 bg-muted/30 rounded-lg"
                  data-testid={`cart-item-${item.course.id}`}
                >
                  <img
                    src={item.course.thumbnail}
                    alt={item.course.title}
                    className="w-16 h-12 rounded object-cover flex-shrink-0"
                    data-testid={`img-course-${item.course.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 
                      className="font-medium text-foreground truncate"
                      data-testid={`text-course-title-${item.course.id}`}
                    >
                      {item.course.title}
                    </h4>
                    <p 
                      className="text-sm text-muted-foreground"
                      data-testid={`text-course-instructor-${item.course.id}`}
                    >
                      by {item.course.instructor}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span 
                        className="font-semibold text-foreground"
                        data-testid={`text-course-price-${item.course.id}`}
                      >
                        ${item.course.price}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.courseId)}
                        className="text-destructive hover:text-destructive/80"
                        data-testid={`button-remove-${item.course.id}`}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border mt-6 pt-6">
            <div className="space-y-4">
              {/* Pricing Summary */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="text-foreground" data-testid="text-subtotal">
                    ${total.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border">
                  <span className="text-foreground">Total:</span>
                  <span className="text-foreground" data-testid="text-total">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <Button 
                className="w-full" 
                onClick={handleCheckout}
                disabled={isLoading || !user}
                data-testid="button-checkout"
              >
                {isLoading ? "Processing..." : "Proceed to Checkout"}
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={onClose}
                data-testid="button-continue-shopping-footer"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
