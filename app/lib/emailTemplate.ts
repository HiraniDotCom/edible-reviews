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
      <div style="background-color: #FAF8F6; border: 1px solid #ece7e2; border-radius: 12px; padding: 14px 16px; margin: 18px 0 24px 0; font-size: 13px; color: #595959;">
        <div style="font-weight: 800; font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #252525; margin-bottom: 6px;">Order Verification</div>
        ${
            orderNo
                ? `<div style="margin-bottom: 4px;">
                 Order Number: 
                 <a href="${ORDER_TRACKER_URL}" target="_blank" rel="noopener noreferrer" style="color: #E10700; font-weight: 700; text-decoration: underline;">
                   ${orderNo}
                 </a>
                 <span style="color: #737373; font-size: 12px;"> (View order details &amp; status on edible.com)</span>
               </div>`
                : ""
        }
        ${
            formattedOrderDate
                ? `<div>Order Date: <strong style="color: #252525;">${formattedOrderDate}</strong></div>`
                : ""
        }
      </div>
    `
        : "";

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Edible @ Sugar Land Feedback</title>
</head>
<body style="margin: 0; padding: 0; background-color: #FAF8F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #252525;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF8F6; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 540px; background-color: #ffffff; border: 1px solid #ece7e2; border-radius: 16px; overflow: hidden;">
          <!-- Edible Red Top Accent Bar -->
          <tr>
            <td style="height: 6px; background-color: #E10700; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Edible Brand Header -->
          <tr>
            <td style="padding: 22px 28px 16px 28px; border-bottom: 1px solid #f2ede8;">
              <div style="font-size: 26px; font-weight: 800; color: #E10700; letter-spacing: -0.5px; line-height: 1; text-transform: lowercase;">
                edible<span style="font-size: 11px; vertical-align: super;">&reg;</span>
              </div>
              <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #595959; margin-top: 4px;">
                Sugar Land, TX &bull; Store #233
              </div>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 26px 28px 24px 28px;">
              <h2 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 800; color: #252525;">Hi ${customerName || "there"},</h2>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #595959;">
                Thank you for choosing <strong style="color: #252525;">Edible @ Sugar Land</strong>! How was your experience with your recent order?
              </p>

              ${orderDetailsBlock}

              <div style="margin: 26px 0 20px 0;">
                <a href="${positiveUrl}" style="background-color: #E10700; color: #ffffff; padding: 13px 26px; text-decoration: none; border-radius: 9999px; font-size: 15px; font-weight: 700; display: inline-block; margin-right: 10px; margin-bottom: 8px;">
                  Great!
                </a>
                <a href="${negativeUrl}" style="background-color: #FFF5F5; color: #252525; border: 1px solid #ffd6d5; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-size: 14px; font-weight: 700; display: inline-block; margin-bottom: 8px;">
                  Needs Work
                </a>
              </div>

              <p style="color: #737373; font-size: 12px; line-height: 1.5; margin: 0;">
                Click a button above to share your feedback in seconds. You can verify your order anytime by clicking your order number above.
              </p>
            </td>
          </tr>

          <!-- Store Footer -->
          <tr>
            <td style="background-color: #FAF8F6; border-top: 1px solid #ece7e2; padding: 18px 28px; text-align: center; font-size: 11px; color: #595959; line-height: 1.5;">
              <strong style="color: #252525;">Edible @ Sugar Land Store #233</strong> &bull; 16126 Southwest Fwy Ste 170, Sugar Land, TX 77479<br />
              Sent regarding your recent order with Edible @ Sugar Land.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
