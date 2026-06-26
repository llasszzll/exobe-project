"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Store, Building2, Globe, MapPin, Phone, FileText, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  approveVendor, getVendors, rejectVendor, PendingVendorItem,
  getBusinessApplications, approveBusinessApplication, rejectBusinessApplication, BusinessApplicationItem,
} from "@/lib/actions/admin.actions";
import { SUPPORTED_COUNTRIES, BUSINESS_TYPES } from "@/lib/constants";

const AdminVendorsPage = () => {
  const [vendors, setVendors] = useState<PendingVendorItem[]>([]);
  const [applications, setApplications] = useState<BusinessApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getVendors(), getBusinessApplications()])
      .then(([v, a]) => {
        setVendors(v);
        setApplications(a);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleApproveShop = async (id: string) => {
    const result = await approveVendor(id);
    if (result.success) {
      toast.success(result.message);
      setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, isVerified: true } : v)));
    } else {
      toast.error(result.message);
    }
  };

  const handleRejectShop = async (id: string) => {
    const result = await rejectVendor(id);
    if (result.success) {
      toast.success(result.message);
      setVendors((prev) => prev.filter((v) => v.id !== id));
    } else {
      toast.error(result.message);
    }
  };

  const handleApproveApplication = async (id: string) => {
    const result = await approveBusinessApplication(id);
    if (result.success) {
      toast.success(result.message);
      setApplications((prev) => prev.filter((a) => a.id !== id));
      getVendors().then(setVendors);
    } else {
      toast.error(result.message);
    }
  };

  const handleRejectApplication = async (id: string, notes?: string) => {
    const result = await rejectBusinessApplication(id, notes);
    if (result.success) {
      toast.success("Application rejected");
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status: "rejected", adminNotes: notes || a.adminNotes } : a)));
    } else {
      toast.error(result.message);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading vendors...</div>;
  }

  const pendingApps = applications.filter((a) => a.status === "pending");
  const reviewedApps = applications.filter((a) => a.status !== "pending");

  const getCountryInfo = (countryName: string) =>
    SUPPORTED_COUNTRIES.find((c) => c.name === countryName);

  const getBusinessTypeLabel = (value: string) =>
    BUSINESS_TYPES.find((bt) => bt.value === value)?.label || value;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vendors</h1>
          <p className="text-muted-foreground">Manage vendor accounts, applications, and shops</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search vendors..." className="pl-10 w-64" />
        </div>
      </div>

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications" className="relative">
            Pending Applications
            {pendingApps.length > 0 && (
              <span className="ml-2 bg-exobe-red text-white text-xs rounded-full px-2 py-0.5">
                {pendingApps.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
          <TabsTrigger value="shops">Active Shops ({vendors.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="mt-6 space-y-4">
          {pendingApps.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-40" />
              <p className="text-lg">No pending applications</p>
            </div>
          ) : (
            pendingApps.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                getCountryInfo={getCountryInfo}
                getBusinessTypeLabel={getBusinessTypeLabel}
                onApprove={handleApproveApplication}
                onReject={handleRejectApplication}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="mt-6 space-y-4">
          {reviewedApps.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-40" />
              <p className="text-lg">No reviewed applications</p>
            </div>
          ) : (
            reviewedApps.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                getCountryInfo={getCountryInfo}
                getBusinessTypeLabel={getBusinessTypeLabel}
                readOnly
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="shops" className="mt-6">
          {vendors.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Store className="h-12 w-12 mx-auto mb-4 opacity-40" />
              <p className="text-lg">No shops yet. Approve an application to create one.</p>
            </div>
          ) : (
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
                          <h3 className="font-semibold">{vendor.shopName}</h3>
                          <p className="text-sm text-muted-foreground">{vendor.ownerName}</p>
                          <p className="text-xs text-muted-foreground">{vendor.ownerEmail}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {vendor.isVerified ? (
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Verified</Badge>
                            ) : vendor.isActive === false ? (
                              <Badge variant="destructive">Inactive</Badge>
                            ) : (
                              <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Unverified</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    {vendor.contactPhone && <p className="text-sm mt-2 text-muted-foreground">Phone: {vendor.contactPhone}</p>}
                    {vendor.description && <p className="text-sm mt-1 text-muted-foreground line-clamp-2">{vendor.description}</p>}
                    <div className="grid grid-cols-2 gap-4 mt-4 text-center">
                      <div>
                        <div className="text-lg font-bold">{vendor.productCount}</div>
                        <div className="text-xs text-muted-foreground">Products</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold">{new Date(vendor.createdAt).toLocaleDateString()}</div>
                        <div className="text-xs text-muted-foreground">Created</div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" className="flex-1">View Shop</Button>
                      {!vendor.isVerified && vendor.isActive && (
                        <>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 flex-1" onClick={() => handleApproveShop(vendor.id)}>
                            Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleRejectShop(vendor.id)}>
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

function ApplicationCard({
  app, getCountryInfo, getBusinessTypeLabel, onApprove, onReject, readOnly,
}: {
  app: BusinessApplicationItem;
  getCountryInfo: (name: string) => (typeof SUPPORTED_COUNTRIES)[number] | undefined;
  getBusinessTypeLabel: (value: string) => string;
  onApprove?: (id: string) => void;
  onReject?: (id: string, notes?: string) => void;
  readOnly?: boolean;
}) {
  const country = getCountryInfo(app.country);
  const [rejectNotes, setRejectNotes] = useState("");
  const [showReject, setShowReject] = useState(false);

  return (
    <Card className="border-l-4 border-l-yellow-400">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">{app.businessName}</h3>
              <p className="text-sm text-muted-foreground">
                {app.ownerName} &middot; {app.ownerEmail}
              </p>
              <Badge className={
                app.status === "approved" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 mt-1" :
                app.status === "rejected" ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 mt-1" :
                "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 mt-1"
              }>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </Badge>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{new Date(app.createdAt).toLocaleDateString()}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <p className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Business Type:</span> {getBusinessTypeLabel(app.businessType)}</p>
            {app.businessRegistration && <p className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Registration:</span> {app.businessRegistration}</p>}
            {app.taxId && <p className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Tax ID:</span> {app.taxId}</p>}
            {app.vatNumber && <p className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">VAT Number:</span> {app.vatNumber}</p>}
          </div>
          <div className="space-y-2">
            <p className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Country:</span> {app.country} ({country?.vatRate}% {country?.taxName || "VAT"})</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Location:</span> {app.city}, {app.province}, {app.country}</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Address:</span> {app.physicalAddress}{app.postalCode ? `, ${app.postalCode}` : ""}</p>
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">Contact:</span> {app.contactPhone} &middot; {app.contactEmail}</p>
          </div>
        </div>

        {app.website && (
          <p className="text-sm mt-2 text-muted-foreground">
            <span className="font-medium">Website:</span> {app.website}
          </p>
        )}

        {app.description && (
          <div className="mt-3 bg-muted/30 rounded-lg p-3 text-sm">
            <p className="font-medium mb-1">About the business:</p>
            <p className="text-muted-foreground">{app.description}</p>
          </div>
        )}

        {app.adminNotes && (
          <div className="mt-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 text-sm flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Admin Notes:</p>
              <p className="text-muted-foreground">{app.adminNotes}</p>
            </div>
          </div>
        )}

        {!readOnly && onApprove && onReject && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => onApprove(app.id)}>
              <CheckCircle className="h-4 w-4 mr-1" /> Approve & Create Shop
            </Button>
            {!showReject ? (
              <Button size="sm" variant="destructive" onClick={() => setShowReject(true)}>
                <XCircle className="h-4 w-4 mr-1" /> Reject
              </Button>
            ) : (
              <div className="flex-1 flex gap-2 items-start">
                <Textarea
                  placeholder="Reason for rejection (optional)"
                  value={rejectNotes}
                  onChange={(e) => setRejectNotes(e.target.value)}
                  className="min-h-[60px] text-sm"
                />
                <div className="flex gap-1 shrink-0">
                  <Button size="sm" variant="destructive" onClick={() => { onReject(app.id, rejectNotes); setShowReject(false); }}>
                    Confirm
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowReject(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AdminVendorsPage;
