'use server';

import { shippingAddressSchema, signInFormSchema, signUpFormSchema, paymentMethodSchema, updateUserSchema } from "../validators";
import {auth, signIn, signOut} from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { hash } from "../encrypt";
import {prisma} from '@/db/prisma';
import { formatError } from "../utils";
import { ShippingAddress } from "@/types";
import { getMyCart } from "./cart.actions";
import {z} from 'zod';
import { PAGE_SIZE } from "../constants";
import { revalidatePath } from "next/cache";
import { Prisma } from '@/db/generated/client';
import { requireAdmin } from "../auth-gaurd";

// Sign In the User with Credentials
export async function signInWithCredentials(
    prevState: unknown, 
    formData: FormData
) {
    try {
        const user = signInFormSchema.parse({
            email: formData.get('email'),
            password: formData.get('password')
        })
        await signIn('credentials', user);

        return{success: true, message: 'Sign In Successful'};
    } catch (error) {
        if (isRedirectError(error)) {
            throw error;
        }
        return {success: false, message: 'Invalid Email or Password'}
    }
}


// SIGN USER OUT
export async function signOutUser() {

    // Get current users cart and delete it so it does not go to next user
    const currentCart = await getMyCart();

    if (currentCart?.id) {
        await prisma.cart.delete({
            where: {id: currentCart.id}
        }) 
    } else {
        console.warn('No Cart Found for Deletion')
    }
    await signOut();

}

// CREATING ACTION
// SIGN UP USER
export async function signUpUserForm(
    prevState: unknown, 
    formData: FormData
) {
    try {
        const user = signUpFormSchema.parse({
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
        });

        const plainPassword = user.password;

        // HASH USER password
        user.password = await hash(user.password);

        // ADD USER to DATABASE
        await prisma.user.create({
            data: {
                name: user.name,
                email: user.email,
                password: user.password,
            }
        });

        // USER SIGN IN with credentials and data that is USED to SIGN IN WITH
        await signIn('credentials', {
            email: user.email,
            password: plainPassword,
        })

        // WHAT TO RETURN
        return {success: true, message: 'User Registered Successfully'}
    } catch (error) {

        if (isRedirectError(error)) {
            throw error;
        }
        return {success: false, message: formatError(error)}
    }
}

// Get the by ID (only the user themselves or an admin)
export async function getUserById(userId:string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Not authenticated');
    if (session.user.id !== userId && session.user.role !== 'admin') {
        throw new Error('Not authorized');
    }

    const user = await prisma.user.findFirst({
        where: {id: userId}
    });
    if(!user) throw new Error('User Not Found')
        return user;

}

// Update the user address 
export async function updateUserAddress(data: ShippingAddress) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('Not authenticated');

        const currentUser = await prisma.user.findFirst({
            where: {id: session.user.id}
        })
        if (!currentUser) throw new Error('User Not Found');

        const address = shippingAddressSchema.parse(data);

        // Update the database with new Address
        await prisma.user.update({
            where: {id: currentUser.id},
            data: {address}
        })

        return{
            success: true,
            message: 'User Updated Successfully'
        }
    } catch (error) {
        return {
            success: false, 
            message: formatError(error)
        }
    }
}


// Update Users Payment Method
export async function updateUserPaymentMethod (data: z.infer<typeof paymentMethodSchema> ) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('Not authenticated');

        const currentUser = await prisma.user.findFirst({
            where: {id: session.user.id}
        })
        if(!currentUser) throw new Error('User Not Found');

        const paymentMethod = paymentMethodSchema.parse(data);

        await prisma.user.update({
            where: {id: currentUser.id},
            data: {paymentMethod: paymentMethod.type} as any
        })

        return {
            success: true,
            message: 'User Updated Successfully'
        }
        
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// Update the User Profile
export async function updateProfile(user: {name: string, email: string}) {
    try {
        const session = await auth();
        if (!session?.user?.id) throw new Error('Not authenticated');

        const currentUser = await prisma.user.findFirst({
            where: {
                id: session.user.id
            }
        })

        if(!currentUser) throw new Error('User not found');

        // Update
        await prisma.user.update({
            where: {
                id: currentUser.id,
            },
            data: {
                name: user.name
            }
        })

        return {
            success: true,
            message: 'User Updated Successfully'
        }
        
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}

// Get ALL Users
export async function getAllUsers({
    limit = PAGE_SIZE,
    page,
    query
}: {
    limit?: number;
    page: number;
    query: string
}) {
    await requireAdmin();

    const queryFilter: Prisma.UserWhereInput =
    query && query !== 'all'
      ? {
          name: {
            contains: query,
            mode: 'insensitive',
          } as Prisma.StringFilter,
        }
      : {};

    const data = await prisma.user.findMany({
        where: {...queryFilter,},
        orderBy: {createdAt: 'desc'},
        take: limit,
        skip: (page -1) * limit
    });

    const dataCount = await prisma.user.count();

    return {
        data,
        totalPages: Math.ceil(dataCount / limit)
    }
}

// DELETE a User
export async function deleteUser(id: string) {
    try {
        await requireAdmin();

        await prisma.user.delete({
            where: {id}
        });
        // Where to go to next
        revalidatePath('/admin/users');

        return{
            success: true,
            message: 'User Deleted Successfully'
        }      
    } catch (error) {
        return{
            success: false,
            message: formatError(error)
        }
    }
}

// UPDATE a User
export async function updateUser(user: z.infer<typeof updateUserSchema>) {
    try {
        await requireAdmin();

        await prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                name: user.name,
                role: user.role
            }
        })

        revalidatePath('/admin/users');

        return {
            success: true,
            message: 'User Updated Successfully'
        }
        
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        }
    }
}
