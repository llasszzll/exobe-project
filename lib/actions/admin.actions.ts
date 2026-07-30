"use server";

import { prisma } from "@/db/prisma";
import { requireAdmin } from "@/lib/auth-gaurd";
import { formatError } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { sendVendorApproved } from "@/email";
import slugify from "slugify";

export type PendingVendorItem = {
  id: string;
  shopName: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  contactEmail: string | null;
  contactPhone: string | null;
  description: string | null;
  address: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  productCount: number;
};

export async function getVendors(): Promise<PendingVendorItem[]> {
  await requireAdmin();

  const shops = await prisma.shop.findMany({
    include: {
      owner: { select: { name: true, email: true } },
      products: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return shops.map((s) => ({
    id: s.id,
    shopName: s.name,
    slug: s.slug,
    ownerName: s.owner.name,
    ownerEmail: s.owner.email,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    description: s.description,
    address: s.address,
    isVerified: s.isVerified,
    isActive: s.isActive,
    createdAt: s.createdAt,
    productCount: s.products.length,
  }));
}

export async function approveVendor(shopId: string) {
  try {
    await requireAdmin();

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      include: { owner: { select: { name: true, email: true } } },
    });

    if (!shop) throw new Error("Shop not found");

    await prisma.shop.update({
      where: { id: shopId },
      data: { isVerified: true },
    });

    await sendVendorApproved({
      email: shop.owner.email,
      shopName: shop.name,
      ownerName: shop.owner.name,
    });

    revalidatePath("/admin/vendors");

    return { success: true, message: "Vendor approved successfully" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function rejectVendor(shopId: string) {
  try {
    await requireAdmin();

    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) throw new Error("Shop not found");

    await prisma.shop.update({
      where: { id: shopId },
      data: { isActive: false },
    });

    revalidatePath("/admin/vendors");

    return { success: true, message: "Vendor application rejected" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export type BusinessApplicationItem = {
  id: string;
  businessName: string;
  businessRegistration: string | null;
  taxId: string | null;
  vatNumber: string | null;
  businessType: string;
  country: string;
  city: string;
  province: string;
  postalCode: string | null;
  physicalAddress: string;
  contactPhone: string;
  contactEmail: string;
  website: string | null;
  description: string | null;
  termsAccepted: boolean;
  status: string;
  adminNotes: string | null;
  createdAt: Date;
  ownerName: string;
  ownerEmail: string;
};

export async function getBusinessApplications(): Promise<BusinessApplicationItem[]> {
  await requireAdmin();

  const apps = await prisma.businessApplication.findMany({
    include: {
      owner: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return apps.map((a) => ({
    id: a.id,
    businessName: a.businessName,
    businessRegistration: a.businessRegistration,
    taxId: a.taxId,
    vatNumber: a.vatNumber,
    businessType: a.businessType,
    country: a.country,
    city: a.city,
    province: a.province,
    postalCode: a.postalCode,
    physicalAddress: a.physicalAddress,
    contactPhone: a.contactPhone,
    contactEmail: a.contactEmail,
    website: a.website,
    description: a.description,
    termsAccepted: a.termsAccepted,
    status: a.status,
    adminNotes: a.adminNotes,
    createdAt: a.createdAt,
    ownerName: a.owner.name,
    ownerEmail: a.owner.email,
  }));
}

export async function approveBusinessApplication(applicationId: string) {
  try {
    await requireAdmin();

    const app = await prisma.businessApplication.findUnique({
      where: { id: applicationId },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });

    if (!app) throw new Error("Application not found");
    if (app.status !== "pending") throw new Error("Application is not pending");

    const slug = slugify(app.businessName, { lower: true });

    await prisma.shop.create({
      data: {
        ownerId: app.userId,
        name: app.businessName,
        slug,
        description: app.description,
        contactEmail: app.contactEmail,
        contactPhone: app.contactPhone,
        address: app.physicalAddress,
        isVerified: true,
      },
    });

    await prisma.user.update({
      where: { id: app.userId },
      data: { role: "vendor" },
    });

    await prisma.businessApplication.update({
      where: { id: applicationId },
      data: {
        status: "approved",
        reviewedById: app.owner.id,
        reviewedAt: new Date(),
      },
    });

    await sendVendorApproved({
      email: app.owner.email,
      shopName: app.businessName,
      ownerName: app.owner.name,
    });

    revalidatePath("/admin/vendors");

    return { success: true, message: "Business application approved. Shop created." };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function rejectBusinessApplication(applicationId: string, notes?: string) {
  try {
    await requireAdmin();

    const app = await prisma.businessApplication.findUnique({
      where: { id: applicationId },
      include: { owner: { select: { id: true, name: true } } },
    });

    if (!app) throw new Error("Application not found");
    if (app.status !== "pending") throw new Error("Application is not pending");

    await prisma.businessApplication.update({
      where: { id: applicationId },
      data: {
        status: "rejected",
        adminNotes: notes || null,
        reviewedById: app.owner.id,
        reviewedAt: new Date(),
      },
    });

    revalidatePath("/admin/vendors");

    return { success: true, message: "Application rejected" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
