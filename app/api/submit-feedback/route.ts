import { NextResponse } from "next/server";
import { getAdminDb } from "@/app/lib/firebaseAdmin";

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

        await db.collection("reviewRequests").doc(token).update({
            feedback,
            status: "feedback_submitted",
            updatedAt: new Date().toISOString(),
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error saving feedback:", error);
        return NextResponse.json(
            { error: "Failed to save feedback" },
            { status: 500 },
        );
    }
}
