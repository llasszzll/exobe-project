import { PrismaClient } from './generated/client'

const prisma = new PrismaClient().$extends({
  result: {
    vendorProduct: {
      price: {
        compute(vp) {
          return vp.price.toString();
        },
      },
      discountPrice: {
        compute(vp) {
          return vp.discountPrice?.toString() ?? null;
        },
      },
    },
    cart: {
      itemsPrice: { needs: {itemsPrice: true}, compute(c) { return c.itemsPrice.toString() } },
      shippingPrice: { needs: {shippingPrice: true}, compute(c) { return c.shippingPrice.toString() } },
      taxPrice: { needs: {taxPrice: true}, compute(c) { return c.taxPrice.toString() } },
      totalPrice: { needs: {totalPrice: true}, compute(c) { return c.totalPrice.toString() } },
    },
    order: {
      itemsPrice: { needs: {itemsPrice: true}, compute(c) { return c.itemsPrice.toString() } },
      shippingPrice: { needs: {shippingPrice: true}, compute(c) { return c.shippingPrice.toString() } },
      taxPrice: { needs: {taxPrice: true}, compute(c) { return c.taxPrice.toString() } },
      totalPrice: { needs: {totalPrice: true}, compute(c) { return c.totalPrice.toString() } },
    },
    orderItem: {
      price: { compute(c) { return c.price.toString() } },
    },
    vendorOrder: {
      subTotal: { needs: {subTotal: true}, compute(c) { return c.subTotal.toString() } },
      commission: { needs: {commission: true}, compute(c) { return c.commission.toString() } },
      total: { needs: {total: true}, compute(c) { return c.total.toString() } },
    },
    vendorOrderItem: {
      price: { compute(c) { return c.price.toString() } },
    },
    shop: {
      totalRevenue: { needs: {totalRevenue: true}, compute(c) { return c.totalRevenue.toString() } },
    },
  },
});

export { prisma };
