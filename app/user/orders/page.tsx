import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { requireAuth } from "@/lib/auth-gaurd";
import { getMyOrders } from "@/lib/actions/order.actions";

const UserOrdersPage = async (props: { searchParams: Promise<{ page?: string }> }) => {
  await requireAuth();

  const { page } = await props.searchParams;
  const { data: orders } = await getMyOrders({ page: Number(page) || 1 });

  const displayStatus = (o: (typeof orders)[number]) =>
    o.isDelivered ? "delivered" : o.isPaid ? "paid" : o.status;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Orders</h1>
        <p className="text-muted-foreground">View and track all your purchases</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = displayStatus(order);
            return (
              <Link key={order.id} href={`/order/${order.id}`}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            #EXO-{order.id.substring(0, 6).toUpperCase()}
                          </span>
                          <Badge
                            variant={
                              status === "delivered"
                                ? "success"
                                : status === "paid"
                                ? "secondary"
                                : "warning"
                            }
                            className="capitalize"
                          >
                            {status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDateTime(order.createdAt).dateTime}
                        </p>
                      </div>
                      <span className="font-bold text-lg">
                        {formatCurrency(Number(order.totalPrice))}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserOrdersPage;
