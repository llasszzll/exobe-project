"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { CATEGORIES } from "@/lib/constants";
import { updateVendorProduct } from "@/lib/actions/vendor.actions";
import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { X } from "lucide-react";
import Image from "next/image";

interface EditProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (updated: any) => void;
  product: {
    id: string;
    name: string;
    description: string;
    category: string;
    brand?: string;
    price: number;
    discountPrice?: number;
    stock: number;
    image?: string;
    images?: string[];
  };
}

export function EditProductModal({ open, onOpenChange, onSaved, product }: EditProductModalProps) {
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>(product.images?.length ? product.images : (product.image ? [product.image] : []));
  const [formData, setFormData] = useState({
    name: product.name,
    description: product.description,
    category: product.category,
    brand: product.brand || "",
    price: product.price.toString(),
    discountPrice: product.discountPrice?.toString() || "",
    stock: product.stock.toString(),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({ ...prev, category: value }));
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (images.length < 3) {
      toast.error("Please have at least 3 product images");
      return;
    }

    setLoading(true);

    const result = await updateVendorProduct(product.id, {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      brand: formData.brand || undefined,
      price: Number(formData.price),
      discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
      stock: Number(formData.stock),
      images: images,
    });

    setLoading(false);

    if (result.success) {
      toast.success(result.message);
      // Notify parent to update the product list
      if (onSaved) {
        onSaved({
          id: product.id,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          brand: formData.brand || undefined,
          price: Number(formData.price),
          discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
          stock: Number(formData.stock),
          images: images,
          image: images[0] || "",
        });
      }
      onOpenChange(false);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto w-full max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Images */}
          <div className="space-y-3">
            <div>
              <Label>Product Images (3-5 required) *</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Upload 3 to 5 images. Max 4MB each.
              </p>
            </div>

            {/* Upload Button */}
            {images.length < 5 && (
              <div className="border-2 border-dashed border-muted rounded-lg p-4">
                <UploadButton<OurFileRouter, "productImage">
                  endpoint="productImage"
                  onClientUploadComplete={(res) => {
                    if (res) {
                      const newImages = res.map((file) => file.url);
                      setImages((prev) => [...prev.slice(0, 5 - newImages.length), ...newImages]);
                      toast.success("Images uploaded successfully");
                    }
                  }}
                  onUploadError={(error: Error) => {
                    toast.error(`Upload failed: ${error.message}`);
                  }}
                  content={{
                    button({ ready, isUploading }) {
                      if (!ready) return "Getting ready...";
                      if (isUploading) return "Uploading...";
                      return `Add Images (${images.length}/5)`;
                    },
                  }}
                />
              </div>
            )}

            {/* Image Preview */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                      <Image
                        src={image}
                        alt={`Product ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="100px"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-0.5 right-0.5 bg-destructive text-white rounded-full p-1 hover:bg-destructive/90"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {images.length > 0 && images.length < 3 && (
              <p className="text-xs text-yellow-600">
                Need {3 - images.length} more image(s)
              </p>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-2">
            <Label htmlFor="edit-name">Product Name *</Label>
            <Input
              id="edit-name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category *</Label>
              <Select value={formData.category} onValueChange={handleSelectChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.slug} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-brand">Brand</Label>
              <Input
                id="edit-brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description *</Label>
            <Textarea
              id="edit-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price (ZAR) *</Label>
              <Input
                id="edit-price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-discountPrice">Discount Price</Label>
              <Input
                id="edit-discountPrice"
                name="discountPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.discountPrice}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-stock">Stock Quantity *</Label>
            <Input
              id="edit-stock"
              name="stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-exobe-red hover:bg-exobe-red/90"
              disabled={loading || images.length < 3}
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
