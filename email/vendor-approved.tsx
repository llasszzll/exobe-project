import { Html, Text } from "@react-email/components";
import EmailLayout from "./email-layout";

interface VendorApprovedEmailProps {
  shopName: string;
  ownerName: string;
}

const VendorApprovedEmail = ({ shopName, ownerName }: VendorApprovedEmailProps) => {
  return (
    <Html>
      <EmailLayout title="Vendor Application Approved">
        <Text style={paragraph}>
          Hi {ownerName},
        </Text>
        <Text style={paragraph}>
          Great news! Your vendor application for <strong>{shopName}</strong> has been approved.
        </Text>
        <Text style={paragraph}>
          You can now log in and start listing your products on eXobe. Visit your vendor dashboard to get started.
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

export default VendorApprovedEmail;
