import Link from "next/link";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import { formatOrderDate } from "@/app/lib/emailTemplate";

export const dynamic = "force-dynamic";

interface ReviewRequestRecord {
    id: string;
    email: string;
    customerName: string;
    phone?: string | null;
    orderNo?: string | null;
    orderDate?: string | null;
    status: string;
    rating: "positive" | "negative" | null;
    feedback: string | null;
    createdAt: string;
    clickedAt?: string;
    updatedAt?: string;
}

const ORDER_TRACKER_URL = "https://account.ediblearrangements.com";

function formatDate(isoString?: string) {
    if (!isoString) return "—";
    try {
        return new Date(isoString).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    } catch {
        return isoString;
    }
}

export default async function AdminDashboardPage() {
    const db = getAdminDb();
    const snapshot = await db
        .collection("reviewRequests")
        .orderBy("createdAt", "desc")
        .limit(250)
        .get();

    const requests: ReviewRequestRecord[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            email: data.email || "",
            customerName: data.customerName || "",
            phone: data.phone || null,
            orderNo: data.orderNo || null,
            orderDate: data.orderDate || null,
            status: data.status || "sent",
            rating: data.rating || null,
            feedback: data.feedback || null,
            createdAt: data.createdAt || "",
            clickedAt: data.clickedAt,
            updatedAt: data.updatedAt,
        };
    });

    const totalSent = requests.length;
    const positiveCount = requests.filter(
        (r) => r.rating === "positive",
    ).length;
    const negativeCount = requests.filter(
        (r) => r.rating === "negative",
    ).length;
    const awaitingCount = requests.filter((r) => !r.rating).length;

    return (
        <main className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Admin Feedback Dashboard
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Edible Arrangements Sugar Land — Review Requests &
                            Service Recovery Log
                        </p>
                    </div>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 transition"
                    >
                        + Send Review Requests
                    </Link>
                </div>

                {/* Metrics Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Total Sent
                        </p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {totalSent}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                        <p className="text-xs font-medium text-green-700 uppercase">
                            Positive (Google)
                        </p>
                        <p className="text-2xl font-bold text-green-700 mt-1">
                            {positiveCount}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                        <p className="text-xs font-medium text-red-700 uppercase">
                            Needs Work
                        </p>
                        <p className="text-2xl font-bold text-red-700 mt-1">
                            {negativeCount}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                        <p className="text-xs font-medium text-gray-500 uppercase">
                            Awaiting Click
                        </p>
                        <p className="text-2xl font-bold text-gray-700 mt-1">
                            {awaitingCount}
                        </p>
                    </div>
                </div>

                {/* Requests & Service Recovery Table */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600 text-xs uppercase border-b border-gray-200">
                                <tr>
                                    <th className="py-3.5 px-4">Customer</th>
                                    <th className="py-3.5 px-4">Phone</th>
                                    <th className="py-3.5 px-4">
                                        Order Details
                                    </th>
                                    <th className="py-3.5 px-4">Email</th>
                                    <th className="py-3.5 px-4">Response</th>
                                    <th className="py-3.5 px-4">
                                        Private Feedback
                                    </th>
                                    <th className="py-3.5 px-4">Sent At</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {requests.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-8 text-center text-gray-500"
                                        >
                                            No review requests sent yet.
                                        </td>
                                    </tr>
                                ) : (
                                    requests.map((req) => (
                                        <tr
                                            key={req.id}
                                            className={
                                                req.rating === "negative"
                                                    ? "bg-red-50/40"
                                                    : "hover:bg-gray-50/70"
                                            }
                                        >
                                            <td className="py-3.5 px-4 font-medium text-gray-900 whitespace-nowrap">
                                                {req.customerName || "—"}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {req.phone ? (
                                                    <a
                                                        href={`tel:${req.phone.replace(/[^+\d]/g, "")}`}
                                                        className="text-blue-700 hover:underline font-medium"
                                                    >
                                                        {req.phone}
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {req.orderNo ? (
                                                    <a
                                                        href={ORDER_TRACKER_URL}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-mono text-xs font-semibold text-green-700 hover:underline block"
                                                    >
                                                        {req.orderNo}
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-gray-400">
                                                        —
                                                    </span>
                                                )}
                                                {req.orderDate && (
                                                    <span className="text-xs text-gray-500 block mt-0.5">
                                                        {formatOrderDate(req.orderDate)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-gray-600">
                                                {req.email}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                {req.rating === "positive" ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        👍 Great
                                                    </span>
                                                ) : req.rating ===
                                                  "negative" ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        👎 Needs Work
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                                        Sent
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-gray-800 max-w-xs">
                                                {req.feedback ? (
                                                    <p className="whitespace-pre-wrap">
                                                        {req.feedback}
                                                    </p>
                                                ) : (
                                                    <span className="text-gray-400">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                                                {formatDate(req.createdAt)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}
