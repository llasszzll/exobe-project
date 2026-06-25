import EmailLayout from "./email-layout";

interface OrderUpdateEmailProps {
  customerName: string;
  orderRef: string;
  status: string;
  shopName: string;
}

const OrderUpdateEmail = ({ customerName, orderRef, status, shopName }: OrderUpdateEmailProps) => {
  return (
    <EmailLayout title="Order Update">
      <p style={{ color: "#666", lineHeight: "1.6" }}>Hi {customerName},</p>
      <p style={{ color: "#666", lineHeight: "1.6" }}>
        Your order <strong>{orderRef}</strong> from <strong>{shopName}</strong> has been updated.
      </p>
      <div style={{ background: "#f5f5f5", borderRadius: "8px", padding: "16px", margin: "20px 0" }}>
        <p style={{ margin: "0", fontSize: "14px", color: "#666" }}>New Status</p>
        <p style={{ margin: "4px 0 0", fontSize: "18px", fontWeight: "bold", color: "#DC143C", textTransform: "capitalize" }}>
          {status}
        </p>
      </div>
      <p style={{ color: "#666", lineHeight: "1.6" }}>
        You can track your order status and view more details by logging into your eXobe account.
      </p>
      <div style={{ textAlign: "center", margin: "30px 0" }}>
        <a
          href="https://exobe.africa/orders"
          style={{
            display: "inline-block",
            padding: "12px 24px",
            background: "#DC143C",
            color: "white",
            textDecoration: "none",
            borderRadius: "8px",
            fontWeight: "500",
          }}
        >
          View Order
        </a>
      </div>
      <p style={{ color: "#666", lineHeight: "1.6" }}>
        Thank you for shopping on eXobe!
      </p>
    </EmailLayout>
  );
};

export default OrderUpdateEmail;
