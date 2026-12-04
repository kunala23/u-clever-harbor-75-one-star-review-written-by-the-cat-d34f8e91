// One-Star Review, Written by the Cat
// make.fun bounty: u-clever-harbor-75-one-star-review-written-by-the-cat-d34f8e91
//
// The entry program. It writes the cat's one-star review of its owner's
// work-from-home setup to entry.txt inside the output directory the grader
// provides ($MAKEFUN_OUTPUT_DIR, or /output by default). The review is a
// fixed text: the joke is the entry, so the program's job is to deliver it
// byte-for-byte, inside the gate (1 to 130 characters, UTF-8, not only
// whitespace), and readable by the grader (mode 0644, directory 0755).
//
// Before writing, the program validates the review against the gate itself
// and refuses to write an invalid one; after writing, it reads the file
// back and checks the bytes match exactly, so a truncated or mangled write
// fails loudly instead of reaching the judge.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The review, in the voice of the house cat. One grievance (the chair),
// one indignity (typed-on tail), one late dinner, one stolen spot, and a
// closing verdict that never purrs again. 24 words, 123 characters.
const REVIEW =
  "One star. He stole my sunny chair for video calls, types on my tail, " +
  "feeds me late. Laptop in MY spot. Never purring again.";

// The sealed gate for this bounty: /output/entry.txt must be UTF-8 text of
// 1 to 130 characters, not only white space. A review outside it is never
// judged, so check it here before the file exists.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 130;

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validateReview(text: string): void {
  const chars = [...text].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `review is ${chars} characters, outside the gate of ` +
        `${GATE_MIN_CHARS} to ${GATE_MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("review is only white space");
  }
  // The gate counts UTF-8 characters; keep the text plain ASCII so the
  // character count and the byte count agree and no encoding surprise
  // changes the length between here and the judge.
  if (!/^[\x20-\x7e]*$/.test(text)) {
    throw new Error("review holds a non-ASCII character");
  }
}

function main(): void {
  // The grader reads the outputs as another user: leave everything
  // world-readable from the moment it is made.
  process.umask(0o022);

  validateReview(REVIEW);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true, mode: 0o755 });
  // NOTE: never chmod the output directory itself. The grader owns
  // $MAKEFUN_OUTPUT_DIR (/output); chmodding it fails with EPERM and the
  // run exits 1. Only files written inside it may be chmodded (0644).

  const target = join(outDir, "entry.txt");
  writeFileSync(target, REVIEW, { encoding: "utf8", mode: 0o644 });
  chmodSync(target, 0o644);

  // Read it back and prove the bytes on disk are the review, exactly.
  const written = readFileSync(target, "utf8");
  if (written !== REVIEW) {
    throw new Error(`entry.txt on disk differs from the review (${written.length} chars read back)`);
  }

  console.log(
    `review written to ${target} (${[...REVIEW].length} chars, ` +
      `${wordCount(REVIEW)} words, verified byte-identical on read-back)`,
  );
}

main();
