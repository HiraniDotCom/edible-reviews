import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAdminDb } from "@/app/lib/firebaseAdmin";

/**
 * Computes tomorrow at 10:00 AM in America/Chicago (Sugar Land, TX)
 * and returns an ISO 8601 UTC timestamp for Resend's scheduledAt parameter.
 */
function getNextDay10AmChicagoIso(): string {
    const now = new Date();

    // Get tomorrow's calendar date in America/Chicago
    const chicagoTodayStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Chicago",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(now);

    const [year, month, day] = chicagoTodayStr.split("-").map(Number);
    const tomorrowUtcMidnight = new Date(Date.UTC(year, month - 1, day + 1));
    const targetYear = tomorrowUtcMidnight.getUTCFullYear();
    const targetMonth = tomorrowUtcMidnight.getUTCMonth() + 1;
    const targetDay = tomorrowUtcMidnight.getUTCDate();

    // Determine CST (-06:00) vs CDT (-05:00) offset at 10:00 AM on the target date
    const probe = new Date(
        Date.UTC(targetYear, targetMonth - 1, targetDay, 16, 0, 0),
    );
    const tzName =
        new Intl.DateTimeFormat("en-US", {
            timeZone: "America/Chicago",
            timeZoneName: "short",
        })
            .formatToParts(probe)
            .find((part) => part.type === "timeZoneName")?.value || "CST";

    const offsetHours = tzName === "CDT" ? 5 : 6;
    const scheduledUtc = new Date(
        Date.UTC(
            targetYear,
            targetMonth - 1,
            targetDay,
            10 + offsetHours,
            0,
            0,
        ),
    );

    return scheduledUtc.toISOString();
}

/**
 * Builds a tailored, empathetic recovery message based on the guest's feedback.
 */
function buildEmpatheticRecoveryContent(feedback: string): {
    acknowledgment: string;
    actionPromise: string;
} {
    const text = feedback.toLowerCase();

    if (
        text.includes("deliver") ||
        text.includes("late") ||
        text.includes("driver") ||
        text.includes("time") ||
        text.includes("door") ||
        text.includes("porch")
    ) {
        return {
            acknowledgment:
                "We know how important timely, careful delivery is—especially when you are celebrating a special moment—and we sincerely apologize that our delivery experience fell short of expectations.",
            actionPromise:
                "I am reviewing your delivery details with our Sugar Land dispatch team right away so we can make this right for you.",
        };
    }

    if (
        text.includes("fresh") ||
        text.includes("fruit") ||
        text.includes("melt") ||
        text.includes("rotten") ||
        text.includes("old") ||
        text.includes("stale") ||
        text.includes("chocolate") ||
        text.includes("quality") ||
        text.includes("taste")
    ) {
        return {
            acknowledgment:
                "Every arrangement is supposed to be crafted with peak-fresh fruit and premium chocolate, and we are truly sorry that the quality of your order did not meet our standards.",
            actionPromise:
                "Our freshness guarantee means everything to us, and I would love the opportunity to make this right for you.",
        };
    }

    if (
        text.includes("missing") ||
        text.includes("wrong") ||
        text.includes("forgot") ||
        text.includes("card") ||
        text.includes("balloon") ||
        text.includes("item")
    ) {
        return {
            acknowledgment:
                "We are so sorry that part of your order or gift message was missing or incorrect—those finishing touches are what make a gift memorable.",
            actionPromise:
                "I have flagged your order with our preparation team and want to personally ensure we resolve this for you immediately.",
        };
    }

    if (
        text.includes("rude") ||
        text.includes("staff") ||
        text.includes("service") ||
        text.includes("phone") ||
        text.includes("employee") ||
        text.includes("attitude")
    ) {
        return {
            acknowledgment:
                "You deserve warm, attentive hospitality every time you interact with our store, and I sincerely apologize that our team did not provide that experience.",
            actionPromise:
                "I am addressing your feedback directly with our Sugar Land staff and would appreciate the chance to restore your confidence in us.",
        };
    }

    return {
        acknowledgment:
            "Thank you for taking the time to share what happened. We hold ourselves to a high standard for every guest in Sugar Land, and we are genuinely sorry that your experience fell short.",
        actionPromise:
            "I am personally reviewing your comments with our team and would welcome the chance to make things right.",
    };
}

