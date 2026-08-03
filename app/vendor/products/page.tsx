"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getVendorProducts, deleteVendorProduct, getVendorShop } from "@/lib/actions/vendor.actions";
import { toast } from "sonner";
import { EditProductModal } from "./edit-product-modal";
import { ExternalLink } from "lucide-react";

interface VendorProductItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  images?: string[];
  price: number;
  discountPrice: number | null;
  stock: number;
  status: string;
  views: number;
  sales: number;
  createdAt: Date;
  category?: string;
  description?: string;
  brand?: string;
}

const VendorProductsPage = () => {
  const [products, setProducts] = useState<VendorProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<VendorProductItem | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [shopSlug, setShopSlug] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const [productsData, shopData] = await Promise.all([
        getVendorProducts(),
        getVendorShop(),
      ]);
      setProducts(productsData as VendorProductItem[]);
      setShopSlug(shopData?.slug || null);
      setLoading(false);
    };
    load();
  }, []);

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    setDeleting(productId);
    const result = await deleteVendorProduct(productId);
    setDeleting(null);

    if (result.success) {
      toast.success(result.message);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } else {
      toast.error(result.message);
    }
  };

  if (loading) {
    return (
      <div className="flex-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Products</h1>
          <p className="text-muted-foreground">Manage your product listings</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          {shopSlug && (
            <Button asChild variant="outline">
              <a href={`/shop/${shopSlug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> View Public Shop
              </a>
            </Button>
          )}
          <Button asChild className="bg-exobe-red hover:bg-exobe-red/90">
            <Link href="/vendor/products/create">
              <Plus className="mr-2 h-4 w-4" /> Add Product
            </Link>
          </Button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="flex-center min-h-[40vh] flex-col gap-4">
          <Package className="h-12 w-12 text-muted-foreground/50" />
          <h2 className="text-xl font-semibold">No products yet</h2>
          <p className="text-muted-foreground text-sm">List your first product to start selling.</p>
          <Button asChild>
            <Link href="/vendor/products/create">Add Your First Product</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {products.map((product) => (
            <Card key={product.id} className="rounded-xl transition-colors hover:border-exobe-red/40">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="hidden sm:flex w-12 h-12 bg-muted rounded-lg shrink-0 items-center justify-center overflow-hidden">
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                          unoptimized={!product.image.startsWith("/")}
                        />
                      ) : (
                        <span className="text-sm text-muted-foreground/30 font-semibold">
                          {product.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <Badge
                      variant={product.status === "active" ? "success" : "secondary"}
                      className="uppercase tracking-wide font-mono text-[10px] px-2 py-0.5 shrink-0"
                    >
                      {product.status}
                    </Badge>
                    <h3 className="font-semibold tracking-tight truncate text-base min-w-0 flex-1">
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => setEditingProduct(product)}
                      title="Edit product"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => handleDelete(product.id)}
                      disabled={deleting === product.id}
                      title="Delete product"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editingProduct && (
        <EditProductModal
          open={!!editingProduct}
          onOpenChange={(open) => {
            if (!open) setEditingProduct(null);
          }}
          onSaved={(updated) => {
            setProducts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
          }}
          product={{
            id: editingProduct.id,
            name: editingProduct.name,
            description: editingProduct.description || "",
            category: editingProduct.category || "",
            brand: editingProduct.brand,
            price: editingProduct.price,
            discountPrice: editingProduct.discountPrice || undefined,
            stock: editingProduct.stock,
            image: editingProduct.image || undefined,
            images: editingProduct.images || [],
          }}
        />
      )}
    </div>
  );
};

export default VendorProductsPage;
