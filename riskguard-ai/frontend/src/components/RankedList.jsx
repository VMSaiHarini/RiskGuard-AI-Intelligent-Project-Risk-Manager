export default function RankedList({ items = [], accent = "#4C8DFF", emptyText = "Nothing to show." }) {
  if (!items.length) {
    return <p className="text-sm text-muted">{emptyText}</p>;
  }
  return (
    <ol className="space-y-2.5">
      {items.map((text, i) => (
        <li key={i} className="flex gap-3 items-start">
          <span
            className="font-mono text-[11px] w-5 h-5 shrink-0 rounded-full flex items-center justify-center border mt-0.5"
            style={{ color: accent, borderColor: `${accent}55`, background: `${accent}14` }}
          >
            {i + 1}
          </span>
          <span className="text-sm text-ink/90 leading-relaxed">{text}</span>
        </li>
      ))}
    </ol>
  );
}
