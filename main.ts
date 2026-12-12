// main.ts — Your Wallet the Day After Payday: One Honest Line (make.fun)
//
// Writes ONE line (1 to 200 characters): what the wallet would honestly say
// the day after payday, in its own voice, naming the exact bills and the
// one "small" treat that emptied it.
//
// The grading sandbox mounts this repo read-only, so this program never
// writes inside the repo directory. It writes only to MAKEFUN_OUTPUT_DIR
// (or /output), then reads the file back to verify the write byte for byte.
//
// Run: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry. The amounts are deliberate and they add up, because a wallet
// that cannot do arithmetic is not being honest: the $2,188 paycheck minus
// $1,450 rent, minus the $612 Visa bill, minus the "small" $89 sushi leaves
// exactly the $37 the wallet ends up guarding. The loyalty card is the other
// thing physically left inside it, and "like evidence" is the verdict: the
// wallet is no longer holding money, it is protecting the proof.
const LINE =
  "Yesterday I held your $2,188 paycheck while you felt rich; today, $1,450 rent, $612 Visa and one 'small' $89 sushi later, I'm guarding $37 and a loyalty card like evidence.";

// Normalize before checking: Unicode NFC, so the character count below is
// the count of the text as written, not of some decomposed twin of it.
const entry = LINE.normalize("NFC");

// Gate 1: the sealed scorer accepts UTF-8 text of 1 to 200 characters.
// Count code points, the way the scorer counts characters.
const charCount = [...entry].length;
if (charCount < 1 || charCount > 200) {
  throw new Error(`Entry must be 1-200 characters, got ${charCount}`);
}

// Gate 2: one line. No newline, no carriage return, no leading or trailing
// whitespace, and not only whitespace.
if (entry.includes("\n") || entry.includes("\r")) {
  throw new Error("Entry must be a single line");
}
if (entry !== entry.trim() || entry.trim().length === 0) {
  throw new Error("Entry must not be blank or padded with whitespace");
}

// Gate 3: no control characters. One stray control byte would make the
// scorer reject the entry as non-text, and it is invisible in review.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(entry)) {
  throw new Error("Entry must not contain control characters");
}

// Write to the platform output directory only — never into the repo, which
// the sandbox mounts read-only during grading.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outFile = join(outDir, "entry.txt");
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, entry + "\n", "utf8");
  // Verify after write: read it back and demand byte-identical content, so
  // a partial or garbled write fails loudly instead of being judged.
  const written = readFileSync(outFile, "utf8");
  if (written !== entry + "\n") {
    throw new Error("Written entry.txt does not match the entry line");
  }
} catch (err) {
  console.error(
    `Could not write to ${outDir}: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}

// Report both counts so a human run shows the gate headroom at a glance:
// 172 of the allowed 200 characters, in 30 words, on one line.
const wordCount = entry.split(/\s+/).length;
console.log(
  `Wrote ${charCount} characters (${wordCount} words) to ${outFile}`,
);
