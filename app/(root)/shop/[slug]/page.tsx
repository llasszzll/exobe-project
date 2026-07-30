import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { prisma } from "@/db/prisma";
import Image from "next/image";
import Link from "next/link";

const ShopPage = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const shop = await prisma.shop.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        include: { product: true },
        orderBy: { createdAt: "desc" },
      },
      owner: { select: { name: true } },
    },
  });

  if (!shop) {
    return (
      <div className="flex-center min-h-[60vh] flex-col gap-4">
        <h1 className="text-2xl font-bold">Shop not found</h1>
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Shop Header */}
      <div className="bg-muted/50 rounded-lg p-8">
        <div>
          <h1 className="text-4xl font-bold">{shop.name}</h1>
          <p className="text-muted-foreground mt-2">Owned by {shop.owner.name}</p>
          {shop.description && <p className="text-base mt-4">{shop.description}</p>}
          <div className="flex gap-4 mt-4 text-sm">
            {shop.contactEmail && <span>{shop.contactEmail}</span>}
            {shop.contactPhone && <span>{shop.contactPhone}</span>}
          </div>
          {shop.isVerified && (
            <Badge className="mt-4 bg-green-500/10 text-green-600 border-0">Verified Seller</Badge>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Products for Sale</h2>
        {shop.products.length === 0 ? (
          <p className="text-muted-foreground">No products available at this time.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {shop.products.map((vp) => (
              <Link key={vp.id} href={`/product/${vp.product.slug}`}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    {/* Image */}
                    <div className="relative h-48 mb-4 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                      {vp.product.images[0] ? (
                        <Image
                          src={vp.product.images[0]}
                          alt={vp.product.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          unoptimized={!vp.product.images[0].startsWith("/")}
                        />
                      ) : (
                        <span className="text-4xl text-muted-foreground/30">{vp.product.name.charAt(0)}</span>
                      )}
                    </div>

                    {/* Details */}
                    <h3 className="font-semibold line-clamp-2">{vp.product.name}</h3>

                    {vp.product.brand && (
                      <p className="text-xs text-muted-foreground mt-1">{vp.product.brand}</p>
                    )}

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-exobe-red">
                        {formatCurrency(Number(vp.price))}
                      </span>
                      {vp.discountPrice && (
                        <span className="text-sm line-through text-muted-foreground">
                          {formatCurrency(Number(vp.discountPrice))}
                        </span>
                      )}
                    </div>

                    {/* Stock Status */}
                    <div className="mt-4">
                      {vp.stock > 0 ? (
                        <Badge className="bg-green-500/10 text-green-600 border-0">
                          {vp.stock} in stock
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Out of stock</Badge>
                      )}
                    </div>

                    <Button className="w-full mt-4 bg-exobe-red hover:bg-exobe-red/90" disabled={vp.stock === 0}>
                      {vp.stock > 0 ? "View Details" : "Out of Stock"}
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
