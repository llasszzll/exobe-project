"use server";

import { prisma } from "@/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { convertToObject, formatError } from "../utils";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { vendorProfileSchema } from "../validators";
import { VendorDashboardStats } from "@/types";
import { sendVendorApplication } from "@/email";
import slugify from "slugify";
import { Prisma } from "@/db/generated/client";

async function requireVendorSession() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");
  if (session.user.role !== "vendor" && session.user.role !== "admin") redirect("/unauthorized");
  return session;
}

// Public: increment view counter for a product listing (no auth required)
export async function incrementListingView(listingId: string) {
  try {
    await prisma.vendorProduct.update({
      where: { id: listingId },
      data: { views: { increment: 1 } }
    });
  } catch {
    // Silent failure — views are non-critical
  }
}

export async function getVendorShop() {
  try {
    const session = await requireVendorSession();
    const shop = await prisma.shop.findUnique({
      where: { ownerId: session.user.id },
      include: { owner: { select: { name: true, email: true } } },
    });
    return convertToObject(shop);
  } catch (error) {
    if ((error as any)?.message?.includes("NEXT_REDIRECT")) throw error;
    return null;
  }
}

export async function getVendorDashboardStats(): Promise<VendorDashboardStats | null> {
  try {
    const session = await requireVendorSession();
    const userId = session.user.id;

    const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });
    if (!shop) return null;

    const shopId = shop.id;

    const vendorProducts = await prisma.vendorProduct.findMany({
      where: { userId },
      include: {
        product: { select: { name: true, category: { select: { name: true } } } },
      },
    });

    const totalProducts = vendorProducts.length;
    const totalViews = vendorProducts.reduce((sum, vp) => sum + vp.views, 0);
    const totalSales = vendorProducts.reduce((sum, vp) => sum + vp.sales, 0);

    const vendorOrdersAgg = await prisma.vendorOrder.aggregate({
      where: { shopId },
      _sum: { total: true },
      _count: true,
    });
    const totalRevenue = Number(vendorOrdersAgg._sum.total || 0);
    const totalOrders = vendorOrdersAgg._count;

    const recentOrders = await prisma.vendorOrder.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        order: {
          select: { id: true, user: { select: { name: true } } },
        },
        items: {
          include: {
            vendorProduct: { select: { id: true } },
          },
        },
      },
    });

    const salesDataRaw = await prisma.$queryRaw<
      { month: string; totalSales: string }[]
    >`
      SELECT to_char("createdAt", 'MM/YY') as "month",
             COALESCE(SUM("total"), 0) as "totalSales"
      FROM "VendorOrder"
      WHERE "shopId" = ${shopId}::uuid
        AND "createdAt" >= NOW() - INTERVAL '12 months'
      GROUP BY date_trunc('month', "createdAt")
      ORDER BY date_trunc('month', "createdAt") ASC
    `;

    const salesData = salesDataRaw.map((entry) => ({
      date: entry.month,
      totalSales: Number(entry.totalSales),
    }));

    const productPerformance = vendorProducts.map((vp) => ({
      name: vp.product.name,
      sales: vp.sales,
      views: vp.views,
    }));

    const categoryMap = new Map<string, { products: number; sales: number; revenue: number }>();
    for (const vp of vendorProducts) {
      const catName = vp.product.category?.name || "Uncategorized";
      const entry = categoryMap.get(catName) || { products: 0, sales: 0, revenue: 0 };
      entry.products++;
      entry.sales += vp.sales;
      entry.revenue += Number(vp.price) * vp.sales;
      categoryMap.set(catName, entry);
    }
    const categoryBreakdown = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      ...data,
    }));

    const mappedOrders = recentOrders.map((vo) => ({
      id: vo.id,
      orderId: vo.orderId,
      shopId: vo.shopId,
      status: vo.status,
      subTotal: vo.subTotal.toString(),
      commission: vo.commission.toString(),
      total: vo.total.toString(),
      notes: vo.notes,
      emailSent: vo.emailSent,
      createdAt: vo.createdAt,
      shop: shop as any,
      items: vo.items.map((item) => ({
        id: item.id,
        vendorOrderId: item.vendorOrderId,
        vendorProductId: item.vendorProductId,
        qty: item.qty,
        price: item.price.toString(),
      })),
    }));

    return convertToObject({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalViews,
      totalSales,
      recentOrders: mappedOrders,
      salesData,
      productPerformance,
      categoryBreakdown,
    });
  } catch (error) {
    if ((error as any)?.message?.includes("NEXT_REDIRECT")) throw error;
    return null;
  }
}

