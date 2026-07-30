import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import { getOrderById } from "@/lib/actions/order.actions";
import PayPalWrapper from "@/components/shared/order/paypal-button";
import StripeWrapper from "@/components/shared/order/stripe-payment-form";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-gaurd";

const OrderDetailPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAuth();
  const { id } = await props.params;
  const order = await getOrderById(id);
  if (!order) notFound();

  const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "";
  const isPayPal = order.paymentMethod === "PayPal";
  const isStripe = order.paymentMethod === "Stripe";
  const isPaid = order.isPaid;

  const statusVariant =
    order.status === "delivered"
      ? "success" as const
      : order.status === "shipped"
      ? "secondary" as const
      : order.isPaid
      ? "default" as const
      : "warning" as const;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="h2-bold">Order {formatId(order.id)}</h1>
          <p className="text-muted-foreground">
            Placed on {formatDateTime(order.createdAt).dateTime}
          </p>
        </div>
        <Badge variant={statusVariant} className="capitalize">
          {order.isPaid ? "Paid" : order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              {order.orderitems.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center">No items to display</p>
              ) : (
                <div className="space-y-4">
                  {order.orderitems.map((item) => (
                    <div key={item.slug} className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center text-muted-foreground/30 text-xl font-bold">
                        {item.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.qty} &times; {formatCurrency(Number(item.price))}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {formatCurrency(Number(item.price) * item.qty)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {isPayPal && !isPaid && (
            <Card>
              <CardHeader>
                <CardTitle>Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <PayPalWrapper orderId={order.id} clientId={paypalClientId} />
              </CardContent>
            </Card>
          )}

          {isStripe && !isPaid && (
            <Card>
              <CardHeader>
                <CardTitle>Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <StripeWrapper orderId={order.id} />
              </CardContent>
            </Card>
          )}

          {isPaid && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p>
                  <span className="text-muted-foreground">Method:</span>{" "}
                  {order.paymentMethod}
                </p>
                <p>
                  <span className="text-muted-foreground">Status:</span> Paid
                </p>
                <p>
                  <span className="text-muted-foreground">Paid at:</span>{" "}
                  {order.paidAt
                    ? formatDateTime(order.paidAt).dateTime
                    : "—"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(Number(order.itemsPrice))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatCurrency(Number(order.shippingPrice))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(Number(order.taxPrice))}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span>{formatCurrency(Number(order.totalPrice))}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              {order.shippingAddress ? (
                <>
                  <p>{(order.shippingAddress as any).fullName}</p>
                  <p>{(order.shippingAddress as any).streetAddress}</p>
                  <p>
                    {(order.shippingAddress as any).city},{" "}
                    {(order.shippingAddress as any).province}{" "}
                    {(order.shippingAddress as any).postalCode}
                  </p>
                  <p>{(order.shippingAddress as any).country}</p>
                </>
              ) : (
                <p className="text-muted-foreground">No address provided</p>
              )}
            </CardContent>
          </Card>

          {order.paymentMethod !== "PayPal" && order.paymentMethod !== "Stripe" && (
            <Card>
              <CardHeader>
                <CardTitle>Payment</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <p>
                  <span className="text-muted-foreground">Method:</span>{" "}
                  {order.paymentMethod}
                </p>
                <p>
                  <span className="text-muted-foreground">Status:</span>{" "}
                  {order.isPaid ? "Paid" : "Pending"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
