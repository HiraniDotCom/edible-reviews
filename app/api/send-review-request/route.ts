import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import crypto from "crypto";

export async function POST(request: Request) {
    try {
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            console.error("RESEND_API_KEY is missing in environment variables");
            return NextResponse.json(
                { error: "Email service is not configured" },
                { status: 500 },
            );
        }

        const resend = new Resend(apiKey);
        const db = getAdminDb();

        const { email, customerName } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 },
            );
        }

        const token = crypto.randomBytes(16).toString("hex");
        const baseUrl =
            process.env.NEXT_PUBLIC_BASE_URL || "https://edible233reviews.com";

        await db
            .collection("reviewRequests")
            .doc(token)
            .set({
                email,
                customerName: customerName || "",
                status: "sent",
                rating: null,
                feedback: null,
                createdAt: new Date().toISOString(),
            });

        const positiveUrl = `${baseUrl}/review?token=${token}&rating=positive`;
        const negativeUrl = `${baseUrl}/review?token=${token}&rating=negative`;

        const { data, error } = await resend.emails.send({
            from: "Edible Arrangements Sugar Land <reviews@edible233reviews.com>",
            replyTo: "edible.reviews@gmail.com",
            to: email,
            subject: "Quick question about your recent order",
            html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2>Hi ${customerName || "there"},</h2>
          <p>Thank you for choosing Edible Arrangements Sugar Land! How was your experience with our service?</p>
          <div style="margin: 30px 0;">
            <a href="${positiveUrl}" style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-right: 12px;">
              👍 Great!
            </a>
            <a href="${negativeUrl}" style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              👎 Needs Work
            </a>
          </div>
          <p style="color: #666; font-size: 12px;">Click a button above to share your feedback in seconds.</p>
        </div>
      `,
        });

        if (error) {
            console.error("Resend API Error:", error);
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json({ success: true, token, resendId: data?.id });
    } catch (error) {
        console.error("Error sending review email:", error);
        return NextResponse.json(
            { error: "Failed to send email" },
            { status: 500 },
        );
    }
}
