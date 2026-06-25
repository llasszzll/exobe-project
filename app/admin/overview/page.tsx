"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { DollarSign, ShoppingBag, Users, Store, Package, TrendingUp } from "lucide-react";
import dynamic from "next/dynamic";

const AdminChart = dynamic(() => import("./chart"), { ssr: false });

const statsCards = [
  { title: "Total Revenue", value: formatCurrency(125000), icon: DollarSign, change: "+15.3%" },
  { title: "Total Orders", value: "342", icon: ShoppingBag, change: "+12.1%" },
  { title: "Total Users", value: "1,847", icon: Users, change: "+8.4%" },
  { title: "Total Vendors", value: "48", icon: Store, change: "+5" },
  { title: "Total Products", value: "156", icon: Package, change: "+18" },
];

const AdminOverviewPage = () => {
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
                <p className="text-xs text-green-500">{stat.change} from last month</p>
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
            <AdminChart />
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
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
                {[1, 2, 3, 4, 5].map((i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">#EXO-{2000 + i}</TableCell>
                    <TableCell>Customer {i}</TableCell>
                    <TableCell>{formatDateTime(new Date()).dateOnly}</TableCell>
                    <TableCell>{formatCurrency(Math.random() * 1000 + 100)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
