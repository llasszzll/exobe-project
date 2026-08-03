"use server"

import { isRedirectError } from "next/dist/client/components/redirect-error"
import { convertToObject ,formatError } from "../utils";
import { auth } from "@/auth";
import { getMyCart } from "./cart.actions";
import { getUserById } from "./user.actions";
import { insertOrderSchema } from "../validators";
import { prisma } from "@/db/prisma";
import { CartItem, Order, ShippingAddress, PaymentResult } from "@/types";
import {paypal} from '@/lib/paypal';
import {stripe} from '@/lib/stripe';
import { revalidatePath } from "next/cache";
import { PAGE_SIZE } from "../constants";
import { Prisma } from "@/db/generated/client";
import { sendPurchaseReceipt } from "@/email";
import { requireAdmin } from "../auth-gaurd";

// Create Order
export async function createOrder () {
    try {
        // First get the SESSION and the USER
        const session = await auth();

        if(!session) throw new Error('User is not Authenticated');

        const cart = await getMyCart();
        const userId = session?.user?.id;

        if (!userId) throw new Error('User Not Found');

        const user = await getUserById(userId) as any

        if (!cart || cart.items.length === 0 ) {
            return {
                success: false,
                message: "Your Cart is Empty",
                redirectTo: '/cart'
            }
        }
        if (!user.address) {
            return {
                success: false,
                message: "No Shipping Address",
                redirectTo: '/shipping-address'
            }
        }
        if (!user.paymentMethod) {
            return {
                success: false,
                message: "No Payment Method",
                redirectTo: '/payment-method'
            }
        }

        // Create the order OBJECT // Creating the ORDER
        const order = insertOrderSchema.parse({
            userId: user.id,
            shippingAddress: user.address,
            paymentMethod: user.paymentMethod,
            itemsPrice: cart.itemsPrice,
            shippingPrice: cart.shippingPrice,
            taxPrice: cart.taxPrice,
            totalPrice: cart.totalPrice,
        });

        // Using the ORDER
        // Create a TRANSACTION to CREATE ORDER and ORDER ITEMS in DATABASE

        const insertedOrderId = await prisma.$transaction(async (tx) => {
            //Create Order
            const insertedOrder = await tx.order.create({
                data: order
            })
            // Create Order Items from Cart Items -- LOOP
            for (const item of cart.items as CartItem[]) {
                await tx.orderItem.create({
                    data: {
                        ...item,
                        price: item.price,
                        orderId: insertedOrder.id
                    }
                })
            }
            // UNDER the --LOOP
            // Clear the cart to EMPTY
            // Set Values back to 0
            await tx.cart.update({
                where: {id: cart.id},
                data: {
                    items: [],
                    totalPrice: 0,
                    taxPrice: 0,
                    shippingPrice: 0,
                    itemsPrice:0
                }
            })

            return insertedOrder.id;
        });


        if(!insertedOrderId) throw new Error('Order Not Created')

            return {
                success: true,
                message: 'Order Created',
                redirectTo: `/order/${insertedOrderId}`
            }
        
    } catch (error) {
        if(!isRedirectError(error)) throw error;

        return {
            success: false,
            message: formatError(error)
        }
    }
}

// GET ORDER BY ID

export async function getOrderById (orderId: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('User is not Authenticated');

    const data = await prisma.order.findFirst({
        where: {
            id: orderId
        },
        include: {
            orderitems: true,
            user: {
                select: {
                name: true,
                email: true
            }
        }
        }
    })

    // Only the order's owner or an admin may view it (prevents IDOR)
    if (data && data.userId !== session.user.id && session.user.role !== 'admin') {
        throw new Error('Not authorized to view this order');
    }

    // RETURN THE DATA
    return convertToObject(data as Order | null);
}

