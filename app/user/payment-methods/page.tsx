"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { toast } from "sonner";

const UserPaymentMethodsPage = () => {
  const [method, setMethod] = useState("stripe");

  const handleSave = () => {
    toast.success("Payment method saved");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Payment Methods</h1>
        <p className="text-muted-foreground">Manage your saved payment methods</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Default Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={method} onValueChange={setMethod} className="space-y-3">
            {[
              { value: "stripe", label: "Stripe", description: "Pay with credit/debit card via Stripe" },
              { value: "paypal", label: "PayPal", description: "Pay with your PayPal account" },
              { value: "cod", label: "Cash on Delivery", description: "Pay when you receive your order" },
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-4 border rounded-lg p-4 cursor-pointer hover:border-exobe-red transition-colors has-checked:bg-exobe-red/5 has-checked:border-exobe-red"
              >
                <RadioGroupItem value={option.value} id={option.value} />
                <div>
                  <div className="font-medium">{option.label}</div>
                  <div className="text-sm text-muted-foreground">{option.description}</div>
                </div>
              </label>
            ))}
          </RadioGroup>
          <Button onClick={handleSave} className="mt-6 bg-exobe-red hover:bg-exobe-red/90">
            Save Preference
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Cards</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded" />
              <div>
                <p className="font-medium">Visa ending in 4242</p>
                <p className="text-sm text-muted-foreground">Expires 12/28</p>
              </div>
            </div>
            <Button variant="ghost" size="sm">Remove</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserPaymentMethodsPage;
