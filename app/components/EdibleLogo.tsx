export default function EdibleLogo({
    subtitle = "Sugar Land, TX • Store #233",
}: {
    subtitle?: string;
}) {
    return (
        <div className="inline-flex items-center gap-3 select-none">
            <img
                src="/edible-logo.svg"
                alt="Edible Arrangements"
                className="h-8 sm:h-9 w-auto object-contain"
            />
            {subtitle && (
                <span className="hidden sm:inline-block border-l border-[#ece7e2] pl-3 text-[11px] font-bold uppercase tracking-wider text-[#595959]">
                    {subtitle}
                </span>
            )}
        </div>
    );
}
