// Catalogue descriptions are dealer shorthand in capitals. This only changes case and expands "ASSY";
// the printed description is always shown alongside, so nothing is lost or "corrected".

const KEEP = new Set(["ABS", "RH", "LH", "RR", "FR", "M/C", "MAP", "LED", "ECU", "DID", "FLH", "RRH", "FRH", "RLH", "H4", "R", "ACV", "DR", "EVAP", "GA-P2-", "UCE", "EFI"]);

export function displayName(desc: string): string {
  const words = desc
    .replace(/\s*,\s*/g, ", ")
    .replace(/,\s*$/, "")
    .replace(/\bASSY\b\.?/gi, "assembly")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (KEEP.has(word.replace(/[^A-Za-z0-9/-]/g, "").toUpperCase())) return word;
      // sizes and codes (M6X1, 12V) stay as printed; "PLUG-M10" lowers only "PLUG"
      return word
        .split("-")
        .map((piece) => (/\d/.test(piece) || KEEP.has(piece.replace(/[^A-Za-z0-9/]/g, "").toUpperCase()) ? piece : piece.toLowerCase()))
        .join("-");
    });
  const joined = words.join(" ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}
