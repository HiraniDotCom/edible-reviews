"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { formatOrderDate } from "@/app/lib/emailTemplate";

interface ParsedClient {
    customerName: string;
    email: string;
    phone: string;
    orderNo: string;
    orderDate: string;
    isValid: boolean;
    reason?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Generic placeholder emails from POS exports that should not receive review requests
const BLOCKED_EMAILS = new Set(["confirmation@freshfruit.com"]);

function normalizeHeader(header: string): string {
    return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findHeaderRowIndex(rows: unknown[][]): number {
    for (let i = 0; i < Math.min(rows.length, 15); i++) {
        const row = rows[i];
        if (!Array.isArray(row)) continue;
        const normalizedCells = row.map((cell) =>
            normalizeHeader(String(cell ?? "")),
        );
        const hasEmail = normalizedCells.some((c) => c.includes("email"));
        const hasNameOrPhone = normalizedCells.some(
            (c) =>
                c === "customer" ||
                c === "name" ||
                c === "customername" ||
                c.includes("phone"),
        );
        if (hasEmail && hasNameOrPhone) {
            return i;
        }
    }
    return 0;
}

function extractClientFromRow(row: Record<string, unknown>): ParsedClient {
    let customerName = "";
    let firstName = "";
    let lastName = "";
    let email = "";
    let phone = "";
    let orderNo = "";
    let orderDate = "";

    for (const [rawKey, rawValue] of Object.entries(row)) {
        const key = normalizeHeader(rawKey);
        const value = String(rawValue ?? "").trim();
        if (!value) continue;

        if (!email && (key.includes("email") || key === "mail")) {
            email = value;
        } else if (
            !firstName &&
            (key === "firstname" ||
                key === "fname" ||
                key === "customerfirstname" ||
                key === "recipientfirstname")
        ) {
            firstName = value;
        } else if (
            !lastName &&
            (key === "lastname" ||
                key === "lname" ||
                key === "surname" ||
                key === "customerlastname" ||
                key === "recipientlastname")
        ) {
            lastName = value;
        } else if (
            !customerName &&
            (key === "customer" ||
                key === "name" ||
                key === "customername" ||
                key === "clientname" ||
                key === "fullname" ||
                key === "recipient" ||
                key === "recipientname")
        ) {
            customerName = value;
        } else if (
            !phone &&
            (key.includes("phone") ||
                key.includes("mobile") ||
                key.includes("cell") ||
                key.includes("tel"))
        ) {
            phone = value;
        } else if (
            !orderNo &&
            (key === "orderno" ||
                key === "ordernumber" ||
                key === "order" ||
                key === "orderid")
        ) {
            orderNo = value;
        } else if (
            !orderDate &&
            (key === "orderdate" || key === "date" || key === "purchasedate")
        ) {
            orderDate = formatOrderDate(rawValue);
        }
    }

    if (!customerName && (firstName || lastName)) {
        customerName = [firstName, lastName].filter(Boolean).join(" ");
    }

    if (!email) {
        for (const rawValue of Object.values(row)) {
            const val = String(rawValue ?? "").trim();
            if (EMAIL_REGEX.test(val)) {
                email = val;
                break;
            }
        }
    }

    const lowerEmail = email.toLowerCase();
    let valid = EMAIL_REGEX.test(lowerEmail);
    let skipReason: string | undefined;

    if (!lowerEmail) {
        valid = false;
        skipReason = "Missing email";
    } else if (!valid) {
        skipReason = "Invalid email";
    } else if (BLOCKED_EMAILS.has(lowerEmail)) {
        valid = false;
        skipReason = "Placeholder email";
    }

    return {
        customerName,
        email,
        phone,
        orderNo,
        orderDate,
        isValid: valid,
        reason: skipReason,
    };
}

export default function HomePage() {
    const [mode, setMode] = useState<"single" | "bulk">("single");

    // Single send state
    const [customerName, setCustomerName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // Bulk upload state
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [fileName, setFileName] = useState<string>("");
    const [parsedClients, setParsedClients] = useState<ParsedClient[]>([]);
    const [bulkLoading, setBulkLoading] = useState(false);
    const [bulkResult, setBulkResult] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);
    async function handleSingleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setStatusMessage(null);

        try {
            const res = await fetch("/api/send-review-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customerName, email, phone }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to send email");
            }

            setStatusMessage({
                type: "success",
                text: `Review request sent to ${email}!`,
            });
            setCustomerName("");
            setEmail("");
            setPhone("");
        } catch (err) {
            setStatusMessage({
                type: "error",
                text:
                    err instanceof Error
                        ? err.message
                        : "Something went wrong sending the email.",
            });
        } finally {
            setLoading(false);
        }
    }

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        setBulkResult(null);

