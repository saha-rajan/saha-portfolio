// Background column grid. Built as a CSS grid with the same container, columns and 16px gutters
// that the page content uses, so content edges land exactly on the lines:
// desktop 6 columns, tablet 3, mobile 1 (outer edges only). Every gutter shows as a pair of hairlines.
export default function Grid() {
  const line = "border-[#252525]";
  return (
    <div className="w-full max-w-[1200px] h-full px-8 md:px-16 lg:px-24" data-name="Grid" aria-hidden="true">
      <div className="grid h-full grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-x-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`h-full border-l-[0.5px] border-r-[0.5px] ${line} ${i >= 1 ? "hidden" : ""} ${i >= 1 && i < 3 ? "md:block" : ""} ${i >= 1 ? "lg:block" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
