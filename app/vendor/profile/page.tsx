"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getVendorShop, updateVendorProfile } from "@/lib/actions/vendor.actions";

interface VendorShop {
  id: string;
  name: string;
  description: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  owner?: { name: string; email: string };
  createdAt?: Date;
}

const VendorProfilePage = () => {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [shop, setShop] = useState<VendorShop | null>(null);

  useEffect(() => {
    const load = async () => {
      const data = await getVendorShop();
      setShop(data);
      setInitialLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);

    const res = await updateVendorProfile({
      name: (formData.get("name") as string) || "",
      phone: (formData.get("phone") as string) || "",
      shopName: (formData.get("shopName") as string) || "",
      shopDescription: (formData.get("description") as string) || "",
      shopContactEmail: (formData.get("contactEmail") as string) || "",
      shopContactPhone: (formData.get("contactPhone") as string) || "",
      shopAddress: (formData.get("address") as string) || "",
    });

    if (res.success) {
      toast.success(res.message);
      const updated = await getVendorShop();
      setShop(updated);
    } else {
      toast.error(res.message);
    }
    setLoading(false);
  };

  if (initialLoading) {
    return (
      <div className="flex-center min-h-[60vh]">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Vendor Profile</h1>
        <p className="text-muted-foreground">Manage your shop and account information</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Store Profile</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-exobe-red text-white text-2xl">
                {shop?.name?.charAt(0) || "S"}
              </AvatarFallback>
            </Avatar>
          </div>
          <Separator />
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shopName">Shop Name</Label>
                <Input id="shopName" name="shopName" defaultValue={shop?.name || ""} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input id="contactEmail" name="contactEmail" type="email" defaultValue={shop?.contactEmail || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Phone Number</Label>
                <Input id="contactPhone" name="contactPhone" defaultValue={shop?.contactPhone || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Owner/Account Holder Name</Label>
                <Input id="name" name="name" defaultValue={shop?.owner?.name || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Shop Description</Label>
              <Textarea id="description" name="description" rows={4} defaultValue={shop?.description || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Business Address</Label>
              <Input id="address" name="address" defaultValue={shop?.address || ""} />
            </div>
            <Button type="submit" className="bg-exobe-red hover:bg-exobe-red/90" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Account Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input defaultValue={shop?.owner?.email || ""} disabled />
            </div>
            <div className="space-y-2">
              <Label>Member Since</Label>
              <Input defaultValue={shop?.createdAt ? new Date(shop.createdAt).toLocaleDateString() : ""} disabled />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorProfilePage;
