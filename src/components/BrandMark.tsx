type Props = {
  size?: number;
  className?: string;
};

export default function BrandMark({ size = 20, className = "" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="6" height="6" rx="1.5" fill="var(--brand-tile-1)" />
      <rect x="7" y="7" width="6" height="6" rx="1.5" fill="var(--brand-tile-2)" />
      <rect x="11" y="11" width="6" height="6" rx="1.5" fill="var(--brand-tile-3)" />
      <rect x="15" y="15" width="6" height="6" rx="1.5" fill="var(--brand-tile-4)" />
    </svg>
  );
}
