"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const CartPage = () => {
  const [items] = useState<any[]>([]);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="h2-bold">Shopping Cart</h1>
        {items.map((item: any) => (
          <Card key={item.productId}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-20 h-20 bg-muted rounded-lg flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{item.name}</h3>
                <p className="text-sm text-muted-foreground">R{item.price}</p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  defaultValue={item.qty}
                  className="w-16 text-center"
                  min={1}
                />
              </div>
              <p className="font-bold min-w-[80px] text-right">
                R{(Number(item.price) * item.qty).toFixed(2)}
              </p>
              <Button variant="ghost" size="icon">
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
                <span>R0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>R0.00</span>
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
