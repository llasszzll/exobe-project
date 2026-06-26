import { Html, Text } from "@react-email/components";
import EmailLayout from "./email-layout";

interface VendorApplicationEmailProps {
  shopName: string;
  ownerName: string;
  ownerEmail: string;
  contactPhone: string;
  description: string;
}

const VendorApplicationEmail = ({
  shopName,
  ownerName,
  ownerEmail,
  contactPhone,
  description,
}: VendorApplicationEmailProps) => {
  return (
    <Html>
      <EmailLayout title="New Vendor Application">
        <Text style={paragraph}>
          A new vendor has applied to sell on eXobe.
        </Text>
        <div style={section}>
          <Text style={label}>Shop Name</Text>
          <Text style={value}>{shopName}</Text>
          <Text style={label}>Owner</Text>
          <Text style={value}>{ownerName} ({ownerEmail})</Text>
          <Text style={label}>Phone</Text>
          <Text style={value}>{contactPhone || "—"}</Text>
          <Text style={label}>Description</Text>
          <Text style={value}>{description || "—"}</Text>
        </div>
        <Text style={paragraph}>
          Review and approve this application from the admin dashboard.
        </Text>
      </EmailLayout>
    </Html>
  );
};

const paragraph = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "#333",
  margin: "0 0 16px",
};

const section = {
  background: "#f9f9f9",
  borderRadius: "8px",
  padding: "16px",
  marginBottom: "16px",
};

const label = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#666",
  textTransform: "uppercase" as const,
  margin: "12px 0 4px",
};

const value = {
  fontSize: "14px",
  color: "#111",
  margin: "0",
};

export default VendorApplicationEmail;
