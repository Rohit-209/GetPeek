/**
 * Brand mark: the flat eye from the extension icon, same glyph as in the
 * extension UI.
 */
export default function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <path
        d="M4 20Q20 4 36 20Q20 36 4 20Z"
        stroke="#f5a524"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="6.5" fill="#f5a524" />
    </svg>
  );
}
