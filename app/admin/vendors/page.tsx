import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Store } from "lucide-react";

const AdminVendorsPage = () => {
  const vendors = [
    { id: "1", shop: "TechWorld SA", owner: "Vendor One", email: "vendor@exobe.africa", products: 24, sales: 156, revenue: "R45,000", status: "verified" },
    { id: "2", shop: "AfroChic Fashion", owner: "Sarah Seller", email: "sarah@example.com", products: 18, sales: 89, revenue: "R28,500", status: "verified" },
    { id: "3", shop: "GreenThumb Garden", owner: "Peter Green", email: "peter@example.com", products: 12, sales: 45, revenue: "R12,300", status: "pending" },
    { id: "4", shop: "FitFlex Sports", owner: "Mike Fitness", email: "mike@example.com", products: 8, sales: 23, revenue: "R8,900", status: "pending" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vendors</h1>
          <p className="text-muted-foreground">Manage vendor accounts and shops</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search vendors..." className="pl-10 w-64" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {vendors.map((vendor) => (
          <Card key={vendor.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-exobe-red/10 flex items-center justify-center">
                    <Store className="h-7 w-7 text-exobe-red" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{vendor.shop}</h3>
                    <p className="text-sm text-muted-foreground">{vendor.owner}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={vendor.status === "verified" ? "success" : "warning"} className="capitalize">
                        {vendor.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                <div>
                  <div className="text-lg font-bold">{vendor.products}</div>
                  <div className="text-xs text-muted-foreground">Products</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{vendor.sales}</div>
                  <div className="text-xs text-muted-foreground">Sales</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{vendor.revenue}</div>
                  <div className="text-xs text-muted-foreground">Revenue</div>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1">View Shop</Button>
                {vendor.status === "pending" && (
                  <Button size="sm" className="bg-exobe-red hover:bg-exobe-red/90 flex-1">Approve</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminVendorsPage;
