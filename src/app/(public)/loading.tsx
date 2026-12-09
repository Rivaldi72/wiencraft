export default function PublicLoading() {
  return (
    <div className="min-h-[60vh] bg-[oklch(0.975_0.012_80)] flex items-center justify-center px-6 py-24">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-[oklch(0.60_0.12_40/30%)] border-t-[oklch(0.60_0.12_40)] animate-spin" />
        <p className="text-sm font-medium text-[oklch(0.45_0.02_70)]">
          Memuat koleksi WienCraft...
        </p>
      </div>
    </div>
  );
}
