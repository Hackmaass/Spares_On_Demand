import { signInWithGoogle } from "@/app/actions";
import { s } from "@/lib/strings";

export function SignInCard({ title, next }: { title: string; next: string }) {
  return (
    <section className="card p-4">
      <h2 className="h2">{title}</h2>
      <p className="mt-1 mb-3 text-dim">{s.checkout.signInBody}</p>
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <button className="btn btn-primary w-full sm:w-auto sm:min-w-64">{s.checkout.google}</button>
      </form>
    </section>
  );
}
