import { getAdminDb } from "@/app/lib/firebaseAdmin";
import NegativeFeedbackForm from "@/app/review/NegFeedbackForm";

interface ReviewPageProps {
    searchParams: Promise<{ token?: string; rating?: string }>;
}

interface ReviewPortal {
    id: string;
    name: string;
    subtitle: string;
    url: string;
    accountNote: string;
    badge?: string;
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
    const { token, rating } = await searchParams;

    if (!token || !rating) {
        return (
            <main className="flex-1 flex items-center justify-center p-4">
                <div className="edible-card max-w-md w-full p-8 text-center">
                    <h1 className="text-xl font-bold text-[#252525] mb-2">
                        Invalid Review Link
                    </h1>
                    <p className="text-sm text-[#595959]">
                        Please use the review link sent to your email from
                        Edible Arrangements Sugar Land.
                    </p>
                </div>
            </main>
        );
    }

    const db = getAdminDb();
    const docRef = db.collection("reviewRequests").doc(token);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
        return (
            <main className="flex-1 flex items-center justify-center p-4">
                <div className="edible-card max-w-md w-full p-8 text-center">
                    <h1 className="text-xl font-bold text-[#252525] mb-2">
                        Review Request Not Found
                    </h1>
                    <p className="text-sm text-[#595959]">
                        This feedback link may have expired or is invalid.
                    </p>
                </div>
            </main>
        );
    }

    await docRef.update({
        rating,
        clickedAt: new Date().toISOString(),
    });

    if (rating === "positive") {
        const googleReviewUrl =
            process.env.GOOGLE_REVIEW_URL ||
            "https://www.google.com/searchviewer/10?svid=CAwS7QEKBmxjbF9wdhKfAQoDcHZxEpcBTWtoRFFVRlJRVk5KVkVOUWNYZDRObGRuZVZwblJFWlNkV0poWjFWa2JtOUZTbEJUWjBkUFFVWmhSbmRuUWtWb1RVa3Rja1JJY0dGRVNtMUJUVlpITlhSeFFsSXlaV2RSYXprNkpUQjRPRFkwTUdVMk9UVTRNVE5pWVRVME9Ub3dlR05rWkRsaU56aGtaalE0TXpKbE56TRIjCgFxEh5FZGlibGUgQXJyYW5nZW1lbnRzIFN1Z2FyIExhbmQaHHBsYWNlLXZpZXdlci1hc3luYy1jb250YWluZXIYCg";

        const reviewPortals: ReviewPortal[] = [
            {
                id: "google",
                name: "Google",
                subtitle: "Quickest option for most mobile & desktop users",
                url: googleReviewUrl,
                accountNote: "Requires a Google / Gmail account",
                badge: "Most Popular",
            },
            {
                id: "yelp",
                name: "Yelp",
                subtitle: "Share photos and detailed feedback",
                url: "https://www.yelp.com/biz/edible-arrangements-sugar-land-sugar-land-2?osq=edible+sugar+land+tx",
                accountNote: "Requires a free Yelp account",
            },
            {
                id: "facebook",
                name: "Facebook",
                subtitle: "Recommend us to your friends & local community",
                url: "https://www.facebook.com/EdiblesSugarLand/reviews",
                accountNote: "Requires a Facebook account",
            },
            {
                id: "ubereats",
                name: "Uber Eats",
                subtitle: "Best if you ordered delivery through Uber Eats",
                url: "https://www.ubereats.com/store/edible-arrangements-16126-south-west-freeways/0Uv6rrjTXZ6LMKwW24EFMA",
                accountNote: "Requires an Uber Eats order/account",
            },
            {
                id: "ezcater",
                name: "ezCater",
                subtitle: "Best for corporate or group catering orders",
                url: "https://www.ezcater.com/catering/edible-arrangements-sugar-land?fulfillmentDetailId=09a4a03e-f4b4-4f34-a7a9-5c61307fdefd",
                accountNote: "Requires an ezCater order/account",
            },
            {
                id: "mapquest",
                name: "MapQuest",
                subtitle: "Local directory listing",
                url: "https://www.mapquest.com/us/texas/edible-arrangements-272983075#google_vignette",
                accountNote: "Syndicated via Yelp account",
            },
        ];

        return (
            <main className="flex-1 py-10 px-4 flex items-center justify-center">
                <div className="edible-card max-w-xl w-full p-6 sm:p-8">
                    <div className="text-center mb-5">
                        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#E10700] bg-[#FFF5F5] px-3 py-1 rounded-full mb-2">
                            Sweeten Someone’s Day
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">
                            Thank You! We’d Love Your Review
                        </h1>
                        <p className="text-[#595959] text-sm sm:text-base mt-2">
                            We’re thrilled you enjoyed your arrangement! Choose
                            any platform below to share your experience with our
                            Sugar Land team:
                        </p>
                    </div>

                    <div className="bg-[#FFF5F5] border border-[#ffd6d5] rounded-xl p-3.5 mb-6 text-xs sm:text-sm text-[#7a0400]">
                        <span className="font-bold">Please Note:</span> To
                        submit or upload a review, the platform you choose may
                        require you to sign in or create a free account on their
                        site.
                    </div>

                    <div className="space-y-3">
                        {reviewPortals.map((portal) => (
                            <a
                                key={portal.id}
                                href={portal.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full text-left p-4 rounded-xl border border-[#ece7e2] hover:border-[#E10700] hover:bg-[#FFF5F5]/60 transition flex items-center justify-between gap-4 group"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-[#252525] group-hover:text-[#E10700]">
                                            {portal.name}
                                        </span>
                                        {portal.badge && (
                                            <span className="text-[11px] font-bold bg-[#E10700] text-white px-2.5 py-0.5 rounded-full">
                                                {portal.badge}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#595959] mt-0.5">
                                        {portal.subtitle}
                                    </p>
                                    <p className="text-[11px] text-gray-400 mt-1">
                                        {portal.accountNote}
                                    </p>
                                </div>
                                <span className="text-xs sm:text-sm font-bold bg-[#E10700] text-white px-3.5 py-2 rounded-full shrink-0 group-hover:bg-[#B80600] transition">
                                    Review →
                                </span>
                            </a>
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="flex-1 flex items-center justify-center p-4">
            <NegativeFeedbackForm token={token} />
        </main>
    );
}
