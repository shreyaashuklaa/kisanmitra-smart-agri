export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="#2F5D3A" />
        <path
          d="M20 9C14 13 11 19 12 25C13 28 16 30 20 30C24 30 27 28 28 25C29 19 26 13 20 9Z"
          fill="#D98A16"
        />
        <path d="M20 13V30" stroke="#FAF7F2" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M20 20L24 17M20 24L16 21"
          stroke="#FAF7F2"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <span className="font-serif text-lg font-bold tracking-tight text-soil block">
            KisanMitra
          </span>
          <span className="text-[11px] uppercase tracking-wider text-soil-muted font-medium">
            Smart Agri Assist
          </span>
        </div>
      )}
    </div>
  );
}
