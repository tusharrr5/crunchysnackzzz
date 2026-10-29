/** Indian FSSAI-style vegetarian symbol: green square with a green dot. */
export function VegMark({ isVeg = true, size = 18, className = "" }: { isVeg?: boolean; size?: number; className?: string }) {
  const color = isVeg ? "var(--color-veg)" : "#8b1a1a";
  const label = isVeg ? "Vegetarian" : "Non-vegetarian";
  return (
    <span className={`inline-flex items-center ${className}`} title={label}>
      <svg width={size} height={size} viewBox="0 0 20 20" role="img" aria-label={label}>
        <rect x="1.5" y="1.5" width="17" height="17" rx="2" fill="#fff" stroke={color} strokeWidth="2" />
        {isVeg ? (
          <circle cx="10" cy="10" r="4.5" fill={color} />
        ) : (
          <path d="M10 5.5 14.5 14h-9L10 5.5Z" fill={color} />
        )}
      </svg>
    </span>
  );
}
