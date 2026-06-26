"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateUserAddress, updateUserPaymentMethod } from "@/lib/actions/user.actions";
import { createOrder } from "@/lib/actions/order.actions";

const CheckoutPage = () => {
  const router = useRouter();
  const [step] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [orderRef, setOrderRef] = useState("");
  const [paypalRedirect, setPaypalRedirect] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const form = e.currentTarget as HTMLFormElement;
    const data = new FormData(form);

    const address = {
      fullName: (data.get("fullName") as string) || "",
      streetAddress: (data.get("address") as string) || "",
      city: (data.get("city") as string) || "",
      province: (data.get("province") as string) || "",
      postalCode: (data.get("postalCode") as string) || "",
      country: (data.get("country") as string) || "",
    };

    const paymentMethod = data.get("paymentMethod") as string;

    try {
      const addrResult = await updateUserAddress(address);
      if (!addrResult.success) throw new Error(addrResult.message);

      const pmResult = await updateUserPaymentMethod({ type: paymentMethod });
      if (!pmResult.success) throw new Error(pmResult.message);

      const orderResult = await createOrder();
      if (!orderResult.success) {
        if (orderResult.redirectTo) {
          router.push(orderResult.redirectTo);
          return;
        }
        throw new Error(orderResult.message);
      }

      const id = orderResult.redirectTo?.split("/").pop() || "";
      setOrderRef(`#${id.slice(-8).toUpperCase()}`);

      if (paymentMethod === "PayPal") {
        setPaypalRedirect(orderResult.redirectTo || `/order/${id}`);
        setShowDialog(true);
      } else {
        setShowDialog(true);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDialogClose = () => {
    setShowDialog(false);
    if (paypalRedirect) {
      router.push(paypalRedirect);
    } else {
      router.push("/user/orders");
    }
  };

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex-center text-sm font-medium ${
                  step >= i + 1
                    ? "bg-exobe-red text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </div>
              <span className="text-sm hidden sm:block">{s}</span>
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Shipping Address</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" name="fullName" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input id="address" name="address" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" name="city" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="province">Province</Label>
                  <Input id="province" name="province" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input id="postalCode" name="postalCode" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" name="country" defaultValue="South Africa" required />
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="grid grid-cols-3 gap-4">
                  {["Stripe", "PayPal", "CashOnDelivery"].map((method) => (
                    <label
                      key={method}
                      className="border rounded-lg p-4 text-center cursor-pointer hover:border-exobe-red transition-colors has-checked:bg-exobe-red/5 has-checked:border-exobe-red"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        className="sr-only"
                        required
                      />
                      <span className="text-sm font-medium">{method === "CashOnDelivery" ? "Cash on Delivery" : method}</span>
                    </label>
                  ))}
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-exobe-red hover:bg-exobe-red/90"
                disabled={submitting}
              >
                {submitting ? "Processing..." : "Place Order"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { if (!open) handleDialogClose(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order Confirmed!</DialogTitle>
            <DialogDescription>
              Your order has been placed successfully.
              {orderRef && (
                <p className="mt-2 text-sm">
                  Reference: <strong>{orderRef}</strong>
                </p>
              )}
              {paypalRedirect ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  Proceed to PayPal to complete your payment.
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  You can track its status from your orders dashboard.
                </p>
              )}
            </DialogDescription>
          </DialogHeader>
          <Button
            onClick={handleDialogClose}
            className="bg-exobe-red hover:bg-exobe-red/90"
          >
            {paypalRedirect ? "Pay with PayPal" : "View My Orders"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CheckoutPage;
