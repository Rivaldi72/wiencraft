export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse py-4">
      <div className="h-8 w-48 rounded-xl bg-[oklch(0.90_0.025_75)]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-2xl bg-[oklch(0.93_0.018_75)] border border-[oklch(0.87_0.022_75)]"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-[oklch(0.93_0.018_75)] border border-[oklch(0.87_0.022_75)]" />
    </div>
  );
}
