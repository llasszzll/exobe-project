import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { notFound } from "next/navigation";
import { sampleData } from "@/db/sample-data";
import { formatCurrency } from "@/lib/utils";
import AddToCart from "@/components/shared/product/add-to-cart";
import Rating from "@/components/shared/product/rating";

const ProductDetailsPage = async (props: { params: Promise<{ slug: string }> }) => {
  const { slug } = await props.params;

  const product = sampleData.products.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <>
      <section>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="w-full aspect-square bg-muted rounded-xl flex items-center justify-center">
              <div className="text-6xl text-muted-foreground/30">{product.name.charAt(0)}</div>
            </div>
          </div>
          <div className="col-span-2 space-y-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">
                {product.brand} &middot; {product.categorySlug}
              </p>
              <h1 className="text-3xl font-bold mt-2">{product.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Rating value={4.5} />
                <span className="text-sm text-muted-foreground">(12 reviews)</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-exobe-red">
              {formatCurrency(product.price)}
            </div>
            <div>
              <p className="font-semibold mb-2">Description</p>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>
          </div>
          <div>
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between">
                  <span>Price</span>
                  <span className="font-bold">{formatCurrency(product.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  {product.stock > 0 ? (
                    <Badge variant="success">In Stock</Badge>
                  ) : (
                    <Badge variant="destructive">Out of Stock</Badge>
                  )}
                </div>
                {product.stock > 0 && (
                  <AddToCart
                    item={{
                      productId: product.slug,
                      name: product.name,
                      slug: product.slug,
                      price: product.price.toString(),
                      qty: 1,
                      image: product.images[0] || "",
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      <section className="mt-16">
        <h2 className="h2-bold mb-6">Customer Reviews</h2>
        <div className="text-center py-10 text-muted-foreground">
          No reviews yet. Be the first to review this product.
        </div>
      </section>
    </>
  );
};

export default ProductDetailsPage;
