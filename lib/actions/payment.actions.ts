"use server"

import { auth } from "@/auth";
import { prisma } from "@/db/prisma";
import { stripe } from "@/lib/stripe";
import { revalidatePath } from "next/cache";
import { formatError } from "../utils";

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

// Create a Stripe SetupIntent so the client can save a new card
export async function createSetupIntent() {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        const user = await prisma.user.findFirst({ where: { id: session.user.id } });
        if (!user) throw new Error('User Not Found');

        const stripeCustomerId = await ensureStripeCustomer(user as any);

        const setupIntent = await stripe.setupIntents.create({
            customer: stripeCustomerId,
            payment_method_types: ['card'],
        });

        return {
            success: true,
            message: 'Setup Intent Created',
            data: setupIntent.client_secret,
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// List the current user's saved Stripe cards
export async function getSavedPaymentMethods() {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        const user = await prisma.user.findFirst({ where: { id: session.user.id } });
        if (!user) throw new Error('User Not Found');

        const stripeCustomerId = (user as any).stripeCustomerId as string | null;
        if (!stripeCustomerId) {
            return { success: true, message: '', data: [] };
        }

        const paymentMethods = await stripe.paymentMethods.list({
            customer: stripeCustomerId,
            type: 'card',
        });

        const data = paymentMethods.data.map((pm) => ({
            id: pm.id,
            brand: pm.card?.brand ?? '',
            last4: pm.card?.last4 ?? '',
            expMonth: pm.card?.exp_month ?? 0,
            expYear: pm.card?.exp_year ?? 0,
        }));

        return { success: true, message: '', data };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
            data: [],
        }
    }
}

// Remove a saved card from the current user's Stripe customer
export async function deleteSavedPaymentMethod(paymentMethodId: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('User is not Authenticated');

        const user = await prisma.user.findFirst({ where: { id: session.user.id } });
        if (!user) throw new Error('User Not Found');

        const stripeCustomerId = (user as any).stripeCustomerId as string | null;
        if (!stripeCustomerId) throw new Error('No saved payment methods');

        // IDOR check: confirm this payment method actually belongs to the requesting user
        const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
        const owningCustomerId = typeof paymentMethod.customer === 'string'
            ? paymentMethod.customer
            : paymentMethod.customer?.id;

        if (owningCustomerId !== stripeCustomerId) {
            throw new Error('Not authorized to remove this payment method');
        }

        await stripe.paymentMethods.detach(paymentMethodId);

        revalidatePath('/user/payment-methods');

        return {
            success: true,
            message: 'Payment method removed',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}
