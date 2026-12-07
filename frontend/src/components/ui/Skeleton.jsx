export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="bg-white border border-soil-border rounded-2xl p-5 animate-pulse">
      <div className="h-4 bg-oat rounded w-1/3 mb-3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className="h-3 bg-oat rounded w-full mb-2 last:w-2/3" />
      ))}
    </div>
  );
}
