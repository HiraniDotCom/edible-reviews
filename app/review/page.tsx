import { redirect } from "next/navigation";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import NegativeFeedbackForm from "@/app/review/NegFeedbackForm";

interface ReviewPageProps {
    searchParams: Promise<{ token?: string; rating?: string }>;
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
    const { token, rating } = await searchParams;

    if (!token || !rating) {
        return <div className="p-8 text-center">Invalid review link.</div>;
    }

    const db = getAdminDb();
    const docRef = db.collection("reviewRequests").doc(token);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
        return <div className="p-8 text-center">Review request not found.</div>;
    }

    await docRef.update({
        rating,
        clickedAt: new Date().toISOString(),
    });

    if (rating === "positive") {
        const googleReviewUrl =
            process.env.GOOGLE_REVIEW_URL ||
            "https://www.google.com/searchviewer/10?svid=CAwS7QEKBmxjbF9wdhKfAQoDcHZxEpcBTWtoRFFVRlJRVk5KVkVOUWNYZDRObGRuZVZwblJFWlNkV0poWjFWa2JtOUZTbEJUWjBkUFFVWmhSbmRuUWtWb1RVa3Rja1JJY0dGRVNtMUJUVlpITlhSeFFsSXlaV2RSYXprNkpUQjRPRFkwTUdVMk9UVTRNVE5pWVRVME9Ub3dlR05rWkRsaU56aGtaalE0TXpKbE56TRIjCgFxEh5FZGlibGUgQXJyYW5nZW1lbnRzIFN1Z2FyIExhbmQaHHBsYWNlLXZpZXdlci1hc3luYy1jb250YWluZXIYCg";
        redirect(googleReviewUrl);
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <NegativeFeedbackForm token={token} />
        </main>
    );
}
