"use client";

import { useState } from "react";

export default function NegativeFeedbackForm({ token }: { token: string }) {
    const [feedback, setFeedback] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const res = await fetch("/api/submit-feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, feedback }),
        });

        setLoading(false);
        if (res.ok) setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="edible-card max-w-md w-full p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center text-xl font-bold mx-auto mb-3">
                    ✓
                </div>
                <h2 className="text-xl font-extrabold text-[#252525] mb-2">
                    Thank You for Your Feedback
                </h2>
                <p className="text-sm text-[#595959] leading-relaxed">
                    We appreciate you letting us know. Our Sugar Land team will
                    review your comments right away.
                </p>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="edible-card max-w-md w-full p-6 sm:p-8"
        >
            <div className="mb-4">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#E10700] bg-[#FFF5F5] px-3 py-1 rounded-full mb-2">
                    Service Recovery • Store #233
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#252525] mb-1.5">
                    We&apos;re sorry we fell short
                </h2>
                <p className="text-[#595959] text-sm leading-relaxed">
                    Please tell us what went wrong with your order or experience
                    so we can make it right.
                </p>
            </div>

            <textarea
                required
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your feedback here..."
                className="w-full border border-[#dcd4cc] bg-[#FAF8F6] rounded-xl p-3.5 mb-5 text-sm text-[#252525] placeholder:text-gray-400 focus:bg-white focus:border-[#E10700] focus:outline-none transition"
            />

            <button
                type="submit"
                disabled={loading}
                className="edible-btn-primary w-full py-3 px-6 text-sm sm:text-base disabled:opacity-50 cursor-pointer"
            >
                {loading ? "Submitting..." : "Send Feedback"}
            </button>
        </form>
    );
}
