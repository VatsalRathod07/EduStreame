import { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "./auth-context";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  id: string;
  userId: string;
  courseId: string;
  addedAt: string;
  course: {
    id: string;
    title: string;
    price: string;
    thumbnail: string;
    instructor: string;
  };
}

interface CartContextType {
  items: CartItem[];
  addToCart: (courseId: string) => Promise<void>;
  removeFromCart: (courseId: string) => Promise<void>;
  checkout: () => Promise<void>;
  total: number;
  itemCount: number;
  isLoading: boolean;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const addToCartMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const response = await apiRequest("POST", "/api/cart", { courseId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to cart",
        description: "Course has been added to your cart.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add course to cart.",
        variant: "destructive",
      });
    },
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const response = await apiRequest("DELETE", `/api/cart/${courseId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Removed from cart",
        description: "Course has been removed from your cart.",
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      toast({
        title: "Purchase successful!",
        description: "You have been enrolled in your courses.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Payment failed",
        description: error.message || "Failed to process payment.",
        variant: "destructive",
      });
    },
  });

  const addToCart = async (courseId: string) => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to add courses to cart.",
        variant: "destructive",
      });
      return;
    }
    await addToCartMutation.mutateAsync(courseId);
  };

  const removeFromCart = async (courseId: string) => {
    await removeFromCartMutation.mutateAsync(courseId);
  };

  const checkout = async () => {
    await checkoutMutation.mutateAsync();
  };

  const total = (items as CartItem[]).reduce((sum: number, item: CartItem) => sum + parseFloat(item.course.price), 0);
  const itemCount = (items as CartItem[]).length;

  return (
    <CartContext.Provider
      value={{
        items: items as CartItem[],
        addToCart,
        removeFromCart,
        checkout,
        total,
        itemCount,
        isLoading: isLoading || addToCartMutation.isPending || removeFromCartMutation.isPending || checkoutMutation.isPending,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
