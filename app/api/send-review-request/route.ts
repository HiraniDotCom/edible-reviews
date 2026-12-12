import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import {
    buildReviewEmailHtml,
    buildReviewEmailText,
} from "@/app/lib/emailTemplate";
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

        const { email, customerName, phone, orderNo, orderDate } =
            await request.json();

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 },
            );
        }

        const cleanEmail = email.trim().toLowerCase();
        if (cleanEmail === "confirmation@freshfruit.com") {
            return NextResponse.json(
                {
                    error: "Placeholder email confirmation@freshfruit.com is blocked.",
                },
                { status: 400 },
            );
        }

        const cleanName = (customerName || "").trim();
        const cleanPhone = (phone || "").trim();
        const cleanOrderNo = (orderNo || "").trim();
        const cleanOrderDate = (orderDate || "").trim();

        const token = crypto.randomBytes(16).toString("hex");
        const baseUrl =
            process.env.NEXT_PUBLIC_BASE_URL || "https://edible233reviews.com";

        await db.collection("reviewRequests").doc(token).set({
            email: cleanEmail,
            customerName: cleanName,
            phone: cleanPhone,
            orderNo: cleanOrderNo,
            orderDate: cleanOrderDate,
            status: "sent",
            rating: null,
            feedback: null,
            createdAt: new Date().toISOString(),
        });

        const positiveUrl = `${baseUrl}/review?token=${token}&rating=positive`;
        const negativeUrl = `${baseUrl}/review?token=${token}&rating=negative`;
        const subjectOrderPart = cleanOrderNo ? ` (#${cleanOrderNo})` : "";

        const { data, error } = await resend.emails.send({
            from: "Edible Arrangements Sugar Land <reviews@edible233reviews.com>",
            replyTo: "edible.reviews@gmail.com",
            to: cleanEmail,
            subject: `Quick question about your Edible Arrangements order${subjectOrderPart}`,
            html: buildReviewEmailHtml({
                customerName: cleanName,
                orderNo: cleanOrderNo,
                orderDate: cleanOrderDate,
                positiveUrl,
                negativeUrl,
            }),
            text: buildReviewEmailText({
                customerName: cleanName,
                orderNo: cleanOrderNo,
                orderDate: cleanOrderDate,
                positiveUrl,
                negativeUrl,
            }),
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
