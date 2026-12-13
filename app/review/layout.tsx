import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import EdibleLogo from "@/app/components/EdibleLogo";
import "./review.css";

const plusJakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "Edible Arrangements® Sugar Land (#233) | Share Your Feedback",
    description:
        "Tell us about your experience with Edible Arrangements Store #233 in Sugar Land, TX.",
};

export default function ReviewLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div
            className={`${plusJakarta.className} min-h-screen flex flex-col bg-[#FAF8F6] text-[#252525]`}
        >
            {/* Signature Edible Red Top Accent Strip */}
            <div className="h-1.5 w-full bg-[#E10700]" />

            {/* Customer-Facing Edible Brand Header */}
            <header className="bg-white border-b border-[#ece7e2]">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <EdibleLogo subtitle="Sugar Land, TX • Store #233" />

                    <a
                        href="tel:+12813130500"
                        className="text-xs sm:text-sm font-bold text-[#E10700] hover:underline"
                    >
                        (281) 313-0500
                    </a>
                </div>
            </header>

            {/* Positive 6-Portal Selector or Negative Recovery Form */}
            <div className="flex-1 flex flex-col">{children}</div>

            {/* Customer-Facing Store Footer */}
            <footer className="bg-white border-t border-[#ece7e2] py-6 px-4 text-center text-xs text-[#595959]">
                <div className="max-w-3xl mx-auto space-y-1">
                    <p className="font-bold text-[#252525]">
                        Edible Arrangements® • Sugar Land Store #233
                    </p>
                    <p>16126 Southwest Fwy, Suite 170, Sugar Land, TX 77479</p>
                    <p className="text-[11px] text-gray-400 pt-1">
                        Crafted fresh daily with fruit, chocolate &amp; care.
                    </p>
                </div>
            </footer>
        </div>
    );
}
