import { auth } from "@/auth";
import { getUserById } from "@/lib/actions/user.actions";
import { requireAuth } from "@/lib/auth-gaurd";
import PaymentMethodsClient from "./payment-methods-client";

const UserPaymentMethodsPage = async () => {
  await requireAuth();
  const session = await auth();
  const user = await getUserById(session!.user!.id!);

  return <PaymentMethodsClient defaultMethod={user.paymentMethod || "Stripe"} />;
};

export default UserPaymentMethodsPage;
