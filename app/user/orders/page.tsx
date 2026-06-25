import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import Link from "next/link";

const UserOrdersPage = () => {
  const orders = [
    { id: "1", ref: "#EXO-1001", date: new Date(), total: 459.99, status: "delivered", items: 3 },
    { id: "2", ref: "#EXO-1002", date: new Date(), total: 89.99, status: "shipped", items: 1 },
    { id: "3", ref: "#EXO-1003", date: new Date(), total: 279.98, status: "processing", items: 2 },
  ];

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
          {orders.map((order) => (
            <Link key={order.id} href={`/order/${order.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{order.ref}</span>
                        <Badge variant={order.status === "delivered" ? "success" : order.status === "shipped" ? "secondary" : "warning"} className="capitalize">
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {order.items} item(s) &middot; {formatDateTime(order.date).dateTime}
                      </p>
                    </div>
                    <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserOrdersPage;
