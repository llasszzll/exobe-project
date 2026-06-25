import { z } from 'zod';
import { formatNumberWithDecimal } from './utils';
import { PAYMENT_METHODS } from './constants';

const currency = z
  .string()
  .refine(
    (value) => /^\d+(\.\d{2})?$/.test(formatNumberWithDecimal(Number(value))),
    'Price must have 2 decimal places'
  );

export const insertProductSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  category: z.string().optional(),
  brand: z.string().optional(),
  description: z.string().min(3, 'Description must be at least 3 characters'),
  images: z.array(z.string()).min(1, 'At least one image is required'),
  price: z.coerce.number().optional(),
  isFeatured: z.boolean().default(false),
  banner: z.string().nullable().optional(),
});

export const updateProductSchema = insertProductSchema.extend({
  id: z.string().min(1, 'ID is Required'),
});

export const insertVendorProductSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  price: currency,
  discountPrice: currency.optional().nullable(),
  stock: z.coerce.number().int().nonnegative(),
});

export const updateVendorProductSchema = insertVendorProductSchema.extend({
  id: z.string().min(1, 'ID is Required'),
});

export const signInFormSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signUpFormSchema = z
  .object({
    name: z.string().min(3, 'Name must be at least 3 letters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm Password must be 6 or more characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const cartItemSchema = z.object({
  productId: z.string().min(1, 'Product is Required'),
  listingId: z.string().optional().nullable(),
  name: z.string().min(1, 'Name is Required'),
  slug: z.string().min(1, 'Slug is Required'),
  qty: z.number().int().nonnegative('Quantity must be 1 or more'),
  image: z.string().min(1, 'Image is Required'),
  price: currency,
});

export const insertCartSchema = z.object({
  items: z.array(cartItemSchema),
  itemsPrice: currency,
  totalPrice: currency,
  shippingPrice: currency,
  taxPrice: currency,
  sessionCartId: z.string().min(1, 'Session Cart Id Required'),
  userId: z.string().optional().nullable(),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters'),
  streetAddress: z.string().min(3, 'Street Address must be at least 3 characters'),
  city: z.string().min(3, 'City must be at least 3 characters'),
  province: z.string().min(2, 'Province must be at least 2 characters'),
  postalCode: z.string().min(3, 'Postal Code must be at least 3 characters'),
  country: z.string().min(3, 'Country must be at least 3 characters'),
});

export const paymentMethodSchema = z
  .object({
    type: z.string().min(1, 'Payment Method is Required'),
  })
  .refine((data) => PAYMENT_METHODS.includes(data.type), {
    path: ['type'],
    message: 'Invalid Payment Method',
  });

export const insertOrderSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  itemsPrice: currency,
  shippingPrice: currency,
  taxPrice: currency,
  totalPrice: currency,
  paymentMethod: z.string().refine((data) => PAYMENT_METHODS.includes(data), {
    message: 'Invalid Payment Method',
  }),
  shippingAddress: shippingAddressSchema,
});

export const insertOrderItemSchema = z.object({
  productId: z.string(),
  listingId: z.string().optional().nullable(),
  slug: z.string(),
  image: z.string(),
  name: z.string(),
  price: currency,
  qty: z.number(),
});

export const paymentResultSchema = z.object({
  id: z.string(),
  status: z.string(),
  email_address: z.string(),
  pricePaid: z.string(),
});

export const profileUpdateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().min(3, 'Email must be at least 3 characters'),
  phone: z.string().optional(),
});

export const updateUserSchema = profileUpdateSchema.extend({
  id: z.string().min(1, 'ID is required'),
  role: z.string().min(1, 'Role is required'),
});

export const insertReviewSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(3, 'Description must be at least 3 characters'),
  productId: z.string().min(1, 'Product is Required'),
  userId: z.string().min(1, 'User is Required'),
  rating: z.coerce.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
});

export const shopSchema = z.object({
  name: z.string().min(3, 'Shop name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters').optional().or(z.literal('')),
  contactEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  contactPhone: z.string().min(10, 'Phone must be at least 10 digits').optional().or(z.literal('')),
  address: z.string().min(5, 'Address must be at least 5 characters').optional().or(z.literal('')),
});

export const vendorProfileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  phone: z.string().optional(),
  shopName: z.string().min(3, 'Shop name must be at least 3 characters'),
  shopDescription: z.string().optional(),
  shopContactEmail: z.string().email().optional().or(z.literal('')),
  shopContactPhone: z.string().optional(),
  shopAddress: z.string().optional(),
});