// Create NEW PayPal Order - FUNCTION
export async function createPaypalOrder(orderId: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        // Get Order from Database
        const order = await prisma.order.findFirst({
            where: {
                id: orderId
            }
        })

        // Only the order owner (or an admin) may start a payment for it
        if (order && order.userId !== session.user.id && session.user.role !== 'admin') {
            throw new Error('Not authorized for this order');
        }

        if(order) {
            // Create PayPal Order
            const paypalOrder = await paypal.createOrder(Number(order.totalPrice));

            // Update Order with PayPal Order.id
            await prisma.order.update({
                where: {id: orderId},
                data: {
                    paymentResult: {
                        id: paypalOrder.id,
                        email_address: '',
                        status: '',
                        pricePaid: 0,
                    }
                }
            });

            return {
                success: true,
                message: 'Item Order Created Successfully',
                data: paypalOrder.id,
            }
        }else {
            throw new Error('Order not found')
        } 
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// APPROVE PAYPAL ORDER and UPDATE ORDER ON PAGE
export async function approvePaypalOrder(
    orderId: string, 
    data: {orderID: string}
) {

    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        // Get Order from Database
        const order = await prisma.order.findFirst({
            where: {
                id: orderId
            }
        })

        if(!order) throw new Error('Order not found');

        // Only the order owner (or an admin) may approve a payment for it
        if (order.userId !== session.user.id && session.user.role !== 'admin') {
            throw new Error('Not authorized for this order');
        }

        const captureData = await paypal.capturePayment(data.orderID);

        if(!captureData || captureData.id !== (order.paymentResult as PaymentResult)?.id || captureData.status !== 'COMPLETED') {
            throw new Error('Error in PayPal Payment')
        }

        // Update the order to PAID
        await markOrderPaid({
            orderId,
            paymentResult: {
                id: captureData.id,
                status: captureData.status,
                email_address: captureData.payer.email_address,
                pricePaid: captureData.purchase_units[0]?.payments?.captures[0]?.amount?.value
            }
        });

        revalidatePath(`/order/${orderId}`);

        return{
            success: true,
            message: 'Your Order has been Paid',
        }

        
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// Internal: ensure the user has a Stripe Customer, creating one lazily if needed.
async function ensureStripeCustomer(user: { id: string; email: string; name: string; stripeCustomerId?: string | null }) {
    if (user.stripeCustomerId) return user.stripeCustomerId;

    const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
    });

    await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: customer.id },
    });

    return customer.id;
}

