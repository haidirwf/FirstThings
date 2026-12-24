export default function CatalogLoading() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8 space-y-8 animate-pulse">
      <div className="mx-auto h-8 w-48 rounded-lg bg-canvas" />
      <div className="h-14 rounded-2xl bg-canvas" />
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/5] w-full rounded-2xl bg-canvas" />
            <div className="h-3 w-1/2 rounded bg-canvas" />
            <div className="h-4 w-5/6 rounded bg-canvas" />
            <div className="h-4 w-1/3 rounded bg-canvas" />
          </div>
        ))}
      </div>
    </div>
  );
}
