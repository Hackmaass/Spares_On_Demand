import { Search } from "lucide-react";
import { s } from "@/lib/strings";

export function SearchForm({ id, initial = "" }: { id: string; initial?: string }) {
  return (
    // NavFeedback takes the submit over once scripts run; without them this is an ordinary form
    <form action="/search" role="search" className="flex w-full">
      <label htmlFor={id} className="sr-only">{s.header.searchLabel}</label>
      <input id={id} name="q" type="search" required maxLength={80} defaultValue={initial} placeholder={s.header.searchPlaceholder} className="field min-w-0 flex-1 rounded-r-none" enterKeyHint="search" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button className="btn btn-primary w-14 shrink-0 rounded-l-none px-0" aria-label={s.header.search}>
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}
