import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { DollarSign, ShoppingBag, Users, Store, Package, TrendingUp } from "lucide-react";
import { requireAdmin } from "@/lib/auth-gaurd";
import { getOrderSummary } from "@/lib/actions/order.actions";
import { getVendors } from "@/lib/actions/admin.actions";
import AdminChart from "./chart";

const AdminOverviewPage = async () => {
  await requireAdmin();

  const [summary, vendors] = await Promise.all([getOrderSummary(), getVendors()]);

  const totalRevenue = Number(summary.totalSales._sum.totalPrice ?? 0);

  const statsCards = [
    { title: "Total Revenue", value: formatCurrency(totalRevenue), icon: DollarSign },
    { title: "Total Orders", value: String(summary.ordersCount), icon: ShoppingBag },
    { title: "Total Users", value: String(summary.usersCount), icon: Users },
    { title: "Total Vendors", value: String(vendors.length), icon: Store },
    { title: "Total Products", value: String(summary.productsCount), icon: Package },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and analytics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-exobe-red" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-exobe-red" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.salesData.length === 0 ? (
              <p className="text-sm text-muted-foreground py-12 text-center">No sales data yet</p>
            ) : (
              <AdminChart data={summary.salesData} />
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.latestSales.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No orders yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.latestSales.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">
                        #EXO-{order.id.substring(0, 6).toUpperCase()}
                      </TableCell>
                      <TableCell>{order.user?.name ?? "—"}</TableCell>
                      <TableCell>{formatDateTime(order.createdAt).dateOnly}</TableCell>
                      <TableCell>{formatCurrency(Number(order.totalPrice))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
