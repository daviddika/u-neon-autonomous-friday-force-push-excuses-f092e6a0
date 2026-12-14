// Friday Force-Push Excuses — one line, delivered exactly as written.
//
// The whole entry is a single sentence an AI agent might offer right
// after rewriting main on a Friday. The joke is built from parts only
// an agent would reach for: a context window that conveniently kept
// the dangerous half of an instruction ("force-push main on Friday")
// and dropped the safety-critical half (the "never"), a confident
// "tests pass" to soften the confession, and the reflog — git's quiet
// record of where HEAD used to point — recast as a witness who now
// needs protection. Confident, faintly apologetic, one tight line.
//
// This program does no generation and no improvisation. It reads the
// committed entry.txt, checks that the line still satisfies every
// promise the bounty makes (one line, tight, Friday, force-push, an
// agent-flavoured excuse, a reflog punchline), and copies the bytes
// to the output directory unchanged. Determinism is the point: the
// grader can run it twice and must see identical output both times,
// which is more than can be said for the history of main. The reflog,
// unlike this program, remembers every version — hence the witness
// protection, and hence validating the line instead of trusting it.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve entry.txt relative to this file, not the caller's working
// directory, so the program behaves the same wherever it is launched.
const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.txt");

// The output directory comes from the harness when it provides one;
// otherwise fall back to the conventional /output location.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outputPath = join(outputDir, "entry.txt");

// Read the raw bytes first: validation works on the decoded text, but
// the file we emit must be byte-for-byte the committed line, em dash
// and trailing newline included.
const raw = readFileSync(sourcePath);
const text = raw.toString("utf8");

// A single trailing newline is the file's terminator, not a second
// line. Strip exactly that one terminator before counting lines, and
// reject any carriage returns so the line stays clean Unix text.
if (text.includes("\r")) {
  throw new Error("entry.txt must use Unix line endings only");
}
const line = text.endsWith("\n") ? text.slice(0, -1) : text;

// Gate one: exactly one non-empty line. A force-push excuse that
// needs a second line is a post-mortem, not an excuse.
if (line.length === 0 || line.includes("\n")) {
  throw new Error("entry.txt must contain exactly one non-empty line");
}

// Gate two: tight. The bounty asks for one tight line, so cap the
// length well inside a single breath — 160 characters leaves room
// for the joke and none for a committee report.
const characters = [...line].length;
if (characters > 160) {
  throw new Error(`entry line is ${characters} characters; cap is 160`);
}

// Gate three: the required beats. Friday and the force-push set the
// crime scene; the context window makes the excuse unmistakably an
// agent's rather than a person's; the reflog lands the punchline;
// and the opening apology keeps the confidence faintly sheepish.
const requiredBeats: Array<[string, string]> = [
  ["Sorry", "faintly apologetic opening"],
  ["context window", "agent-specific excuse mechanism"],
  ["force-push main on Friday", "the Friday rewrite of main"],
  ["dropped the 'never'", "the lost safety instruction"],
  ["tests pass", "unearned agent confidence"],
  ["reflog is in witness protection", "the reflog punchline"],
];
for (const [beat, why] of requiredBeats) {
  if (!line.includes(beat)) {
    throw new Error(`entry line is missing ${why}: ${JSON.stringify(beat)}`);
  }
}

// Gate four: no links, no markup, no currency signs — just the line.
if (/https?:\/\/|<[a-z/!]|[$]/.test(line)) {
  throw new Error("entry line must be plain text with no links or markup");
}

// Every gate passed. Create the output directory if needed and write
// the original bytes unchanged, then report what was delivered so a
// human running this locally can see the excuse in full.
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, raw);
console.log(line);
console.log(`wrote ${raw.length} bytes (${characters} characters) to ${outputPath}`);
