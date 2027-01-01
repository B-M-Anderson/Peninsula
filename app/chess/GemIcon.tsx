// A cut stone for each bot, drawn in flat facets. One shape, its own colors.

const COLORS: Record<string, [light: string, mid: string, dark: string, edge: string]> = {
  Emerald: ["#8fdcae", "#3fae74", "#1f7f52", "#125a39"],
  Ruby: ["#f4a3a8", "#d5404e", "#a11f33", "#711325"],
  Sapphire: ["#a3c4f5", "#3f74d1", "#2450a0", "#163673"],
  Diamond: ["#f2fafd", "#c3dfea", "#8fb9ca", "#5d8798"],
  Original: ["#d3d8d6", "#a0a9a6", "#717b78", "#4f5856"],
};

export default function GemIcon({ bot, size }: { bot: string; size: number }) {
  const [light, mid, dark, edge] = COLORS[bot] ?? COLORS.Original;
  return (
    <svg className="ch-gem" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill={mid} d="M15 4h18l11 11v18L33 44H15L4 33V15z" />
      <path fill={light} d="M15 4h18l-4 10H19zM15 4 4 15l10 4 5-5z" />
      <path fill={dark} d="M33 44H15l4-10h10zM33 44l11-11-10-4-5 5z" />
      <path fill={edge} opacity="0.55" d="M44 15v18l-10-4V19z" />
      <path fill={light} opacity="0.5" d="M4 15v18l10-4V19z" />
      <path fill={light} opacity="0.35" d="M19 14h10L14 29V19z" />
    </svg>
  );
}
