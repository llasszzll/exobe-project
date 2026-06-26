"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";
import { toast } from "sonner";
import { updateProfile, updateUserAddress } from "@/lib/actions/user.actions";

type ProfileUser = {
  name: string;
  email: string;
  phone: string | null;
  address: {
    fullName?: string;
    streetAddress?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    country?: string;
  } | null;
};

const ProfileForm = ({ user }: { user: ProfileUser }) => {
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [name, setName] = useState(user.name ?? "");

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateProfile({ name, email: user.email });
    setSavingProfile(false);
    res.success ? toast.success(res.message) : toast.error(res.message);
  };

  const handleAddressSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingAddress(true);
    const form = new FormData(e.currentTarget);
    const res = await updateUserAddress({
      fullName: name || (form.get("fullName") as string),
      streetAddress: form.get("streetAddress") as string,
      city: form.get("city") as string,
      province: form.get("province") as string,
      postalCode: form.get("postalCode") as string,
      country: form.get("country") as string,
    });
    setSavingAddress(false);
    res.success ? toast.success(res.message) : toast.error(res.message);
  };

  const initial = (user.name?.[0] ?? "U").toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your account information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 mb-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-exobe-red text-white text-xl">{initial}</AvatarFallback>
            </Avatar>
          </div>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={user.email} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" defaultValue={user.phone ?? ""} disabled />
              </div>
            </div>
            <Button type="submit" className="bg-exobe-red hover:bg-exobe-red/90" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Shipping Address</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleAddressSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="streetAddress">Street Address</Label>
                <Input id="streetAddress" name="streetAddress" defaultValue={user.address?.streetAddress ?? ""} placeholder="123 Main Street" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" defaultValue={user.address?.city ?? ""} placeholder="Johannesburg" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province</Label>
                <Input id="province" name="province" defaultValue={user.address?.province ?? ""} placeholder="Gauteng" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input id="postalCode" name="postalCode" defaultValue={user.address?.postalCode ?? ""} placeholder="2000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" defaultValue={user.address?.country ?? "South Africa"} />
              </div>
            </div>
            <Button type="submit" className="bg-exobe-red hover:bg-exobe-red/90" disabled={savingAddress}>
              {savingAddress ? "Saving..." : "Save Address"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileForm;
