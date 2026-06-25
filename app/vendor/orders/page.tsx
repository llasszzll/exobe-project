"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";

const initialOrders = [
  { id: "1", orderRef: "#EXO-1001", customer: "John D.", items: 3, total: 459.99, status: "pending", date: new Date() },
  { id: "2", orderRef: "#EXO-1002", customer: "Sarah M.", items: 1, total: 89.99, status: "confirmed", date: new Date() },
  { id: "3", orderRef: "#EXO-1003", customer: "Mike R.", items: 2, total: 279.98, status: "shipped", date: new Date() },
  { id: "4", orderRef: "#EXO-1004", customer: "Lisa K.", items: 5, total: 689.95, status: "delivered", date: new Date() },
];

const statusColors: Record<string, "warning" | "success" | "default" | "secondary"> = {
  pending: "warning",
  confirmed: "default",
  shipped: "secondary",
  delivered: "success",
  cancelled: "warning",
};

const VendorOrdersPage = () => {
  const [orders, setOrders] = useState(initialOrders);

  const handleConfirm = (id: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: "confirmed" } : o));
    toast.success("Order confirmed");
  };

  const handleShip = (id: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: "shipped" } : o));
    toast.success("Order marked as shipped");
  };

  const handleDeliver = (id: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: "delivered" } : o));
    toast.success("Order delivered");
  };

  const handleSendEmail = (id: string) => {
    toast.success("Update email sent to customer");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground">Manage incoming orders and fulfillment</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{order.orderRef}</span>
                    <Badge variant={statusColors[order.status] as any} className="capitalize">
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.customer} &middot; {order.items} item(s) &middot; {formatDateTime(order.date).dateTime}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
                  <div className="flex gap-2">
                    {order.status === "pending" && (
                      <Button size="sm" className="bg-exobe-red hover:bg-exobe-red/90" onClick={() => handleConfirm(order.id)}>
                        Confirm Order
                      </Button>
                    )}
                    {order.status === "confirmed" && (
                      <Button size="sm" variant="secondary" onClick={() => handleShip(order.id)}>
                        Mark Shipped
                      </Button>
                    )}
                    {order.status === "shipped" && (
                      <Button size="sm" variant="secondary" onClick={() => handleDeliver(order.id)}>
                        Mark Delivered
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => handleSendEmail(order.id)}>
                      Email Customer
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default VendorOrdersPage;
