import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth-gaurd";
import { getAllOrders } from "@/lib/actions/order.actions";
import Link from "next/link";

const AdminOrdersPage = async (props: { searchParams: Promise<{ page?: string; query?: string }> }) => {
  await requireAdmin();

  const { page, query } = await props.searchParams;
  const { data: orders } = await getAllOrders({
    page: Number(page) || 1,
    query: query || "all",
  });

  const displayStatus = (o: (typeof orders)[number]) =>
    o.isDelivered ? "delivered" : o.isPaid ? "paid" : o.status;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground">Manage all marketplace orders</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                    No orders found
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const status = displayStatus(order);
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">
                        #EXO-{order.id.substring(0, 6).toUpperCase()}
                      </TableCell>
                      <TableCell>{order.user?.name ?? "—"}</TableCell>
                      <TableCell>{formatDateTime(order.createdAt).dateOnly}</TableCell>
                      <TableCell>{formatCurrency(Number(order.totalPrice))}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            status === "delivered" ? "success" :
                            status === "cancelled" ? "destructive" :
                            status === "paid" ? "secondary" : "warning"
                          }
                          className="capitalize"
                        >
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/order/${order.id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrdersPage;
