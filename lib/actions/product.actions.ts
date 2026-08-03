"use server";
import { prisma } from '@/db/prisma'
import { convertToObject, formatError } from "../utils";
import { LATEST_PRODUCTS_LIMIT, PAGE_SIZE } from "../constants";
import { revalidatePath } from 'next/cache';
import { insertProductSchema, updateProductSchema } from '../validators';
import {z} from 'zod';
import { Prisma } from '@/db/generated/client';
import { requireAdmin } from '../auth-gaurd';

// Get Latest Products
export async function getLatestProducts() {
    const data = await prisma.product.findMany({
        take: LATEST_PRODUCTS_LIMIT,
        orderBy: {
            createdAt: 'desc'
        }
    })

    return convertToObject (data);
}


// GET SINGLE PRODUCT BY SLUG /product/slug/page.tsx
// Enriches with real pricing from the cheapest active VendorProduct listing
export async function getProductBySlug(slug: string) {
    const product = await prisma.product.findFirst({
        where: {slug: slug}
    });

    if (!product) return null;

    // Fetch the cheapest active listing for this product
    const listing = await prisma.vendorProduct.findFirst({
        where: {
            productId: product.id,
            isActive: true,
            stock: { gt: 0 }
        },
        orderBy: { price: 'asc' },
        include: { shop: { select: { id: true, name: true, slug: true } } }
    });

    return {
        ...product,
        price: listing ? Number(listing.price) : 0,
        stock: listing ? listing.stock : 0,
        listingId: listing?.id ?? null,
        shopName: listing?.shop.name ?? null,
        shopSlug: listing?.shop.slug ?? null
    };
}

// GET SINGLE PRODUCT BY ID
// Enriches with real pricing from the cheapest active VendorProduct listing
export async function getProductById(id: string) {
    const product = await prisma.product.findFirst({
        where: {id: id}
    });

    if (!product) return null;

    // Fetch the cheapest active listing for this product
    const listing = await prisma.vendorProduct.findFirst({
        where: {
            productId: product.id,
            isActive: true,
            stock: { gt: 0 }
        },
        orderBy: { price: 'asc' },
        include: { shop: { select: { id: true, name: true, slug: true } } }
    });

    const enriched = {
        ...product,
        price: listing ? Number(listing.price) : 0,
        stock: listing ? listing.stock : 0,
        listingId: listing?.id ?? null,
        shopName: listing?.shop.name ?? null,
        shopSlug: listing?.shop.slug ?? null
    };

    return convertToObject(enriched);
}

// Get All Products
export async function getAllProducts({
    query,
    limit = PAGE_SIZE,
    page,
    category,
    price,
    rating,
    sort,
} : {
    query: string;
    limit?: number;
    page: number;
    category?: string;
    price?: string;
    rating?: string;
    sort?: string 
}) {
    // QUERY FILTER
    const queryFilter: Prisma.ProductWhereInput = 
        query && query !== 'all' ? {
            name: {
                contains: query,
                mode: 'insensitive',
            } as Prisma.StringFilter,
        }:{};

    // Category Filter
    const categoryFilter = category && category !== 'all' ? { category } as any : {};

    // Price Filter
    const priceFilter = price && price !== 'all' ? {
            price: {
                gte:Number(price?.split('-')[0]),
                lte:Number(price?.split('-')[1]),
            }
        } as any : {};

    // Filter Rating
    const ratingFilter = rating && rating !== 'all' ? {
            rating: {
                gte: Number(rating),
            }
        } as any : {};
    

    const data = await prisma.product.findMany({
        orderBy: sort === 'lowest' 
        ?  {price: 'asc'} as any
        : sort === 'highest'
        ? {price: 'desc'} as any
        : sort === 'rating'
        ? {rating: 'desc'} as any
        : {createdAt: 'desc'},
        where: {
            ...queryFilter,
            ...categoryFilter,
            ...priceFilter,
            ...ratingFilter
        },
        skip: (page - 1) * limit,
        take: limit
    });

    const dataCount = await prisma.product.count();

    return {
        data,
        totalPages: Math.ceil(dataCount / limit)
    }

}

// DELETE A SINGLE PRODUCT
export async function deleteProduct(id: string) {
    try {
        await requireAdmin();

        const productExists = await prisma.product.findFirst({
            where: {id}
        })
        if(!productExists) throw new Error('Product not Found');

        await prisma.product.delete({
            where: {id}
        });

        revalidatePath('/admin/products');

        return{
            success: true,
            message: 'Product Deleted Successfully'
        }

        
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}

// Create a Product
export async function createProduct(data: z.infer<typeof insertProductSchema>) {
    try {
        await requireAdmin();

        const product = insertProductSchema.parse(data);

        await prisma.product.create({ data: product as any});

        revalidatePath('/admin/products')

        return{
            success: true,
            message: 'Product Created Successfully'
        }
        
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}
// UPDATE a Product
export async function updateProduct(data: z.infer<typeof updateProductSchema>) {
    try {
        await requireAdmin();

        const product = updateProductSchema.parse(data);
        const productExists = await prisma.product.findFirst({
            where: {id: product.id}
        })
        if(!productExists) throw new Error('Product not found');

        await prisma.product.update({
            where: {id: product.id},
            data: product as any
        })

        revalidatePath('/admin/products');

        return{
            success: true,
            message: 'Product Updated Successfully'
        }
        
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}

// Get all Categories
export async function getAllCategories() {
    const data = await (prisma.product as any).groupBy({
        by: ['categoryId'],
        _count: true
    })
    return data;
}

// Get CAROUSEL items 4/ Featured Products
export async function getFeaturedProducts() {
    const data = await prisma.product.findMany({
        where: {isFeatured: true},
        orderBy: { createdAt: 'desc'},
        take: 4
    });

    return convertToObject(data);
}
