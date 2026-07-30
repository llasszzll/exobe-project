"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getMyCart, removeItemFromCart } from "@/lib/actions/cart.actions";
import { CartItem } from "@/types";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const CartPage = () => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadCart = async () => {
      try {
        const cart = await getMyCart();
        if (cart) {
          setItems(cart.items as CartItem[]);
        }
      } catch (e) {
        // silent
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, []);

  const handleRemove = async (productId: string) => {
    const res = await removeItemFromCart(productId);
    if (res.success) {
      toast.success(res.message);
      const cart = await getMyCart();
      setItems(cart ? (cart.items as CartItem[]) : []);
      router.refresh();
    } else {
      toast.error(res.message);
    }
  };

  const calcSubtotal = () =>
    items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  if (loading) {
    return (
      <div className="flex-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex-center min-h-[60vh] flex-col gap-4">
        <ShoppingBag className="h-16 w-16 text-muted-foreground/50" />
        <h2 className="text-2xl font-semibold">Your cart is empty</h2>
        <p className="text-muted-foreground">Looks like you haven&apos;t added anything yet.</p>
        <Button asChild>
          <Link href="/search">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  const subtotal = calcSubtotal();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="h2-bold">Shopping Cart</h1>
        {items.map((item: CartItem) => (
          <Card key={item.productId}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-20 h-20 bg-muted rounded-lg flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{item.name}</h3>
                <p className="text-sm text-muted-foreground">${Number(item.price).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={item.qty}
                  className="w-16 text-center"
                  min={1}
                  readOnly
                />
              </div>
              <p className="font-bold min-w-[80px] text-right">
                ${(Number(item.price) * item.qty).toFixed(2)}
              </p>
              <Button variant="ghost" size="icon" onClick={() => handleRemove(item.productId)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <div>
        <Card>
          <CardContent className="p-6 space-y-4">
            <h3 className="font-semibold text-lg">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
            </div>
            <Button asChild className="w-full bg-exobe-red hover:bg-exobe-red/90">
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CartPage;
