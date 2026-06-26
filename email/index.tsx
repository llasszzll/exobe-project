import { Resend } from 'resend';
import { SENDER_EMAIL, APP_NAME } from '@/lib/constants';
import { Order } from '@/types';

import PurchaseReceiptEmail from './purchase-receipt';
import VendorApplicationEmail from './vendor-application';
import VendorApprovedEmail from './vendor-approved';

const resend = new Resend(process.env.RESEND_API_KEY as string);

export const sendPurchaseReceipt = async ({ order }: { order: Order }) => {
    await resend.emails.send({
        from: `${APP_NAME} <${SENDER_EMAIL}>`,
        to: order.user.email,
        subject: `Order Confirmation ${order.id}`,
        react: <PurchaseReceiptEmail order={order} />,
    });
};

export const sendVendorApplication = async ({
    shopName,
    ownerName,
    ownerEmail,
    contactPhone,
    description,
}: {
    shopName: string;
    ownerName: string;
    ownerEmail: string;
    contactPhone: string;
    description: string;
}) => {
    await resend.emails.send({
        from: `${APP_NAME} <${SENDER_EMAIL}>`,
        to: 'admin@exobe.africa',
        subject: `New Vendor Application: ${shopName}`,
        react: (
            <VendorApplicationEmail
                shopName={shopName}
                ownerName={ownerName}
                ownerEmail={ownerEmail}
                contactPhone={contactPhone}
                description={description}
            />
        ),
    });
};

export const sendVendorApproved = async ({
    email,
    shopName,
    ownerName,
}: {
    email: string;
    shopName: string;
    ownerName: string;
}) => {
    await resend.emails.send({
        from: `${APP_NAME} <${SENDER_EMAIL}>`,
        to: email,
        subject: `Your eXobe vendor application is approved!`,
        react: <VendorApprovedEmail shopName={shopName} ownerName={ownerName} />,
    });
};
