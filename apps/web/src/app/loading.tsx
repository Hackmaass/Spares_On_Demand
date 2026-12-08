export default function Loading() {
  return (
    <div className="shell pt-8" role="status" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => <div key={i} className="mb-3 h-16 animate-pulse bg-panel" />)}
    </div>
  );
}
