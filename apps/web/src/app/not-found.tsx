import Link from "next/link";
import { SearchForm } from "@/components/header";
import { s } from "@/lib/strings";

export default function NotFound() {
  return (
    <div className="shell max-w-2xl pt-10">
      <h1 className="h1 text-gold">{s.notFound.title}</h1>
      <p className="mt-2 mb-4 text-dim">{s.notFound.body}</p>
      <SearchForm id="q-404" />
      <Link href="/" className="btn btn-ghost mt-4">{s.notFound.action}</Link>
    </div>
  );
}
