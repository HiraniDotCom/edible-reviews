"use client";

import { useState } from "react";
import { formatOrderDate } from "@/app/lib/emailTemplate";

const ORDER_TRACKER_URL = "https://account.ediblearrangements.com";

export interface ReviewRequestRecord {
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

type FilterType = "all" | "positive" | "negative" | "pending";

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

export default function AdminRequestsView({
    requests,
}: {
    requests: ReviewRequestRecord[];
}) {
    const [activeFilter, setActiveFilter] = useState<FilterType>("all");

    const totalSent = requests.length;
    const positiveCount = requests.filter((r) => r.rating === "positive").length;
    const negativeCount = requests.filter((r) => r.rating === "negative").length;
    const pendingCount = requests.filter((r) => !r.rating).length;

    const filteredRequests = requests.filter((req) => {
        if (activeFilter === "positive") return req.rating === "positive";
        if (activeFilter === "negative") return req.rating === "negative";
        if (activeFilter === "pending") return !req.rating;
        return true;
    });

    const filterLabels: Record<FilterType, string> = {
        all: "All Sent Requests",
        positive: "👍 Great Responders",
        negative: "👎 Needs Work (Service Recovery)",
        pending: "⏳ Awaiting Click",
    };

    return (
        <div>
            {/* Clickable Summary Filter Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <button
                    type="button"
                    onClick={() => setActiveFilter("all")}
                    className={`text-left p-5 rounded-lg border transition cursor-pointer ${
                        activeFilter === "all"
                            ? "bg-white border-gray-900 ring-2 ring-gray-900/10 shadow-sm"
                            : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                    }`}
                >
                    <p className="text-xs font-medium text-gray-500 uppercase">
                        Total Sent
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                        {totalSent}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setActiveFilter(
                            activeFilter === "positive" ? "all" : "positive",
                        )
                    }
                    className={`text-left p-5 rounded-lg border transition cursor-pointer ${
                        activeFilter === "positive"
                            ? "bg-green-50/50 border-green-600 ring-2 ring-green-600/15 shadow-sm"
                            : "bg-white border-gray-200 hover:border-green-300 shadow-sm"
                    }`}
                >
                    <p className="text-xs font-medium text-gray-500 uppercase">
                        Positive (Google)
                    </p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                        {positiveCount}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setActiveFilter(
                            activeFilter === "negative" ? "all" : "negative",
                        )
                    }
                    className={`text-left p-5 rounded-lg border transition cursor-pointer ${
                        activeFilter === "negative"
                            ? "bg-red-50/50 border-red-600 ring-2 ring-red-600/15 shadow-sm"
                            : "bg-white border-gray-200 hover:border-red-300 shadow-sm"
                    }`}
                >
                    <p className="text-xs font-medium text-gray-500 uppercase">
                        Needs Work
                    </p>
                    <p className="text-2xl font-bold text-red-600 mt-1">
                        {negativeCount}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setActiveFilter(
                            activeFilter === "pending" ? "all" : "pending",
                        )
                    }
                    className={`text-left p-5 rounded-lg border transition cursor-pointer ${
                        activeFilter === "pending"
                            ? "bg-amber-50/50 border-amber-500 ring-2 ring-amber-500/15 shadow-sm"
                            : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"
                    }`}
                >
                    <p className="text-xs font-medium text-gray-500 uppercase">
                        Awaiting Click
                    </p>
                    <p className="text-2xl font-bold text-gray-700 mt-1">
                        {pendingCount}
                    </p>
                </button>
            </div>

            {/* Active Filter Indicator Bar */}
            <div className="flex items-center justify-between mb-3 px-1">
                <p className="text-sm font-medium text-gray-700">
                    Showing:{" "}
                    <span className="font-semibold text-gray-900">
                        {filterLabels[activeFilter]}
                    </span>{" "}
                    <span className="text-gray-500">
                        ({filteredRequests.length})
                    </span>
                </p>
                {activeFilter !== "all" && (
                    <button
                        type="button"
                        onClick={() => setActiveFilter("all")}
                        className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                    >
                        Reset filter
                    </button>
                )}
            </div>

            {/* Filtered Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {filteredRequests.length === 0 ? (
                    <div className="p-10 text-center text-gray-500 text-sm">
                        No requests match the selected filter.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    <th className="py-3.5 px-4">Customer</th>
                                    <th className="py-3.5 px-4">Phone</th>
                                    <th className="py-3.5 px-4">
                                        Order Details
                                    </th>
                                    <th className="py-3.5 px-4">Email</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4">Feedback</th>
                                    <th className="py-3.5 px-4">Sent</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                                {filteredRequests.map((req) => (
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
                                                <a href={ORDER_TRACKER_URL} target="_blank" rel="noopener noreferrer" className="font-mono text-xs font-semibold text-green-700 hover:underline block">
                                                    {req.orderNo}
                                                </a>
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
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
                                            ) : req.rating === "negative" ? (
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
                                                <p className="whitespace-pre-wrap">{req.feedback}</p>
                                            ) : (
                                                <span className="text-gray-400">—</span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                                            {formatDate(req.createdAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
