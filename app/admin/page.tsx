import Link from "next/link";
import { getAdminDb } from "@/app/lib/firebaseAdmin";
import AdminRequestsView, { type ReviewRequestRecord, } from "./AdminRequestsView";

export const dynamic = "force-dynamic";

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
                            Edible Arrangements Sugar Land — Review Requests &amp;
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

                <AdminRequestsView requests={requests} />
            </div>
        </main>
    );
}
