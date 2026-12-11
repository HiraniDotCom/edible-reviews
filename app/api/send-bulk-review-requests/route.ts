import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import crypto from "crypto";

interface BulkRecipient {
    customerName?: string;
    email: string;
    phone?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Generic placeholder emails from POS exports that should not receive review requests
const BLOCKED_EMAILS = new Set(["confirmation@freshfruit.com"]);

function buildEmailHtml(
    customerName: string,
    positiveUrl: string,
    negativeUrl: string,
) {
    return `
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
    `;
}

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

        const body = await request.json();
        const rawRecipients: BulkRecipient[] = Array.isArray(body.recipients)
            ? body.recipients
            : [];

        if (rawRecipients.length === 0) {
            return NextResponse.json(
                { error: "No recipients provided" },
                { status: 400 },
            );
        }

        // Deduplicate by email and filter invalid or placeholder addresses
        const seenEmails = new Set<string>();
        const validRecipients: {
            customerName: string;
            email: string;
            phone: string;
        }[] = [];
        let skippedCount = 0;

        for (const item of rawRecipients) {
            const email = (item.email || "").trim().toLowerCase();
            if (
                !email ||
                !EMAIL_REGEX.test(email) ||
                BLOCKED_EMAILS.has(email) ||
                seenEmails.has(email)
            ) {
                skippedCount++;
                continue;
            }
            seenEmails.add(email);
            validRecipients.push({
                customerName: (item.customerName || "").trim(),
                email,
                phone: (item.phone || "").trim(),
            });
        }

        if (validRecipients.length === 0) {
            return NextResponse.json(
                { error: "No valid unique email addresses found in upload" },
                { status: 400 },
            );
        }

        const resend = new Resend(apiKey);
        const db = getAdminDb();
        const baseUrl =
            process.env.NEXT_PUBLIC_BASE_URL || "https://edible233reviews.com";
        const fromAddress =
            process.env.RESEND_FROM_EMAIL ||
            "Edible Arrangements Sugar Land <reviews@edible233reviews.com>";

        const createdAt = new Date().toISOString();

        // Prepare tokens + Firestore documents
        const prepared = validRecipients.map((recipient) => {
            const token = crypto.randomBytes(16).toString("hex");
            const positiveUrl = `${baseUrl}/review?token=${token}&rating=positive`;
            const negativeUrl = `${baseUrl}/review?token=${token}&rating=negative`;

            return {
                token,
                recipient,
                emailPayload: {
                    from: fromAddress,
                    replyTo: "edible.reviews@gmail.com",
                    to: recipient.email,
                    subject: "Quick question about your recent order",
                    html: buildEmailHtml(
                        recipient.customerName,
                        positiveUrl,
                        negativeUrl,
                    ),
                },
            };
        });

        // Write records to Firestore in batches of 400 (Firestore max is 500)
        for (let i = 0; i < prepared.length; i += 400) {
            const chunk = prepared.slice(i, i + 400);
            const batch = db.batch();
            for (const item of chunk) {
                const docRef = db.collection("reviewRequests").doc(item.token);
                batch.set(docRef, {
                    email: item.recipient.email,
                    customerName: item.recipient.customerName,
                    phone: item.recipient.phone || null,
                    status: "sent",
                    rating: null,
                    feedback: null,
                    createdAt,
                });
            }
            await batch.commit();
        }

        // Send emails via Resend batch API in chunks of 100 (Resend batch limit)
        let sentCount = 0;
        let failedCount = 0;

        for (let i = 0; i < prepared.length; i += 100) {
            const chunk = prepared.slice(i, i + 100);
            const { data, error } = await resend.batch.send(
                chunk.map((item) => item.emailPayload),
            );

            if (error) {
                console.error("Resend Batch API Error:", error);
                failedCount += chunk.length;
            } else {
                sentCount += data?.data?.length ?? chunk.length;
            }
        }

        return NextResponse.json({
            success: true,
            sentCount,
            failedCount,
            skippedCount,
        });
    } catch (error) {
        console.error("Error sending bulk review emails:", error);
        return NextResponse.json(
            { error: "Failed to process bulk email request" },
            { status: 500 },
        );
    }
}
