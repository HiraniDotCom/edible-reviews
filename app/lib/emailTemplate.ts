export interface ReviewEmailParams {
    customerName?: string;
    orderNo?: string;
    orderDate?: string;
    positiveUrl: string;
    negativeUrl: string;
}

const ORDER_TRACKER_URL = "https://account.ediblearrangements.com";

export function formatOrderDate(raw: unknown): string {
    if (raw === null || raw === undefined || raw === "") return "";

    // Handle Excel serial date numbers (e.g., 46356 -> Nov 29, 2026)
    const num = typeof raw === "number" ? raw : Number(String(raw).trim());
    if (!Number.isNaN(num) && num > 20000 && num < 100000) {
        const utcDays = Math.floor(num - 25569);
        const date = new Date(utcDays * 86400 * 1000);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
        });
    }

    // Handle standard date strings (e.g., "11/29/2026")
    const str = String(raw).trim();
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    }

    return str;
}

export function buildReviewEmailText({
    customerName,
    orderNo,
    orderDate,
    positiveUrl,
    negativeUrl,
}: ReviewEmailParams): string {
    const formattedOrderDate = formatOrderDate(orderDate);
    const orderLine = orderNo
        ? `Order Number: ${orderNo} (View status: ${ORDER_TRACKER_URL})\n`
        : "";
    const dateLine = formattedOrderDate
        ? `Order Date: ${formattedOrderDate}\n`
        : "";

    return [
        `Hi ${customerName || "there"},`,
        "",
        "Thank you for choosing Edible @ Sugar Land!",
         "", 
        "How was your experience with your recent order?",
        "",
        orderLine + dateLine,
        `Great! Leave a review: ${positiveUrl}`,
        `Needs Work (Tell us a little more): ${negativeUrl}`,
        "",
        "Edible Store Team | 16126 Southwest Fwy Ste 170, Sugar Land, TX 77479",
    ]
        .filter(Boolean)
        .join("\n");
}

export function buildReviewEmailHtml({
    customerName,
    orderNo,
    orderDate,
    positiveUrl,
    negativeUrl,
}: ReviewEmailParams): string {
    const formattedOrderDate = formatOrderDate(orderDate);
    const hasOrderDetails = Boolean(orderNo || formattedOrderDate);

    const orderDetailsBlock = hasOrderDetails
        ? `
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin: 16px 0 24px 0; font-size: 13px; color: #334155;">
        <div style="font-weight: 600; color: #0f172a; margin-bottom: 6px;">Order Verification</div>
        ${
            orderNo
                ? `<div style="margin-bottom: 4px;">
                 Order Number: 
                 <a href="${ORDER_TRACKER_URL}" target="_blank" rel="noopener noreferrer" style="color: #15803d; font-weight: 600; text-decoration: underline;">
                   ${orderNo}
                 </a>
                 <span style="color: #64748b; font-size: 12px;"> (View order details &amp; status on edible.com)</span>
               </div>`
                : ""
        }
        ${
            formattedOrderDate
                ? `<div>Order Date: <strong style="color: #0f172a;">${formattedOrderDate}</strong></div>`
                : ""
        }
      </div>
    `
        : "";

    return `
    <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; color: #1e293b;">
      <h2 style="margin-top: 0; color: #0f172a;">Hi ${customerName || "there"},</h2>
      <p style="line-height: 1.5;">
        Thank you for choosing <strong>Edible @ Sugar Land</strong>! How was your experience with your recent order?
      </p>

      ${orderDetailsBlock}

      <div style="margin: 28px 0;">
        <a href="${positiveUrl}" style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin-right: 12px; margin-bottom: 8px;">
          Great!
        </a>
        <a href="${negativeUrl}" style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin-bottom: 8px;">
          Needs Work
        </a>
      </div>

      <p style="color: #64748b; font-size: 12px; line-height: 1.4;">
        Click a button above to share your feedback in seconds. You can verify your order anytime by clicking your order number above.
      </p>

      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0 12px 0;" />
      <p style="color: #94a3b8; font-size: 11px; line-height: 1.4; margin: 0;">
        Edible @ Sugar Land Store #233 &bull; 16126 Southwest Fwy Ste 170, Sugar Land, TX 77479<br />
        Sent regarding your recent order with Edible @ Sugar Land.
      </p>
    </div>
  `;
}
