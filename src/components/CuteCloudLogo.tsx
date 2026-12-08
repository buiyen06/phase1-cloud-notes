interface CuteCloudLogoProps {
  size?: "sm" | "md" | "lg";
  mood?: "happy" | "sleepy";
}

/**
 * Biểu tượng đám mây Cute Pastel với má hồng, ánh mắt vui và ngôi sao lấp lánh.
 */
export function CuteCloudLogo({
  size = "md",
  mood = "happy",
}: CuteCloudLogoProps) {
  const dimensions =
    size === "lg" ? "h-20 w-24" : size === "sm" ? "h-9 w-11" : "h-12 w-14";

  return (
    <svg
      viewBox="0 0 88 64"
      fill="none"
      aria-hidden="true"
      className={`${dimensions} shrink-0 drop-shadow-xs`}
    >
      {/* Ngôi sao và chấm trang trí pastel */}
      <path
        d="M73 10L74.8 14L78.8 15.8L74.8 17.6L73 21.6L71.2 17.6L67.2 15.8L71.2 14L73 10Z"
        fill="#C4B5FD"
      />
      <circle cx="14" cy="14" r="2.6" fill="#F9A8D4" />
      <circle cx="77" cy="44" r="2" fill="#93C5FD" />

      {/* Bóng nền baby blue nhạt */}
      <ellipse cx="43" cy="54" rx="24" ry="4" fill="#E0F2FE" />

      {/* Thân đám mây trắng viền baby blue - lavender */}
      <path
        d="M25 50H60C67.73 50 74 43.95 74 36.5C74 29.68 68.72 24.06 61.9 23.16C59.74 13.84 51.28 7 41.2 7C29.92 7 20.72 15.58 19.98 26.5C13.94 27.86 9.5 33.1 9.5 39.3C9.5 45.21 14.3 50 20.2 50H25Z"
        fill="#FFFFFF"
        stroke="#93C5FD"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Má hồng blush pink */}
      <ellipse cx="28" cy="36.5" rx="4" ry="2.4" fill="#F9A8D4" opacity="0.8" />
      <ellipse cx="56" cy="36.5" rx="4" ry="2.4" fill="#F9A8D4" opacity="0.8" />

      {mood === "happy" ? (
        <>
          <circle cx="34" cy="32" r="2.6" fill="#334155" />
          <circle cx="33.2" cy="31.1" r="0.9" fill="#FFFFFF" />
          <circle cx="50" cy="32" r="2.6" fill="#334155" />
          <circle cx="49.2" cy="31.1" r="0.9" fill="#FFFFFF" />
          <path
            d="M38.5 35.8C39.9 38 44.1 38 45.5 35.8"
            stroke="#334155"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M31 32.5C32.4 30.6 35.2 30.6 36.6 32.5"
            stroke="#475569"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M47.4 32.5C48.8 30.6 51.6 30.6 53 32.5"
            stroke="#475569"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M40.5 36.8C41.4 37.8 42.6 37.8 43.5 36.8"
            stroke="#475569"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
