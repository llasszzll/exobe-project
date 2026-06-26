import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Product } from "@/types";

const ProductCard = ({ product }: { product: Product }) => {
  const image = product.images?.[0] || null;
  return (
    <Card className="w-full max-w-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50">
      <CardHeader className="p-0 items-center">
        <Link href={`/product/${product.slug}`}>
          <div className="w-full h-48 bg-muted rounded-t-lg relative overflow-hidden">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 400px"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-4xl text-muted-foreground/30">
                  {product.name.charAt(0)}
                </div>
              </div>
            )}
          </div>
        </Link>
      </CardHeader>
      <CardContent className="p-4 grid gap-2">
        {product.category && (
          <div className="text-xs text-muted-foreground uppercase tracking-wider">
            {product.category?.name || product.category}
          </div>
        )}
        <Link href={`/product/${product.slug}`}>
          <h2 className="text-sm font-medium line-clamp-2 hover:text-exobe-red transition-colors">
            {product.name}
          </h2>
        </Link>
        <div className="flex-between gap-4">
          <p className="text-lg font-bold text-exobe-red">
            {product.price ? `R${Number(product.price).toFixed(2)}` : ''}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
