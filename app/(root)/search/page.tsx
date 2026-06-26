import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/db/prisma";

const SearchPage = async (props: {
  searchParams?: Promise<{ q?: string; category?: string }>;
}) => {
  const searchParams = await props.searchParams;
  const query = searchParams?.q?.toLowerCase() || "";
  const categorySlug = searchParams?.category || "";

  const [allProducts, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, listings: { take: 1, where: { isActive: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  let products = allProducts;

  if (query) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }

  if (categorySlug) {
    products = products.filter((p) => p.category.slug === categorySlug);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <aside className="md:col-span-1">
        <Card>
          <CardHeader>
            <h3 className="font-semibold">Categories</h3>
          </CardHeader>
          <CardContent className="space-y-1">
            <Link
              href="/search"
              className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                !categorySlug ? "bg-exobe-red/10 text-exobe-red" : "hover:bg-accent"
              }`}
            >
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/search?category=${cat.slug}`}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  categorySlug === cat.slug
                    ? "bg-exobe-red/10 text-exobe-red"
                    : "hover:bg-accent"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </CardContent>
        </Card>
      </aside>
      <div className="md:col-span-3">
        <div className="flex items-center gap-4 mb-6">
          <form className="flex-1 flex gap-2">
            <Input
              name="q"
              placeholder="Search products..."
              defaultValue={query}
              className="flex-1"
            />
            <Button type="submit" variant="ghost" size="icon">
              <SearchIcon className="h-4 w-4" />
            </Button>
          </form>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const image = product.images?.[0] || null;
              return (
              <Link key={product.slug} href={`/product/${product.slug}`}>
                <Card className="hover:shadow-lg transition-all hover:-translate-y-1">
                  <CardHeader className="p-0 items-center">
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
                  </CardHeader>
                  <CardContent className="p-4 space-y-2">
                    <div className="text-xs text-muted-foreground uppercase">
                      {product.brand || ""}
                    </div>
                    <h3 className="font-medium line-clamp-2">{product.name}</h3>
                    <p className="text-lg font-bold text-exobe-red">
                      R{Number(product.listings?.[0]?.price || 0).toFixed(2)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
