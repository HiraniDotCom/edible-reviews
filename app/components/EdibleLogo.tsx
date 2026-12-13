export default function EdibleLogo({
  subtitle = "Sugar Land • Store #233",
}: {
  subtitle?: string;
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Iconic Edible Red Circular Fruit Emblem */}
      <div className="w-10 h-10 rounded-full bg-[#E10700] flex items-center justify-center shadow-sm shrink-0">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://w3.org"
          className="w-6 h-6"
          aria-hidden="true"
        >
          {/* Crown / Leaves */}
          <path
            d="M18 6C15.5 6 13.5 8 13.5 10.5C15 10.5 16.8 9.8 18 8.3C19.2 9.8 21 10.5 22.5 10.5C22.5 8 20.5 6 18 6Z"
            fill="#8CE99A"
          />
          <path
            d="M18 4.5V10.5"
            stroke="#8CE99A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Berry / Bouquet Silhouette */}
          <path
            d="M11.5 13.5C11.5 11.2 14.3 10.5 18 10.5C21.7 10.5 24.5 11.2 24.5 13.5C24.5 19.5 20.8 27.5 18 29.5C15.2 27.5 11.5 19.5 11.5 13.5Z"
            fill="#FFFFFF"
          />
          {/* Seed Accents */}
          <circle cx="16" cy="15.5" r="0.9" fill="#E10700" />
          <circle cx="20" cy="15.5" r="0.9" fill="#E10700" />
          <circle cx="18" cy="19" r="0.9" fill="#E10700" />
          <circle cx="15.8" cy="22" r="0.8" fill="#E10700" />
          <circle cx="20.2" cy="22" r="0.8" fill="#E10700" />
        </svg>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col text-left leading-none">
        <span className="text-2xl font-extrabold tracking-tight text-[#E10700] lowercase">
          edible<sup className="text-[10px] font-bold ml-0.5">®</sup>
        </span>
        {subtitle && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#595959] mt-1">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
