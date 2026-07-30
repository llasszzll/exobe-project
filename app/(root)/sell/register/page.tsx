"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle, Store, ArrowLeft, AlertCircle, Info } from "lucide-react";
import { toast } from "sonner";
import { submitBusinessApplication } from "@/lib/actions/business.actions";
import { SUPPORTED_COUNTRIES, BUSINESS_TYPES } from "@/lib/constants";

const RegisterSellPage = () => {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => {
        if (s?.user) {
          setIsLoggedIn(true);
          setUserEmail(s.user.email || "");
        }
      })
      .catch(() => {});
  }, []);

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const selectedCountry = SUPPORTED_COUNTRIES.find((c) => c.code === countryCode);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    if (!termsAccepted) {
      toast.error("You must accept the terms and conditions");
      return;
    }

    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const result = await submitBusinessApplication({
      name: (formData.get("name") as string) || undefined,
      email: (formData.get("email") as string) || undefined,
      password: (formData.get("password") as string) || undefined,
      businessName: (formData.get("businessName") as string) || "",
      businessRegistration: (formData.get("businessRegistration") as string) || undefined,
      taxId: (formData.get("taxId") as string) || undefined,
      vatNumber: (formData.get("vatNumber") as string) || undefined,
      businessType: (formData.get("businessType") as string) || "",
      country: selectedCountry?.name || (formData.get("country") as string) || "",
      city: (formData.get("city") as string) || "",
      province: (formData.get("province") as string) || "",
      postalCode: (formData.get("postalCode") as string) || undefined,
      physicalAddress: (formData.get("physicalAddress") as string) || "",
      contactPhone: (formData.get("contactPhone") as string) || "",
      contactEmail: (formData.get("contactEmail") as string) || "",
      website: (formData.get("website") as string) || undefined,
      description: (formData.get("description") as string) || undefined,
      termsAccepted,
    });

    if (result.success) {
      setSubmitted(true);
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }

    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="flex-center min-h-[60vh]">
        <div className="text-center space-y-4 max-w-md">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          <h1 className="text-3xl font-bold">Application Submitted!</h1>
          <p className="text-muted-foreground">
            Thank you for applying to sell on eXobe. Our team will review your business application
            and verify the provided information. You will be notified via email once your store is approved.
          </p>
          <p className="text-sm text-muted-foreground">
            Review typically takes 24-48 hours.
          </p>
          <Button asChild className="bg-exobe-red hover:bg-exobe-red/90">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/sell">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Register Your Business</h1>
          <p className="text-muted-foreground">Complete all sections to apply as a vendor on eXobe</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {!isLoggedIn && (
          <Card>
            <CardHeader>
              <Store className="h-6 w-6 text-exobe-red mb-1" />
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Create your eXobe account to get started</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" name="name" placeholder="John Doe" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" name="email" type="email" placeholder="you@example.com" required />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input id="password" name="password" type="password" placeholder="Min. 6 characters" required minLength={6} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Repeat password" required minLength={6} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <Store className="h-6 w-6 text-exobe-red mb-1" />
            <CardTitle>Business Information</CardTitle>
            <CardDescription>Your legal business details as registered with authorities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Legal Business Name *</Label>
              <Input id="businessName" name="businessName" placeholder="Your registered business name" required />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="businessType">Business Type *</Label>
                <Select name="businessType" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_TYPES.map((bt) => (
                      <SelectItem key={bt.value} value={bt.value}>{bt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessRegistration">Business Registration Number</Label>
                <Input id="businessRegistration" name="businessRegistration" placeholder="e.g. CK 2024/123456/07" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taxId">Tax ID / Company Tax Number</Label>
                <Input id="taxId" name="taxId" placeholder="e.g. 9012345678" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vatNumber">VAT Number (if registered)</Label>
                <Input id="vatNumber" name="vatNumber" placeholder="e.g. 4120123456" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Tell us about your business</Label>
              <Textarea id="description" name="description" placeholder="What do you sell? How long have you been in business? Any relevant experience?" className="min-h-[100px]" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website (optional)</Label>
              <Input id="website" name="website" type="url" placeholder="https://yourbusiness.com" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Store className="h-6 w-6 text-exobe-red mb-1" />
            <CardTitle>Physical Shop Location</CardTitle>
            <CardDescription>Your business location and primary place of operation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select
                  name="country"
                  value={countryCode}
                  onValueChange={setCountryCode}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your country" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_COUNTRIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.name} (VAT: {c.vatRate}%)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province / State *</Label>
                {selectedCountry ? (
                  <Select name="province" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select province" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedCountry.provinces.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input id="province" name="province" placeholder="Select a country first" disabled />
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City / Town *</Label>
                <Input id="city" name="city" placeholder="e.g. Johannesburg" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input id="postalCode" name="postalCode" placeholder="e.g. 2000" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="physicalAddress">Physical Shop Address *</Label>
              <Textarea id="physicalAddress" name="physicalAddress" placeholder="Street address, building name, unit number" required className="min-h-[80px]" />
              <p className="text-xs text-muted-foreground">This is the physical location of your business/shop for verification purposes.</p>
            </div>

            {selectedCountry && (
              <div className="bg-muted/50 border rounded-lg p-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">Tax Information for {selectedCountry.name}</p>
                  <p className="text-muted-foreground">
                    {selectedCountry.taxName} rate: <strong>{selectedCountry.vatRate}%</strong> &middot;
                    Currency: <strong>{selectedCountry.currency} ({selectedCountry.currencyCode})</strong>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Transactions on the platform will be subject to {selectedCountry.name}&apos;s tax regulations.
                    You are responsible for collecting and remitting the applicable taxes.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Store className="h-6 w-6 text-exobe-red mb-1" />
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>How customers and eXobe can reach you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Phone Number *</Label>
                <Input id="contactPhone" name="contactPhone" type="tel" placeholder={selectedCountry ? `${selectedCountry.phonePrefix} XX XXX XXXX` : "+27 XX XXX XXXX"} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Business Email *</Label>
                <Input id="contactEmail" name="contactEmail" type="email" placeholder="business@example.com" required />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Terms & Conditions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 border rounded-lg p-4 text-sm text-muted-foreground space-y-2 max-h-48 overflow-y-auto">
              <p>By submitting this application, you agree to the following:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>All information provided is accurate and truthful</li>
                <li>You have the legal authority to register this business on eXobe</li>
                <li>Your business complies with all applicable laws and regulations in your country of operation</li>
                <li>You will be responsible for collecting and remitting all applicable taxes</li>
                <li>eXobe may verify the information provided through third-party services</li>
                <li>eXobe reserves the right to reject any application without providing a reason</li>
                <li>You agree to the eXobe Vendor Terms of Service and Commission Structure (7% per transaction)</li>
                <li>Your products must comply with eXobe&apos;s prohibited items policy</li>
              </ul>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="termsAccepted" checked={termsAccepted} onCheckedChange={(v) => setTermsAccepted(v as boolean)} />
              <Label htmlFor="termsAccepted" className="text-sm">
                I confirm that all information is accurate and I accept the terms and conditions *
              </Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="button" variant="outline" asChild className="flex-1">
            <Link href="/sell">Cancel</Link>
          </Button>
          <Button type="submit" className="flex-1 bg-exobe-red hover:bg-exobe-red/90" disabled={loading}>
            {loading ? "Submitting Application..." : "Submit Business Application"}
          </Button>
        </div>

        {isLoggedIn && (
          <p className="text-sm text-muted-foreground text-center">
            Signed in as {userEmail}. Not you?{" "}
            <Link href="/api/auth/signout" className="text-exobe-red hover:underline">Sign out</Link>
          </p>
        )}
      </form>
    </div>
  );
};

export default RegisterSellPage;