export async function POST(request: Request) {
    try {
        const { token, feedback } = await request.json();
        const db = getAdminDb();

        if (!token || !feedback) {
            return NextResponse.json(
                { error: "Token and feedback are required" },
                { status: 400 },
            );
        }

        const docRef = db.collection("reviewRequests").doc(token);
        const docSnap = await docRef.get();

        const nowIso = new Date().toISOString();
        await docRef.update({
            feedback,
            status: "feedback_submitted",
            updatedAt: nowIso,
        });

        // Schedule next-day 10:00 AM America/Chicago empathetic auto-response
        const record = docSnap.exists ? docSnap.data() : null;
        const customerEmail = String(record?.email || "").trim();
        const customerName = String(record?.customerName || "").trim();
        const firstName = customerName.split(" ")[0] || "Valued Guest";
        const orderNo = String(record?.orderNo || "").trim();

        if (customerEmail && process.env.RESEND_API_KEY) {
            try {
                const resend = new Resend(process.env.RESEND_API_KEY);
                const scheduledAt = getNextDay10AmChicagoIso();
                const { acknowledgment, actionPromise } =
                    buildEmpatheticRecoveryContent(String(feedback));

                const fromEmail =
                    process.env.RESEND_FROM_EMAIL ||
                    "Edible Arrangements Sugar Land <reviews@edible233reviews.com>";
                const logoSrc = "https://edible233reviews.com/Edible-Logo.png";

                const subject = orderNo
                    ? `Following up on your Edible @ Sugar Land Order #${orderNo}`
                    : `Following up on your recent Edible @ Sugar Land visit`;

                const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #FAF8F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #252525;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF8F6; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 540px; background-color: #ffffff; border: 1px solid #ece7e2; border-radius: 16px; overflow: hidden;">
          <tr>
            <td style="height: 6px; background-color: #E10700; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding: 22px 28px 16px 28px; border-bottom: 1px solid #f2ede8;">
              <img
                src="${logoSrc}"
                alt="Edible Arrangements"
                height="34"
                style="display: block; height: 34px; width: auto; border: 0;"
              />
              <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #595959; margin-top: 8px;">
                Sugar Land, TX &bull; Store #233
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding: 26px 28px 24px 28px; font-size: 15px; line-height: 1.65; color: #3f3f46;">
              <p style="margin: 0 0 14px 0; color: #252525; font-weight: 700; font-size: 17px;">
                Hi ${firstName},
              </p>
              <p style="margin: 0 0 14px 0;">
                Thank you for sharing your honest feedback with us${
                    orderNo
                        ? ` regarding <strong>Order #${orderNo}</strong>`
                        : ""
                }. ${acknowledgment}
              </p>
              <p style="margin: 0 0 18px 0;">
                ${actionPromise}
              </p>
              <p style="margin: 0 0 20px 0;">
                Please reply directly to this email or call our Sugar Land store at
                <a href="tel:+12813130089" style="color: #E10700; font-weight: 700; text-decoration: none;">(281) 313-0089</a>
                so we can take care of you right away.
              </p>
              <p style="margin: 0; color: #252525;">
                Warm regards,<br />
                <strong>Store Management Team</strong><br />
                <span style="font-size: 13px; color: #595959;">Edible Arrangements® Sugar Land (#233)</span>
              </p>
            </td>
          </tr>

          <tr>
            <td style="background-color: #FAF8F6; border-top: 1px solid #ece7e2; padding: 16px 28px; text-align: center; font-size: 11px; color: #595959; line-height: 1.5;">
              <strong>Edible @ Sugar Land Store #233</strong> &bull; 16126 Southwest Fwy Ste 170, Sugar Land, TX 77479
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

                const text = `Hi ${firstName},

Thank you for sharing your honest feedback with us${
                    orderNo ? ` regarding Order #${orderNo}` : ""
                }. ${acknowledgment}

${actionPromise}

Please reply directly to this email or call our Sugar Land store at (281) 313-0089 so we can take care of you right away.

Warm regards,
Store Management Team
Edible Arrangements Sugar Land (#233)
16126 Southwest Fwy Ste 170, Sugar Land, TX 77479`;

                const { data: emailData, error: emailError } =
                    await resend.emails.send({
                        from: fromEmail,
                        to: customerEmail,
                        replyTo: "edible.reviews@gmail.com",
                        subject,
                        html,
                        text,
                        scheduledAt,
                    });
                if (!emailError && emailData?.id) {
                    await docRef.update({
                        autoReplyScheduledFor: scheduledAt,
                        autoReplyEmailId: emailData.id,
                    });
                } else if (emailError) {
                    console.error("Failed to schedule auto-reply:", emailError);
                }
            } catch (scheduleErr) {
                console.error("Auto-reply scheduling exception:", scheduleErr);
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error saving feedback:", error);
        return NextResponse.json(
            { error: "Failed to save feedback" },
            { status: 500 },
        );
    }
}
