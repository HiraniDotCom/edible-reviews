import Link from "next/link";
import { getAdminDb } from "@/app/lib/firebaseAdmin";

export const dynamic = "force-dynamic";

export interface ReviewRequest {
    id: string;
    email: string;
    customerName: string;
    status: "sent" | "feedback_submitted" | string;
    rating: "positive" | "negative" | null;
    feedback: string | null;
    createdAt: string;
    clickedAt?: string;
}

async function getReviewRequests(): Promise<ReviewRequest[]> {
    const db = getAdminDb();
    const snapshot = await db
        .collection("reviewRequests")
        .orderBy("createdAt", "desc")
        .get();

    return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            email: data.email || "",
            customerName: data.customerName || "",
            status: data.status || "sent",
            rating: data.rating || null,
            feedback: data.feedback || null,
            createdAt: data.createdAt || "",
            clickedAt: data.clickedAt || undefined,
        };
    });
}

function formatDate(isoString?: string) {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

export default async function AdminDashboardPage() {
    const requests = await getReviewRequests();

    const totalSent = requests.length;
    const positiveCount = requests.filter(
        (r) => r.rating === "positive",
    ).length;
    const negativeCount = requests.filter(
        (r) => r.rating === "negative",
    ).length;
    const pendingCount = requests.filter((r) => !r.rating).length;

    return (
        <main className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Review Requests &amp; Feedback
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            Edible Arrangements Sugar Land (Store #233)
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center bg-green-600 text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-green-700 transition"
                    >
                        + Send New Request
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Total Sent
                        </p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {totalSent}
                        </p>
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Positive (Google)
                        </p>
                        <p className="text-2xl font-bold text-green-600 mt-1">
                            {positiveCount}
                        </p>
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Needs Work
                        </p>
                        <p className="text-2xl font-bold text-red-600 mt-1">
                            {negativeCount}
                        </p>
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Awaiting Click
                        </p>
                        <p className="text-2xl font-bold text-gray-700 mt-1">
                            {pendingCount}
                        </p>
                    </div>
                </div>

                {/* Requests Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    {requests.length === 0 ? (
                        <div className="p-10 text-center text-gray-500 text-sm">
                            No review requests sent yet. Click &ldquo;+ Send New
                            Request&rdquo; to send your first email.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        <th className="py-3.5 px-4">
                                            Customer
                                        </th>
                                        <th className="py-3.5 px-4">
                                            Sent Date
                                        </th>
                                        <th className="py-3.5 px-4">
                                            Response
                                        </th>
                                        <th className="py-3.5 px-4">
                                            Private Feedback
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 text-sm">
                                    {requests.map((req) => (
                                        <tr
                                            key={req.id}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="py-4 px-4">
                                                <div className="font-medium text-gray-900">
                                                    {req.customerName ||
                                                        "Customer"}
                                                </div>
                                                <div className="text-gray-500 text-xs">
                                                    {req.email}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-gray-600 whitespace-nowrap">
                                                {formatDate(req.createdAt)}
                                            </td>
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                {req.rating === "positive" && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        👍 Great (Sent to
                                                        Google)
                                                    </span>
                                                )}
                                                {req.rating === "negative" && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        👎 Needs Work
                                                    </span>
                                                )}
                                                {!req.rating && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                                        ⏳ Awaiting Click
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-gray-700 max-w-md">
                                                {req.feedback ? (
                                                    <p className="bg-red-50 border border-red-100 rounded p-2.5 text-gray-800 text-xs leading-relaxed">
                                                        {req.feedback}
                                                    </p>
                                                ) : req.rating ===
                                                  "negative" ? (
                                                    <span className="text-xs italic text-gray-400">
                                                        Clicked &ldquo;Needs
                                                        Work&rdquo; — no comment
                                                        submitted
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
