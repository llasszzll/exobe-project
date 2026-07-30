"use client";

import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { updateUserPaymentMethod } from "@/lib/actions/user.actions";
import {
  createSetupIntent,
  deleteSavedPaymentMethod,
  getSavedPaymentMethods,
} from "@/lib/actions/payment.actions";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

type SavedCard = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
};

const PAYMENT_METHOD_OPTIONS = [
  { value: "Stripe", label: "Stripe", description: "Pay with credit/debit card via Stripe" },
  { value: "PayPal", label: "PayPal", description: "Pay with your PayPal account" },
  { value: "CashOnDelivery", label: "Cash on Delivery", description: "Pay when you receive your order" },
];

const AddCardForm = ({ onSaved }: { onSaved: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);

    const { error } = await stripe.confirmSetup({
      elements,
      confirmParams: { return_url: `${window.location.origin}/user/payment-methods` },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message || "Failed to save card");
      setSubmitting(false);
      return;
    }

    toast.success("Card saved successfully");
    setSubmitting(false);
    onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button type="submit" disabled={!stripe || submitting} className="w-full">
        {submitting ? "Saving..." : "Save Card"}
      </Button>
    </form>
  );
};

const AddCardDialog = ({ onSaved }: { onSaved: () => void }) => {
  const [open, setOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const handleOpenChange = async (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && !clientSecret) {
      const res = await createSetupIntent();
      if (res.success) {
        setClientSecret(res.data as string);
      } else {
        toast.error(res.message);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">Add Card</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a Card</DialogTitle>
        </DialogHeader>
        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <AddCardForm
              onSaved={() => {
                setOpen(false);
                setClientSecret(null);
                onSaved();
              }}
            />
          </Elements>
        ) : (
          <p className="text-sm text-muted-foreground">Loading...</p>
        )}
      </DialogContent>
    </Dialog>
  );
};

const PaymentMethodsClient = ({ defaultMethod }: { defaultMethod: string }) => {
  const [method, setMethod] = useState(defaultMethod);
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);

  const loadCards = async () => {
    setLoadingCards(true);
    const res = await getSavedPaymentMethods();
    if (res.success) {
      setCards((res.data as SavedCard[]) || []);
    } else {
      toast.error(res.message);
    }
    setLoadingCards(false);
  };

  useEffect(() => {
    loadCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    const res = await updateUserPaymentMethod({ type: method });
    if (res.success) {
      toast.success("Payment method saved");
    } else {
      toast.error(res.message);
    }
  };

  const handleRemove = async (id: string) => {
    const res = await deleteSavedPaymentMethod(id);
    if (res.success) {
      toast.success(res.message);
      setCards((prev) => prev.filter((c) => c.id !== id));
    } else {
      toast.error(res.message);
    }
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
            {PAYMENT_METHOD_OPTIONS.map((option) => (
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
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Saved Cards</CardTitle>
          <AddCardDialog onSaved={loadCards} />
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingCards ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : cards.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved cards yet.</p>
          ) : (
            cards.map((card) => (
              <div key={card.id} className="border rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded" />
                  <div>
                    <p className="font-medium capitalize">
                      {card.brand} ending in {card.last4}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Expires {card.expMonth}/{card.expYear}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleRemove(card.id)}>
                  Remove
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentMethodsClient;
