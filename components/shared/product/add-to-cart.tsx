"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

const AddToCart = ({
  item,
}: {
  item: {
    productId: string;
    listingId?: string | null;
    name: string;
    slug: string;
    price: string;
    qty: number;
    image: string;
  };
}) => {
  const handleAddToCart = () => {
    toast.success(`${item.name} added to cart`);
  };

  return (
    <Button onClick={handleAddToCart} className="w-full">
      <ShoppingCart /> Add to Cart
    </Button>
  );
};

export default AddToCart;
