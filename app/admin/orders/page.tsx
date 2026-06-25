import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const AdminOrdersPage = () => {
  const orders = [
    { id: "1", ref: "#EXO-2001", customer: "John D.", vendor: "TechWorld SA", total: 459.99, status: "pending", date: new Date() },
    { id: "2", ref: "#EXO-2002", customer: "Sarah M.", vendor: "AfroChic Fashion", total: 89.99, status: "processing", date: new Date() },
    { id: "3", ref: "#EXO-2003", customer: "Mike R.", vendor: "TechWorld SA", total: 279.98, status: "shipped", date: new Date() },
    { id: "4", ref: "#EXO-2004", customer: "Lisa K.", vendor: "GreenThumb Garden", total: 689.95, status: "delivered", date: new Date() },
    { id: "5", ref: "#EXO-2005", customer: "Tom B.", vendor: "AfroChic Fashion", total: 145.00, status: "cancelled", date: new Date() },
  ];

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
                <TableHead>Vendor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.ref}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{order.vendor}</TableCell>
                  <TableCell>{formatDateTime(order.date).dateOnly}</TableCell>
                  <TableCell>{formatCurrency(order.total)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.status === "delivered" ? "success" :
                        order.status === "cancelled" ? "destructive" :
                        order.status === "shipped" ? "secondary" :
                        order.status === "processing" ? "default" : "warning"
                      }
                      className="capitalize"
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrdersPage;
