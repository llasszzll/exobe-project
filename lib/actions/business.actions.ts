"use server";

import { prisma } from "@/db/prisma";
import { auth } from "@/auth";
import { signIn } from "@/auth";
import { hash } from "@/lib/encrypt";
import { formatError } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { sendVendorApplication } from "@/email";
import slugify from "slugify";

export interface BusinessApplicationInput {
  // Personal
  name?: string;
  email?: string;
  password?: string;

  // Business
  businessName: string;
  businessRegistration?: string;
  taxId?: string;
  vatNumber?: string;
  businessType: string;
  country: string;
  city: string;
  province: string;
  postalCode?: string;
  physicalAddress: string;
  contactPhone: string;
  contactEmail: string;
  website?: string;
  description?: string;
  termsAccepted: boolean;
}

export async function submitBusinessApplication(data: BusinessApplicationInput) {
  try {
    if (!data.termsAccepted) {
      return { success: false, message: "You must accept the terms and conditions" };
    }

    let session = await auth();
    let userId = session?.user?.id;

    // If not logged in, create account first
    if (!userId) {
      if (!data.name || !data.email || !data.password) {
        return { success: false, message: "Name, email and password are required to create an account" };
      }

      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        return { success: false, message: "An account with this email already exists. Please sign in first." };
      }

      const hashedPassword = await hash(data.password);
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role: "customer",
          phone: data.contactPhone,
        },
      });
      userId = user.id;

      await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });
    } else {
      // Update user contact info if provided
      if (data.contactPhone) {
        await prisma.user.update({
          where: { id: userId },
          data: { phone: data.contactPhone },
        });
      }
    }

    // Check for existing pending application
    const existingApp = await prisma.businessApplication.findFirst({
      where: { userId, status: "pending" },
    });
    if (existingApp) {
      return { success: false, message: "You already have a pending application. Please wait for admin review." };
    }

    // Check for existing shop
    const existingShop = await prisma.shop.findFirst({
      where: { ownerId: userId },
    });
    if (existingShop) {
      return { success: false, message: "You already have a vendor shop on the platform." };
    }

    // Create the business application
    const application = await prisma.businessApplication.create({
      data: {
        userId,
        businessName: data.businessName,
        businessRegistration: data.businessRegistration || null,
        taxId: data.taxId || null,
        vatNumber: data.vatNumber || null,
        businessType: data.businessType,
        country: data.country,
        city: data.city,
        province: data.province,
        postalCode: data.postalCode || null,
        physicalAddress: data.physicalAddress,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        website: data.website || null,
        description: data.description || null,
        termsAccepted: data.termsAccepted,
      },
    });

    // Send notification to admin
    await sendVendorApplication({
      shopName: data.businessName,
      ownerName: session?.user?.name || data.name || "Unknown",
      ownerEmail: session?.user?.email || data.email || "",
      contactPhone: data.contactPhone,
      description: data.description || "",
    });

    revalidatePath("/admin/vendors");

    return {
      success: true,
      message: "Your business application has been submitted! Our team will review it within 24-48 hours.",
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
