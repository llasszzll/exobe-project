"use client";

import { PayPalButtons, PayPalScriptProvider, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { createPaypalOrder, approvePaypalOrder } from "@/lib/actions/order.actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const PayPalButtonInner = ({ orderId }: { orderId: string }) => {
  const router = useRouter();
  const [{ isPending }] = usePayPalScriptReducer();

  const handleCreateOrder = async () => {
    const res = await createPaypalOrder(orderId);
    if (!res.success) {
      toast.error(res.message);
      throw new Error(res.message);
    }
    return res.data;
  };

  const handleApproveOrder = async (data: { orderID: string }) => {
    const res = await approvePaypalOrder(orderId, data);
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success("Payment completed successfully!");
    router.refresh();
  };

  return (
    <PayPalButtons
      createOrder={handleCreateOrder}
      onApprove={handleApproveOrder}
      disabled={isPending}
    />
  );
};

const PayPalWrapper = ({ orderId, clientId }: { orderId: string; clientId: string }) => {
  return (
    <PayPalScriptProvider options={{ clientId, currency: "USD" }}>
      <PayPalButtonInner orderId={orderId} />
    </PayPalScriptProvider>
  );
};

export default PayPalWrapper;
