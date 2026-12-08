import { s } from "@/lib/strings";

export default function Loading() {
  return (
    <div className="shell pt-6" role="status" aria-label={s.loading}>
      {[0, 1, 2, 3].map((i) => <div key={i} className="card mb-3 h-20" />)}
    </div>
  );
}
