"use server"

// Functions
// Get user item and add it to the cart

import { CartItem } from "@/types"
import { cookies } from "next/headers"
import { convertToObject, formatError, round2 } from "../utils"
import { auth } from "@/auth";
import { prisma } from "@/db/prisma";
import { cartItemSchema, insertCartSchema } from "../validators";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/db/generated/client";
import { string } from "zod";

// Calculate Cart Prices
const calcPrice = (items: CartItem[]) => {
    const itemsPrice = round2(
        items.reduce((acc, item) => acc + Number(item.price) * item.qty, 0)
    ),
    shippingPrice = round2(itemsPrice > 100 ? 0 : 10),
    taxPrice = round2(0.15 * itemsPrice),
    totalPrice = round2(itemsPrice + taxPrice + shippingPrice);

    return {
        itemsPrice: itemsPrice.toFixed(2),
        shippingPrice: shippingPrice.toFixed(2),
        taxPrice: taxPrice.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
    }

}

export async function addItemToCart(data: CartItem ) {
    try {

        // Check for cart cookie
        const sessionCartId = (await cookies()).get('sessionCartId')?.value;
        if(!sessionCartId) throw new Error ('Cart Session not Found');

        // Get Session and User Id
        const session = await auth();
        const userId = session?.user?.id ? (session.user.id as string) : undefined;

        // Get Cart

        const cart = await getMyCart();

        // Parse and Validate
        const item = cartItemSchema.parse(data);

         // Find Product in Database (by ID or slug)
         const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.productId);
         let product;
         if (isUuid) {
            product = await prisma.product.findFirst({ where: { id: item.productId } })
         }
         if (!product) {
            product = await prisma.product.findFirst({ where: { slug: item.productId } })
         }
         if(!product) throw new Error('Product Not Found');

         const p = product as any;

         // Determine available stock: check vendor listing first if listingId exists, else check Product.stock
         let availableStock = p.stock;
         if (item.listingId) {
            const vendorProduct = await prisma.vendorProduct.findFirst({
               where: { id: item.listingId }
            });
            if (vendorProduct) {
               availableStock = vendorProduct.stock;
            }
         }

         if(!cart) {
            // Create New Card object
            const newCart = insertCartSchema.parse({
                userId: userId,
                items: [item],
                sessionCartId: sessionCartId,
                ...calcPrice([item])
            })

            // Add to Database
            await prisma.cart.create({
                data: newCart
            })

            // Revalidate the Product Page
            revalidatePath(`/product/${product.slug}`)

            // What To Return
            return {
                success: true,
                message: `${product.name} added to Cart`
            }
        } else {
            // Check if the item is ALREADY in the cart
            const existItem = (cart.items as CartItem[]).find((x) => x.productId === item.productId && x.listingId === item.listingId);

            if(existItem) {
                // Check if stock is available
                if(availableStock < existItem.qty + 1) {
                    throw new Error('Not Enough Stock');
                }

                // Increase the quantity
            (cart.items as CartItem[]).find((x) => x.productId === item.productId && x.listingId === item.listingId)!.qty = existItem.qty + 1;



            } else {
                // If Item does not exist in cart

                // Check Stock
                if (availableStock < 1) throw new Error('Not Enough Stock');
                // Add item to the cart.items
                cart.items.push(item);

            }
            // Save to Database
            await prisma.cart.update({
                where: {id: cart.id},
                data: {
                    items: cart.items as CartItem[],
                    ...calcPrice(cart.items as CartItem[])
                }
            })
            // Revalidate Path
            revalidatePath(`/product/${product.slug}`);

            return {
        success: true,
        message: `${product.name} ${
          existItem ? 'updated in' : 'added to'
        } cart`,
      };
        }
    } catch (error) {
        return  {
            success:  false,
            message: formatError(error)
        }
    }
}
        
        // TESTING
        // console.log(newCart);
        // console.log({
        //     "Session Cart ID": sessionCartId,
        //     "User Id" : userId,
        //     "Item Requested": item,
        //     "Product Found": product,
        // });




export async function getMyCart() {
     // Check for cart cookie
        const sessionCartId = (await cookies()).get('sessionCartId')?.value;
        if(!sessionCartId) throw new Error ('Cart Session not Found');

        // Get Session and User Id
        const session = await auth();
        const userId = session?.user?.id ? (session.user.id as string) : undefined;

        // Get User Cart from Database
        const cart = await prisma.cart.findFirst({
            where: userId ? {userId: userId} : { sessionCartId: sessionCartId}
        })

        if(!cart) return undefined

        // Convert Decimals and Return
        return convertToObject({
            ...cart,
            items: cart.items as CartItem[],
            itemsPrice: cart.itemsPrice.toString(),
            totalPrice: cart.totalPrice.toString(),
            shippingPrice: cart.shippingPrice.toString(),
            taxPrice: cart.taxPrice.toString(),
        })

}

export async function removeItemFromCart(productId: string) {
    try {
        // Check for cart cookie
        const sessionCartId = (await cookies()).get('sessionCartId')?.value;
        if(!sessionCartId) throw new Error ('Cart Session not Found');

        // Get Product
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);
        let product;
        if (isUuid) {
            product = await prisma.product.findFirst({ where: { id: productId } })
        }
        if (!product) {
            product = await prisma.product.findFirst({ where: { slug: productId } })
        }
        if(!product) throw new Error('Product Not Found');

        // Get User Cart
        const cart = await getMyCart();
        if(!cart) throw new Error('Cart Not Found');

        // Check for item
        const exist = (cart.items as CartItem[]).find((x) => x.productId === productId);
        if(!exist) throw new Error('Item Not Found');

        // Check if Cart has 1qty
        if(exist.qty === 1) {
            // Remove item from Cart
            cart.items = (cart.items as CartItem[]).filter((x) => x.productId !== exist.productId)
        }  else {
            // Decrease qty
            (cart.items as CartItem[]).find((x) => x.productId === productId)!.qty = exist.qty - 1

        }

        // Update cart in Database
        await prisma.cart.update({
            where: {id: cart.id},
            data: {
                items: cart.items as CartItem[],
                    ...calcPrice(cart.items as CartItem[])
            }
        })

        // Revalidate PATH
        revalidatePath(`/product/${product.slug}`);

        return {
            success: true,
            message: `${product.name} was removed from Cart`
        }
        
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
    
}
