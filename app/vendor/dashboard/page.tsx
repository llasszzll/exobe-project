"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { DollarSign, Package, ShoppingBag, Eye, TrendingUp, Store, AlertCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getVendorDashboardStats, getVendorShop } from "@/lib/actions/vendor.actions";
import { VendorDashboardStats } from "@/types";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const SalesChart = dynamic(() => import("./sales-chart"), { ssr: false });

const VendorDashboardPage = () => {
  const [stats, setStats] = useState<VendorDashboardStats | null>(null);
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [shopData, statsData] = await Promise.all([
          getVendorShop(),
          getVendorDashboardStats(),
        ]);
        setShop(shopData);
        setStats(statsData);
        if (!shopData) setError("No shop found. Contact admin to get set up.");
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-center min-h-[60vh] flex-col gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
        <h2 className="text-xl font-semibold">{error}</h2>
        <p className="text-muted-foreground text-sm">Set up your shop to start selling on eXobe.</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex-center min-h-[60vh] flex-col gap-4">
        <Store className="h-12 w-12 text-muted-foreground/50" />
        <h2 className="text-xl font-semibold">No data yet</h2>
        <p className="text-muted-foreground text-sm">Start listing products to see your dashboard.</p>
        <Button asChild>
          <Link href="/vendor/products/create">Add Your First Product</Link>
        </Button>
      </div>
    );
  }

  const statsCards = [
    { title: "Total Revenue", value: formatCurrency(stats.totalRevenue), icon: DollarSign, change: "", sub: "Lifetime revenue" },
    { title: "Total Orders", value: String(stats.totalOrders), icon: ShoppingBag, change: "", sub: "All time" },
    { title: "Products Listed", value: String(stats.totalProducts), icon: Package, change: "", sub: "Active listings" },
    { title: "Product Views", value: stats.totalViews.toLocaleString(), icon: Eye, change: "", sub: "Total views" },
    { title: "Total Sales", value: String(stats.totalSales), icon: TrendingUp, change: "", sub: "Units sold" },
  ];

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500/10 text-yellow-600",
      confirmed: "bg-blue-500/10 text-blue-600",
      processing: "bg-purple-500/10 text-purple-600",
      shipped: "bg-indigo-500/10 text-indigo-600",
      delivered: "bg-green-500/10 text-green-600",
      cancelled: "bg-red-500/10 text-red-600",
    };
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-gray-500/10 text-gray-600"}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vendor Dashboard</h1>
          <p className="text-muted-foreground">
            {shop?.name ? `${shop.name} — ` : ""}Track your store performance
          </p>
        </div>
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
                <p className="text-xs text-muted-foreground">{stat.sub}</p>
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
              Sales Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SalesChart data={stats.salesData} />
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No orders yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">#EXO-{o.orderId.substring(0, 6).toUpperCase()}</TableCell>
                      <TableCell>{formatCurrency(Number(o.total))}</TableCell>
                      <TableCell>{statusBadge(o.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Product Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.productPerformance.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">List products to see performance</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Sales</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.productPerformance.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.views}</TableCell>
                      <TableCell>{p.sales}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.categoryBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">No products categorized yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Sales</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.categoryBreakdown.map((c) => (
                    <TableRow key={c.category}>
                      <TableCell className="font-medium">{c.category}</TableCell>
                      <TableCell>{c.products}</TableCell>
                      <TableCell>{c.sales}</TableCell>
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

export default VendorDashboardPage;