        if (!file) {
            setFileName("");
            setParsedClients([]);
            return;
        }

        setFileName(file.name);

        try {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: "array" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];

            const rawGrid = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
                header: 1,
                defval: "",
            });
            const headerRowIndex = findHeaderRowIndex(rawGrid);

            const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
                worksheet,
                { range: headerRowIndex, defval: "", raw: true },
            );

            const seenEmails = new Set<string>();
            const clients = rows
                .map((row) => {
                    const parsed = extractClientFromRow(row);
                    const lowerEmail = parsed.email.toLowerCase();
                    if (parsed.isValid && seenEmails.has(lowerEmail)) {
                        return {
                            ...parsed,
                            isValid: false,
                            reason: "Duplicate email",
                        };
                    }
                    if (parsed.isValid) {
                        seenEmails.add(lowerEmail);
                    }
                    return parsed;
                })
                .filter((c) => c.customerName || c.email || c.phone);

            setParsedClients(clients);
        } catch (err) {
            console.error("Failed to parse file:", err);
            setParsedClients([]);
            setBulkResult({
                type: "error",
                text: "Could not read file. Please upload a valid .csv, .xlsx, or .xls file.",
            });
        }
    }

    async function handleBulkSend() {
        const validList = parsedClients.filter((c) => c.isValid);
        if (validList.length === 0) return;

        setBulkLoading(true);
        setBulkResult(null);

        try {
            const res = await fetch("/api/send-bulk-review-requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ recipients: validList }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Bulk send failed");
            }

            setBulkResult({
                type: "success",
                text: `Sent ${data.sentCount} review request${data.sentCount === 1 ? "" : "s"} successfully!${
                    data.skippedCount > 0
                        ? ` (${data.skippedCount} duplicate/invalid skipped)`
                        : ""
                }`,
            });
            setParsedClients([]);
            setFileName("");
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (err) {
            setBulkResult({
                type: "error",
                text:
                    err instanceof Error
                        ? err.message
                        : "Failed to send bulk emails.",
            });
        } finally {
            setBulkLoading(false);
        }
    }

    const validCount = parsedClients.filter((c) => c.isValid).length;
    const invalidCount = parsedClients.length - validCount;

    return (
        <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Send Review Request
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Edible Arrangements Sugar Land — Customer Feedback
                            Dispatcher
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="text-sm font-medium text-green-700 hover:text-green-800 underline"
                    >
                        Admin Dashboard →
                    </Link>
                </div>

                <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
                    <button
                        type="button"
                        onClick={() => setMode("single")}
                        className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
                            mode === "single"
                                ? "bg-white text-gray-900 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Single Client
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("bulk")}
                        className={`flex-1 py-2 text-sm font-semibold rounded-md transition ${
                            mode === "bulk"
                                ? "bg-white text-gray-900 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Bulk Upload (.CSV / Excel)
                    </button>
                </div>
                {mode === "single" ? (
                    <form onSubmit={handleSingleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Customer Name
                            </label>
                            <input
                                type="text"
                                value={customerName}
                                onChange={(e) =>
                                    setCustomerName(e.target.value)
                                }
                                placeholder="Jane Doe"
                                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Customer Email *
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="jane@example.com"
                                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number (Optional)
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="(281) 555-0199"
                                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                        </div>

                        {statusMessage && (
                            <div
                                className={`rounded-lg p-3 text-sm ${
                                    statusMessage.type === "success"
                                        ? "bg-green-50 text-green-800 border border-green-200"
                                        : "bg-red-50 text-red-800 border border-red-200"
                                }`}
                            >
                                {statusMessage.text}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold py-2.5 px-4 rounded-lg transition cursor-pointer"
                        >
                            {loading ? "Sending..." : "Send Review Request"}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-green-500 transition">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv,.xlsx,.xls"
                                onChange={handleFileChange}
                                id="bulk-file-upload"
                                className="hidden"
                            />{" "}
                            <label
                                htmlFor="bulk-file-upload"
                                className="cursor-pointer flex flex-col items-center"
                            >
                                <span className="text-sm font-semibold text-green-700 hover:text-green-800">
                                    {fileName
                                        ? `Selected: ${fileName}`
                                        : "Click to upload a .CSV or Excel (.xlsx / .xls) file"}
                                </span>
                                <span className="text-xs text-gray-500 mt-1">
                                    Supports POS exports (#, Order No, Customer,
                                    Phone, Email, Order Date)
                                </span>
                            </label>
                        </div>

                        {parsedClients.length > 0 && (
                            <div className="border border-gray-200 rounded-xl overflow-hidden">
                                <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-gray-700">
                                        Preview ({validCount} valid
                                        {invalidCount > 0
                                            ? `, ${invalidCount} skipped`
                                            : ""}
                                        )
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setParsedClients([]);
                                            setFileName("");
                                            if (fileInputRef.current) {
                                                fileInputRef.current.value = "";
                                            }
                                        }}
                                        className="text-xs text-gray-500 hover:text-red-600 underline cursor-pointer"
                                    >
                                        Clear file
                                    </button>
                                </div>

                                <div className="max-h-60 overflow-x-auto overflow-y-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-200 sticky top-0">
                                            <tr>
                                                <th className="py-2 px-3">
                                                    Customer
                                                </th>
                                                <th className="py-2 px-3">
                                                    Email
                                                </th>
                                                <th className="py-2 px-3">
                                                    Phone
                                                </th>
                                                <th className="py-2 px-3">
                                                    Order #
                                                </th>
                                                <th className="py-2 px-3">
                                                    Order Date
                                                </th>
                                                <th className="py-2 px-3">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {parsedClients.map(
                                                (client, idx) => (
                                                    <tr
                                                        key={idx}
                                                        className={
                                                            client.isValid
                                                                ? "bg-white"
                                                                : "bg-red-50/60 text-red-700"
                                                        }
                                                    >
                                                        <td className="py-2 px-3 font-medium whitespace-nowrap">
                                                            {client.customerName ||
                                                                "—"}
                                                        </td>
                                                        <td className="py-2 px-3 whitespace-nowrap">
                                                            {client.email ||
                                                                "—"}
                                                        </td>
                                                        <td className="py-2 px-3 whitespace-nowrap">
                                                            {client.phone ||
                                                                "—"}
                                                        </td>
                                                        <td className="py-2 px-3 font-mono whitespace-nowrap">
                                                            {client.orderNo ||
                                                                "—"}
                                                        </td>
                                                        <td className="py-2 px-3 whitespace-nowrap">
                                                            {client.orderDate ||
                                                                "—"}
                                                        </td>
                                                        <td className="py-2 px-3 whitespace-nowrap">
                                                            {client.isValid ? (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">
                                                                    Ready
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-100 text-red-800">
                                                                    {client.reason ||
                                                                        "Skipped"}
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {bulkResult && (
                            <div
                                className={`rounded-lg p-3 text-sm ${
                                    bulkResult.type === "success"
                                        ? "bg-green-50 text-green-800 border border-green-200"
                                        : "bg-red-50 text-red-800 border border-red-200"
                                }`}
                            >
                                {bulkResult.text}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleBulkSend}
                            disabled={bulkLoading || validCount === 0}
                            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 rounded-lg transition cursor-pointer"
                        >
                            {bulkLoading
                                ? `Sending ${validCount} emails...`
                                : `Send Review Requests (${validCount})`}
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}
