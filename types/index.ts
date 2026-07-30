import { z } from 'zod';
import {
  insertProductSchema,
  insertCartSchema,
  cartItemSchema,
  shippingAddressSchema,
  insertOrderItemSchema,
  insertOrderSchema,
  paymentResultSchema,
  insertReviewSchema,
  insertVendorProductSchema,
  shopSchema,
} from '@/lib/validators';

export type Product = z.infer<typeof insertProductSchema> & {
  id: string;
  createdAt: Date;
  price?: number;
  category?: any;
};

export type VendorProduct = z.infer<typeof insertVendorProductSchema> & {
  id: string;
  shopId: string;
  userId: string;
  isActive: boolean;
  views: number;
  sales: number;
  createdAt: Date;
  product?: Product;
  shop?: Shop;
  vendor?: { id: string; name: string };
};

export type Shop = z.infer<typeof shopSchema> & {
  id: string;
  ownerId: string;
  slug: string;
  profileImage?: string | null;
  bannerImage?: string | null;
  isVerified: boolean;
  isActive: boolean;
  totalSales: number;
  totalRevenue: string;
  createdAt: Date;
  owner?: { id: string; name: string; email: string };
};

export type Cart = z.infer<typeof insertCartSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;
export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type OrderItem = z.infer<typeof insertOrderItemSchema>;
export type Order = z.infer<typeof insertOrderSchema> & {
  id: string;
  createdAt: Date;
  isPaid: boolean;
  paidAt: Date | null;
  isDelivered: boolean;
  deliveredAt: Date | null;
  status: string;
  orderitems: OrderItem[];
  user: { name: string; email: string };
  paymentResult: PaymentResult;
  vendorOrders?: VendorOrder[];
};

export type VendorOrder = {
  id: string;
  orderId: string;
  shopId: string;
  status: string;
  subTotal: string;
  commission: string;
  total: string;
  notes?: string | null;
  emailSent: boolean;
  createdAt: Date;
  shop?: Shop;
  items?: VendorOrderItem[];
};

export type VendorOrderItem = {
  id: string;
  vendorOrderId: string;
  vendorProductId: string;
  qty: number;
  price: string;
  vendorProduct?: VendorProduct;
};

export type PaymentResult = z.infer<typeof paymentResultSchema>;

export type Review = z.infer<typeof insertReviewSchema> & {
  id: string;
  createdAt: Date;
  user?: { name: string; image?: string | null };
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  isActive: boolean;
};

export type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalVendors: number;
  totalProducts: number;
  totalListings: number;
  recentOrders: Order[];
  salesData: { date: string; totalSales: number }[];
};

export type VendorDashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalViews: number;
  totalSales: number;
  recentOrders: VendorOrder[];
  salesData: { date: string; totalSales: number }[];
  productPerformance: { name: string; sales: number; views: number }[];
  categoryBreakdown: { category: string; products: number; sales: number; revenue: number }[];
};