export async function getVendorOrders() {
  try {
    const session = await requireVendorSession();
    const shop = await prisma.shop.findUnique({ where: { ownerId: session.user.id } });
    if (!shop) return [];

    const orders = await prisma.vendorOrder.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "desc" },
      include: {
        order: {
          select: { user: { select: { name: true } } },
        },
        items: {
          include: {
            vendorProduct: {
              select: { product: { select: { name: true } } },
            },
          },
        },
      },
    });

    return convertToObject(
      orders.map((o) => ({
        id: o.id,
        orderRef: `#EXO-${o.orderId.substring(0, 6).toUpperCase()}`,
        customer: o.order.user.name,
        items: o.items.length,
        total: Number(o.total),
        status: o.status,
        date: o.createdAt,
      }))
    );
  } catch (error) {
    if ((error as any)?.message?.includes("NEXT_REDIRECT")) throw error;
    return [];
  }
}

export async function getVendorProducts() {
  try {
    const session = await requireVendorSession();
    const userId = session.user.id;

    const vendorProducts = await prisma.vendorProduct.findMany({
      where: { userId },
      include: { product: { include: { category: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
    });

    return convertToObject(
      vendorProducts.map((vp) => ({
        id: vp.id,
        productId: vp.productId,
        name: vp.product.name,
        slug: vp.product.slug,
        image: vp.product.images[0] || null,
        price: Number(vp.price),
        discountPrice: vp.discountPrice ? Number(vp.discountPrice) : null,
        stock: vp.stock,
        status: vp.isActive ? "active" : "inactive",
        views: vp.views,
        sales: vp.sales,
        createdAt: vp.createdAt,
        category: vp.product.category?.name || "",
        description: vp.product.description,
        brand: vp.product.brand,
      }))
    );
  } catch (error) {
    if ((error as any)?.message?.includes("NEXT_REDIRECT")) throw error;
    return [];
  }
}

export async function updateVendorProfile(data: z.infer<typeof vendorProfileSchema>) {
  try {
    const session = await requireVendorSession();

    const parsed = vendorProfileSchema.parse(data);

    const shop = await prisma.shop.findUnique({ where: { ownerId: session.user.id } });
    if (!shop) throw new Error("Shop not found");

    // Update both shop and user information in a transaction
    await prisma.$transaction(async (tx) => {
      await (tx.shop as any).update({
        where: { id: shop.id },
        data: {
          name: parsed.shopName,
          description: parsed.shopDescription || null,
          contactEmail: parsed.shopContactEmail || null,
          contactPhone: parsed.shopContactPhone || null,
          address: parsed.shopAddress || null,
        },
      });

      // Update the owner's name and phone on the User record
      await (tx.user as any).update({
        where: { id: session.user.id },
        data: {
          name: parsed.name,
          phone: parsed.phone || null,
        },
      });
    });

    revalidatePath("/vendor/profile");
    revalidatePath("/vendor/dashboard");

    return { success: true, message: "Profile updated successfully" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateVendorOrderStatus(orderId: string, status: string) {
  try {
    const session = await requireVendorSession();
    const shop = await prisma.shop.findUnique({ where: { ownerId: session.user.id } });
    if (!shop) throw new Error("Shop not found");

    // Verify the order belongs to this vendor's shop
    const vendorOrder = await prisma.vendorOrder.findFirst({
      where: { id: orderId }
    });
    if (!vendorOrder) throw new Error("Order not found");
    if (vendorOrder.shopId !== shop.id) throw new Error("Not authorized to update this order");

    // Validate status against allowed values
    const allowedStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid order status");
    }

    await prisma.vendorOrder.update({
      where: { id: orderId },
      data: { status },
    });

    revalidatePath("/vendor/orders");
    return { success: true, message: `Order updated to ${status}` };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function applyVendor(data: {
  name: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, message: "You must be signed in to apply" };
    }

    const existingShop = await prisma.shop.findUnique({
      where: { ownerId: session.user.id },
    });
    if (existingShop) {
      return { success: false, message: "You already have a vendor shop" };
    }

    const slug = slugify(data.name, { lower: true });

    const shop = await prisma.shop.create({
      data: {
        ownerId: session.user.id,
        name: data.name,
        slug,
        description: data.description || null,
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        address: data.address || null,
        isVerified: false,
      },
    });

    if (session.user.role === "customer") {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { role: "vendor" },
      });
    }

    await sendVendorApplication({
      shopName: shop.name,
      ownerName: session.user.name || session.user.email || "",
      ownerEmail: session.user.email || "",
      contactPhone: data.contactPhone || "",
      description: data.description || "",
    });

    revalidatePath("/vendor/dashboard");

    return { success: true, message: "Application submitted! You'll be notified once approved." };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function createVendorProduct(data: {
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images?: string[];
}) {
  try {
    const session = await requireVendorSession();
    const userId = session.user.id;

    const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });
    if (!shop) throw new Error("Vendor shop not found");

    const slug = slugify(data.name);
    const categoryData = await prisma.category.findFirst({ where: { name: data.category } });
    if (!categoryData) throw new Error("Category not found");

    const product = await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: data.name,
        slug,
        description: data.description,
        brand: data.brand || null,
        images: data.images || [],
        stock: data.stock,
        categoryId: categoryData.id,
      },
    });

    const vendorProduct = await prisma.vendorProduct.create({
      data: {
        shopId: shop.id,
        productId: product.id,
        userId: userId,
        price: new Prisma.Decimal(data.price),
        discountPrice: data.discountPrice ? new Prisma.Decimal(data.discountPrice) : null,
        stock: data.stock,
        isActive: true,
      },
    });

    revalidatePath("/vendor/products");

    return { success: true, message: "Product listed successfully!", productId: vendorProduct.id };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function updateVendorProduct(vendorProductId: string, data: {
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images?: string[];
}) {
  try {
    const session = await requireVendorSession();
    const userId = session.user.id;

    const vp = await prisma.vendorProduct.findUnique({
      where: { id: vendorProductId },
      include: { shop: true, product: true },
    });

    if (!vp) throw new Error("Product not found");
    if (vp.userId !== userId) throw new Error("Not authorized to edit this product");

    const categoryData = await prisma.category.findFirst({ where: { name: data.category } });
    if (!categoryData) throw new Error("Category not found");

    await prisma.product.update({
      where: { id: vp.productId },
      data: {
        name: data.name,
        description: data.description,
        brand: data.brand || null,
        images: data.images && data.images.length > 0 ? data.images : vp.product.images,
        categoryId: categoryData.id,
      },
    });

    await prisma.vendorProduct.update({
      where: { id: vendorProductId },
      data: {
        price: new Prisma.Decimal(data.price),
        discountPrice: data.discountPrice ? new Prisma.Decimal(data.discountPrice) : null,
        stock: data.stock,
      },
    });

    revalidatePath("/vendor/products");

    return { success: true, message: "Product updated successfully!" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteVendorProduct(vendorProductId: string) {
  try {
    const session = await requireVendorSession();
    const userId = session.user.id;

    const vp = await prisma.vendorProduct.findUnique({
      where: { id: vendorProductId },
    });

    if (!vp) throw new Error("Product not found");
    if (vp.userId !== userId) throw new Error("Not authorized to delete this product");

    await prisma.vendorProduct.delete({
      where: { id: vendorProductId },
    });

    revalidatePath("/vendor/products");

    return { success: true, message: "Product deleted successfully!" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
