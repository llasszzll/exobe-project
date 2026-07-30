"use server";

import { prisma } from "@/db/prisma";

export type HomeProductItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  shopName: string;
  shopLocation: string;
  sales: number;
};

export async function getHomeProducts(): Promise<HomeProductItem[]> {
  const listings = await prisma.vendorProduct.findMany({
    where: { isActive: true, stock: { gt: 0 } },
    include: {
      product: { select: { name: true, slug: true, images: true } },
      shop: { select: { name: true, address: true } },
    },
    orderBy: [{ sales: "desc" }, { views: "desc" }],
    take: 6,
  });

  return listings.map((vp) => ({
    id: vp.id,
    productId: vp.productId,
    name: vp.product.name,
    slug: vp.product.slug,
    image: vp.product.images?.[0] || null,
    price: Number(vp.price),
    shopName: vp.shop.name,
    shopLocation: vp.shop.address?.split(",")[0]?.trim() || "",
    sales: vp.sales,
  }));
}
