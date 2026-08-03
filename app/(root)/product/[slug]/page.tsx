import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { notFound } from "next/navigation";
import { sampleData } from "@/db/sample-data";
import { formatCurrency } from "@/lib/utils";
import { getProductBySlug } from "@/lib/actions/product.actions";
import { incrementListingView } from "@/lib/actions/vendor.actions";
import AddToCart from "@/components/shared/product/add-to-cart";
import Rating from "@/components/shared/product/rating";

const ProductDetailsPage = async (props: { params: Promise<{ slug: string }> }) => {
  const { slug } = await props.params;

  const dbProduct = await getProductBySlug(slug);
  const product = dbProduct || sampleData.products.find((p) => p.slug === slug);
  if (!product) notFound();

  const id = dbProduct ? dbProduct.id : product.slug;
  const price = 'price' in product ? Number(product.price) : 0;
  const stock = 'stock' in product ? (product as any).stock : 0;
  const listingId = 'listingId' in product ? (product as any).listingId : null;
  const images = 'images' in product ? product.images : [''];

  // Increment view counter for the listing if it exists
  if (listingId) {
    incrementListingView(listingId).catch(() => {
      // Silently ignore view-tracking errors
    });
  }

  return (
    <>
      <section>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="w-full aspect-square bg-muted rounded-xl overflow-hidden relative">
              {images[0] ? (
                <Image
                  src={images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 40vw"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-6xl text-muted-foreground/30">{product.name.charAt(0)}</div>
                </div>
              )}
            </div>
          </div>
          <div className="col-span-2 space-y-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">
                {product.brand || ''} &middot; {(product as any).categorySlug || ''}
              </p>
              <h1 className="text-3xl font-bold mt-2">{product.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Rating value={4.5} />
                <span className="text-sm text-muted-foreground">(12 reviews)</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-exobe-red">
              {formatCurrency(price)}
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
                  <span className="font-bold">{formatCurrency(price)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  {stock > 0 ? (
                    <Badge variant="success">In Stock</Badge>
                  ) : (
                    <Badge variant="destructive">Out of Stock</Badge>
                  )}
                </div>
                {stock > 0 && (
                  <AddToCart
                    item={{
                      productId: id,
                      listingId: listingId,
                      name: product.name,
                      slug: product.slug,
                      price: price.toString(),
                      qty: 1,
                      image: images[0] || "",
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
