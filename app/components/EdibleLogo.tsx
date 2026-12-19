export default function EdibleLogo({
    subtitle = "Sugar Land, TX Store",
}: {
    subtitle?: string;
}) {
    return (
        <div className="inline-flex items-center gap-3 select-none">
            <img
                src="https://edible233reviews.com/Edible-Logo.png"
                alt="Edible Arrangements"
                className="h-8 sm:h-9 w-auto object-contain"
            />
            {subtitle && (
                <span className="hidden sm:inline-block border-l border-[#ece7e2] pl-3 pt-6 text-normal font-bold uppercase tracking-wider text-[#595959]">
                    {subtitle}
                </span>
            )}
        </div>
    );
}
