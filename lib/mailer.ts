import nodemailer from "nodemailer";
import { formatCurrency, formatDate } from "@/lib/format";

export function getAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendMail({
  to,
  subject,
  html,
}: {
  to?: string | null;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; target?: string; reason?: string }> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");

  if (!user || !pass) {
    return { sent: false, reason: "SMTP_USER / SMTP_PASS not configured in .env" };
  }

  const override = process.env.DEMO_OVERRIDE_EMAIL?.trim();
  const recipient = override || to?.trim() || user;

  const demoNotice =
    override && to && override.toLowerCase() !== to.toLowerCase()
      ? `<div style="margin-bottom:16px;padding:10px 14px;border-radius:8px;background:#fbf4e4;border:1px solid #edd8ad;font-size:12px;color:#9a6e24;">
           <strong>Demo Mode Redirect:</strong> Intended customer email was <code>${escapeHtml(to)}</code>. Routed to demo inbox <code>${escapeHtml(override)}</code>.
         </div>`
      : "";

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"ApexVolt Systems BMS" <${user}>`,
      to: recipient,
      subject,
      html: `
        <div style="font-family:Arial,sans-serif;background:#faf8f4;padding:24px;color:#181613;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e7e0d6;border-radius:14px;padding:28px;">
            <div style="font-size:18px;font-weight:700;margin-bottom:4px;">
              ApexVolt <span style="color:#9a6e24;">Systems</span>
            </div>
            <div style="font-size:12px;color:#6b6359;margin-bottom:20px;">
              Industrial Control &amp; Switchgear
            </div>
            ${demoNotice}
            ${html}
          </div>
        </div>
      `,
    });

    return { sent: true, target: recipient };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Failed to send email.",
    };
  }
}

export async function sendQuotationEmail(params: {
  quotationId: string;
  quoteNumber: string;
  customerName: string;
  customerEmail?: string | null;
  subtotal: number;
  validUntil: Date;
  items: { name: string; quantity: number; unit: string; lineTotal: number }[];
}) {
  const approvalUrl = `${getAppUrl()}/quote/${params.quotationId}`;
  const gst = Math.round(params.subtotal * 0.18 * 100) / 100;
  const grandTotal = Math.round((params.subtotal + gst) * 100) / 100;

  const rowsHtml = params.items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f0ebe2;font-size:13px;">${escapeHtml(i.name)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #f0ebe2;font-size:13px;text-align:right;">${i.quantity} ${escapeHtml(i.unit)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #f0ebe2;font-size:13px;text-align:right;font-weight:600;">${formatCurrency(i.lineTotal)}</td>
      </tr>`
    )
    .join("");

  return sendMail({
    to: params.customerEmail,
    subject: `Quotation ${params.quoteNumber} from ApexVolt Systems`,
    html: `
      <h2 style="margin:0 0 8px;font-size:18px;">Quotation ${escapeHtml(params.quoteNumber)}</h2>
      <p style="margin:0 0 16px;font-size:13px;color:#6b6359;">
        Dear <strong>${escapeHtml(params.customerName)}</strong>, please review your itemized quotation below (valid until ${formatDate(params.validUntil)}).
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="border-bottom:1px solid #e7e0d6;font-size:11px;color:#8a7c68;text-transform:uppercase;">
            <th style="text-align:left;padding-bottom:6px;">Item</th>
            <th style="text-align:right;padding-bottom:6px;">Qty</th>
            <th style="text-align:right;padding-bottom:6px;">Amount</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="font-size:13px;text-align:right;margin-bottom:20px;">
        <div>Subtotal: <strong>${formatCurrency(params.subtotal)}</strong></div>
        <div>Est. GST (18%): <strong>${formatCurrency(gst)}</strong></div>
        <div style="font-size:15px;margin-top:4px;">Total: <strong>${formatCurrency(grandTotal)}</strong></div>
      </div>
      <a href="${approvalUrl}" style="display:inline-block;background:#141413;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-size:13px;font-weight:600;">
        Review &amp; Approve Quotation →
      </a>
      <p style="margin-top:14px;font-size:11px;color:#6b6359;">
        Or open this link: <a href="${approvalUrl}" style="color:#9a6e24;">${approvalUrl}</a>
      </p>
    `,
  });
}

export async function sendInvoiceEmail(params: {
  invoiceNumber: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  totalAmount: number;
}) {
  return sendMail({
    to: params.customerEmail,
    subject: `Order Dispatched & Tax Invoice ${params.invoiceNumber} — ApexVolt Systems`,
    html: `
      <h2 style="margin:0 0 8px;font-size:18px;">Order Dispatched (${escapeHtml(params.invoiceNumber)})</h2>
      <p style="margin:0 0 14px;font-size:13px;color:#4a443d;">
        Dear <strong>${escapeHtml(params.customerName)}</strong>, your sales order <strong>${escapeHtml(params.orderNumber)}</strong> has been dispatched from our store.
      </p>
      <div style="padding:14px;border-radius:10px;background:#faf8f4;border:1px solid #e7e0d6;font-size:13px;">
        <div>Invoice Number: <strong>${escapeHtml(params.invoiceNumber)}</strong></div>
        <div style="margin-top:4px;">Total Invoice Amount (incl. GST): <strong>${formatCurrency(params.totalAmount)}</strong></div>
      </div>
    `,
  });
}

export async function sendEnquiryConfirmationEmail(params: {
  name: string;
  email: string;
  message: string;
}) {
  return sendMail({
    to: params.email,
    subject: "Enquiry Received — ApexVolt Systems",
    html: `
      <h2 style="margin:0 0 8px;font-size:18px;">Thank you for contacting ApexVolt Systems</h2>
      <p style="margin:0 0 14px;font-size:13px;color:#4a443d;">
        Hi <strong>${escapeHtml(params.name)}</strong>, we have received your enquiry and logged it into our Business Management portal. Our sales team will send you a quotation shortly.
      </p>
      <div style="padding:12px;border-radius:8px;background:#faf8f4;border:1px solid #e7e0d6;font-size:12px;color:#6b6359;">
        <strong>Your message:</strong><br/>${escapeHtml(params.message)}
      </div>
    `,
  });
}

export async function sendQuoteDecisionAdminEmail(params: {
  quoteNumber: string;
  customerName: string;
  decision: "APPROVED" | "REJECTED";
  totalAmount: number;
}) {
  const salesUrl = `${getAppUrl()}/dashboard/sales`;
  const isApproved = params.decision === "APPROVED";

  return sendMail({
    to: process.env.SMTP_USER,
    subject: `[BMS Alert] Quotation ${params.quoteNumber} ${params.decision} by ${params.customerName}`,
    html: `
      <h2 style="margin:0 0 8px;font-size:18px;">
        Quotation ${escapeHtml(params.quoteNumber)} ${isApproved ? "Approved" : "Declined"}
      </h2>
      <p style="margin:0 0 14px;font-size:13px;color:#4a443d;">
        Customer <strong>${escapeHtml(params.customerName)}</strong> has
        <strong>${isApproved ? "APPROVED" : "DECLINED"}</strong> quotation
        <strong>${escapeHtml(params.quoteNumber)}</strong> (${formatCurrency(params.totalAmount)}).
      </p>
      ${
        isApproved
          ? `<a href="${salesUrl}" style="display:inline-block;background:#15803d;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:13px;font-weight:600;">
               Open Sales Management &amp; Convert to Order →
             </a>`
          : ""
      }
    `,
  });
}
