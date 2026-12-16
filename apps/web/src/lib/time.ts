const ist = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
/** Times are UTC in the database and IST on screen (CLAUDE.md rule 5). */
export const formatIST = (d: Date) => ist.format(d);