// Create a Stripe PaymentIntent for an order
export async function createStripePaymentIntent(orderId: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        const order = await prisma.order.findFirst({
            where: { id: orderId }
        });

        if (!order) throw new Error('Order not found');

        // Only the order owner (or an admin) may start a payment for it
        if (order.userId !== session.user.id && session.user.role !== 'admin') {
            throw new Error('Not authorized for this order');
        }

        if (order.isPaid) {
            return {
                success: false,
                message: 'Order already paid',
            };
        }

        const user = await getUserById(order.userId) as any;
        const stripeCustomerId = await ensureStripeCustomer(user);

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(Number(order.totalPrice) * 100),
            currency: 'usd',
            customer: stripeCustomerId,
            metadata: { orderId },
            automatic_payment_methods: { enabled: true },
        });

        // Update Order with a placeholder paymentResult (mirrors PayPal flow)
        await prisma.order.update({
            where: { id: orderId },
            data: {
                paymentResult: {
                    id: paymentIntent.id,
                    email_address: '',
                    status: '',
                    pricePaid: '0',
                }
            }
        });

        return {
            success: true,
            message: 'Payment Intent Created',
            data: paymentIntent.client_secret,
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// Webhook-only: confirm a Stripe payment succeeded and mark the order paid.
// NOT for client use -- must only be invoked from the verified Stripe webhook route,
// since it trusts paymentIntentId without a user session (the webhook signature IS the auth).
export async function confirmStripeOrderPaid({
    orderId,
    paymentIntentId
}: {
    orderId: string;
    paymentIntentId: string;
}) {
    try {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status !== 'succeeded' || paymentIntent.metadata.orderId !== orderId) {
            throw new Error('Stripe payment could not be verified for this order');
        }

        await markOrderPaid({
            orderId,
            paymentResult: {
                id: paymentIntent.id,
                status: paymentIntent.status,
                email_address: paymentIntent.receipt_email ?? '',
                pricePaid: (paymentIntent.amount_received / 100).toFixed(2),
            }
        });

        revalidatePath(`/order/${orderId}`);

        return {
            success: true,
            message: 'Your Order has been Paid',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// Internal: mark an order paid + decrement stock + create VendorOrders + send receipt.
// NOT exported as a server action so it can't be invoked directly by clients
// to mark arbitrary orders paid without payment. Callers must authorize first.
async function markOrderPaid({
    orderId,
    paymentResult
}: {
    orderId: string;
    paymentResult?: PaymentResult
}) {
    // Get Order from Database with all items and listing details
    const order = await prisma.order.findFirst({
        where: {
            id: orderId
        },
        include: {
            orderitems: {
                include: {
                    product: true
                }
            }
        }
    })
    if(!order) throw new Error('Order not found');

    if(order.isPaid) throw new Error('Order already Paid');

    // Group items by listing to create vendor orders
    const itemsByShop = new Map<string, typeof order.orderitems>();
    const listingToShop = new Map<string, string>();

    // Pre-fetch vendor product listings to get shop IDs
    for (const item of order.orderitems) {
        if (item.listingId) {
            const vendorProduct = await prisma.vendorProduct.findFirst({
                where: { id: item.listingId },
                include: { shop: true }
            });
            if (vendorProduct) {
                listingToShop.set(item.listingId, vendorProduct.shopId);
                if (!itemsByShop.has(vendorProduct.shopId)) {
                    itemsByShop.set(vendorProduct.shopId, []);
                }
                itemsByShop.get(vendorProduct.shopId)!.push(item);
            }
        }
    }

    // THE TRANSACTION to UPDATE ORDER, CREATE VENDOR ORDERS, DECREMENT STOCK, and INCREMENT SALES
    await prisma.$transaction(async(tx) => {
        // Iterate over products and update the stock
        for(const item of order.orderitems) {
            await (tx.product as any).update({
                where: {id: item.productId},
                data: {
                    stock: {increment: -item.qty},
                }
            })
        }

        // Create VendorOrders and VendorOrderItems for each shop, and increment sales
        for (const [shopId, items] of itemsByShop) {
            // Fetch shop to calculate commission
            const shop = await (tx.shop as any).findUnique({ where: { id: shopId } });
            if (!shop) continue;

            // Calculate subtotal for this shop's items
            const subTotal = Number(items.reduce((sum, item) => sum + (Number(item.price) * item.qty), 0));
            const commission = subTotal * (Number(shop.commissionRate) / 100);
            const total = subTotal - commission;

            // Create VendorOrder
            const vendorOrder = await (tx.vendorOrder as any).create({
                data: {
                    orderId,
                    shopId,
                    subTotal: new Prisma.Decimal(subTotal.toString()),
                    commission: new Prisma.Decimal(commission.toString()),
                    total: new Prisma.Decimal(total.toString()),
                    status: 'pending',
                }
            });

            // Create VendorOrderItems and increment sales for each listing
            for (const item of items) {
                if (item.listingId) {
                    await (tx.vendorOrderItem as any).create({
                        data: {
                            vendorOrderId: vendorOrder.id,
                            vendorProductId: item.listingId,
                            qty: item.qty,
                            price: new Prisma.Decimal(item.price.toString()),
                        }
                    });

                    // Increment sales counter on the listing
                    await (tx.vendorProduct as any).update({
                        where: { id: item.listingId },
                        data: { sales: { increment: item.qty } }
                    });
                }
            }
        }

        // Set the Order to PAID
        await tx.order.update({
            where: {id: orderId},
            data: {
                isPaid: true,
                paidAt: new Date(),
                paymentResult
            }
        })
    })

    // Get UPDATED ORDER after the TRANSACTION
    const updatedOrder = await prisma.order.findFirst({
        where: {id: orderId},
        include: {
            orderitems: true,
            user: {select: {name: true, email:true }}
        }
    })

    if(!updatedOrder) throw new Error('Order Not Found');

    sendPurchaseReceipt({
        order: {
            ...updatedOrder,
            shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
            paymentResult: updatedOrder.paymentResult as PaymentResult,
        }
    })

}

// Admin-only: manually mark an order as paid (defense-in-depth wrapper around markOrderPaid)
export async function updateOrderToPaid({
    orderId,
    paymentResult
}: {
    orderId: string;
    paymentResult?: PaymentResult
}) {
    await requireAdmin();
    return markOrderPaid({ orderId, paymentResult });
}

// Get User's Order
export async function getMyOrders({
    limit = PAGE_SIZE,
    page
}: {
    limit?: number;
    page: number;
}) {

    const session = await auth();

    if(!session) throw new Error('User is not Authorized')

    // Find the Data
    const data = await prisma.order.findMany({
        where: {userId: session.user?.id!},
        orderBy: {createdAt: 'desc'},
        take: limit,
        skip: (page - 1) * limit
    })

    const dataCount = await prisma.order.count({
        where: { userId: session.user?.id! }
    })

    return {
        data,
        totalPages: Math.ceil(dataCount / limit)
    }
}

type SalesDataType = {
    month: string;
    totalSales: number;
}[];

// Get Sales Data and Order Summary
export async function getOrderSummary() {
    await requireAdmin();

    // Get the COUNT for each resource
    const ordersCount = await prisma.order.count();
    const productsCount = await prisma.product.count();
    const usersCount = await prisma.user.count();

    // Calculate total Sales
    const totalSales = await prisma.order.aggregate({
        _sum: {totalPrice: true}
    })

    // Get Monthly Sales SQL QUERY
    const salesDataRaw = await prisma.$queryRaw<Array<{ month: string; totalSales: Prisma.Decimal}>>`SELECT to_char("createdAt", 'MM/YY') as "month", sum("totalPrice") as "totalSales" FROM "Order" GROUP BY to_char("createdAt", 'MM/YY')`;


    const salesData: SalesDataType = salesDataRaw.map((entry) => ({
    month: entry.month,
    totalSales: Number(entry.totalSales),
    }))

    // Get Latest Sales
    const latestSales = await prisma.order.findMany({
        orderBy: {createdAt: 'desc'},
        include: {
            user: {select: {name: true}}
        },
        take: 6
    })

    return {
        ordersCount,
        productsCount,
        usersCount,
        totalSales,
        latestSales,
        salesData
    }
}

// GET ALL ORDERS // ADMIN
export async function getAllOrders({
    limit = PAGE_SIZE,
    page,
    query
}: {
    limit?: number;
    page: number;
    query: string
}) {
    await requireAdmin();

    const queryFilter: Prisma.OrderWhereInput = query && query !== 'all' ? {
        user: {
            name: {
                contains: query,
                mode: 'insensitive'
            } as Prisma.StringFilter
        }
    }: {}

    const data = await prisma.order.findMany({
        where: {
            ...queryFilter
        },
        orderBy:{
            'createdAt': 'desc'
        },
        take: limit,
        skip: (page - 1) * limit,
        include: { user: { select: { name: true } } }
    });

    const dataCount = await prisma.order.count();

    return {
        data,
        totalPages: Math.ceil(dataCount / limit)
    };
}

// DELETE a Order
export async function deleteOrder(id: string) {
    try {
        await requireAdmin();

        await prisma.order.delete({
            where: {id}
        })

        revalidatePath('/admin/orders');

        return{
            success: true,
            message: 'Order Deleted Successfully'
        }
        
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
            }
        
    }
}

// Update the Order TO PAID COD
export async function updateOrderToPaidCOD(orderId: string) {
    try {
        await requireAdmin();

        await markOrderPaid({orderId});

        revalidatePath(`/order/${orderId}`);

        return{
            success: true,
            message: ('Order Marked As Paid')
        }
        
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}

// Update COD Order to Delivered
export async function deliverOrder(orderId: string) {
    try {
        await requireAdmin();

        const order = await prisma.order.findFirst({
            where: {id: orderId}
        })
        if(!order) throw new Error('Order not Found');

        if(!order.isPaid) throw new Error('Order is not Paid');

        await prisma.order.update({
            where: {id: orderId},
            data:{
                isDelivered: true,
                deliveredAt: new Date()
            }
        })

        revalidatePath(`/order/${orderId}`);

        return{
            success: true,
            message: 'Order has been Delivered'
        }
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}
