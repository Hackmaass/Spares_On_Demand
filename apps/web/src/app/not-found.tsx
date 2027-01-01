import Link from "@/components/link";
import { SearchForm } from "@/components/search-form";
import { s } from "@/lib/strings";

export default function NotFound() {
  return (
    <div className="shell max-w-2xl pt-10">
      <h1 className="h1">{s.notFound.title}</h1>
      <p className="mt-2 mb-4 text-dim">{s.notFound.body}</p>
      <SearchForm id="q-404" />
      <Link href="/" className="btn btn-outline mt-4">{s.notFound.action}</Link>
    </div>
  );
}
