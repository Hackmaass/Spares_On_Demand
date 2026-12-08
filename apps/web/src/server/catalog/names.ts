// Catalogue descriptions are dealer shorthand in capitals. This only changes case and expands "ASSY";
// the printed description is always shown alongside, so nothing is lost or "corrected".

const KEEP = new Set(["ABS", "RH", "LH", "RR", "FR", "M/C", "MAP", "LED", "ECU", "DID", "FLH", "RRH", "FRH", "RLH", "H4", "R", "ACV", "DR", "EVAP", "GA-P2-"]);

export function displayName(desc: string): string {
  const words = desc
    .replace(/\s*,\s*/g, ", ")
    .replace(/,\s*$/, "")
    .replace(/\bASSY\b\.?/gi, "assembly")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const bare = word.replace(/[^A-Za-z0-9/-]/g, "").toUpperCase();
      if (KEEP.has(bare) || /\d/.test(word)) return word;
      return word.toLowerCase();
    });
  const joined = words.join(" ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}
