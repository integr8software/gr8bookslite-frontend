export type SalesDiscountDisplay = "entries" | "total";

export function SalesDiscountDisplayToggle({
  value,
  onChange,
}: {
  value: SalesDiscountDisplay;
  onChange: (value: SalesDiscountDisplay) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-darknavy/15 bg-white p-1" role="group" aria-label="Show discount in">
      {(["entries", "total"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          className={`rounded px-2 py-1 text-xs font-semibold ${value === option ? "bg-darknavy text-white" : "text-darknavy hover:bg-offwhite"}`}
          onClick={() => onChange(option)}
        >
          {option === "entries" ? "Discount in entries" : "Discount in total"}
        </button>
      ))}
    </div>
  );
}
