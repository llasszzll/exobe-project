"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getVendorOrders, updateVendorOrderStatus } from "@/lib/actions/vendor.actions";

interface VendorOrderItem {
  id: string;
  orderRef: string;
  customer: string;
  items: number;
  total: number;
  status: string;
  date: Date;
}

const statusColors: Record<string, "warning" | "success" | "default" | "secondary" | "destructive"> = {
  pending: "warning",
  confirmed: "default",
  processing: "secondary",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
};

const VendorOrdersPage = () => {
  const [orders, setOrders] = useState<VendorOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await getVendorOrders();
      setOrders(data as VendorOrderItem[]);
      setLoading(false);
    };
    load();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await updateVendorOrderStatus(id, status);
    if (res.success) {
      toast.success(res.message);
      setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
    } else {
      toast.error(res.message);
    }
  };

  if (loading) {
    return (
      <div className="flex-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground">Manage incoming orders and fulfillment</p>
      </div>

      {orders.length === 0 ? (
        <div className="flex-center min-h-[40vh]">
          <p className="text-muted-foreground">No orders yet. Orders will appear here once customers start purchasing.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{order.orderRef}</span>
                      <Badge variant={statusColors[order.status] || "default"} className="capitalize">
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
                        <Button size="sm" className="bg-exobe-red hover:bg-exobe-red/90" onClick={() => handleUpdateStatus(order.id, "confirmed")}>
                          Confirm Order
                        </Button>
                      )}
                      {order.status === "confirmed" && (
                        <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(order.id, "shipped")}>
                          Mark Shipped
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(order.id, "delivered")}>
                          Mark Delivered
                        </Button>
                      )}
                      {order.status === "pending" && (
                        <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(order.id, "cancelled")}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default VendorOrdersPage;
