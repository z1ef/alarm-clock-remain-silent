// The Funniest One-Line Excuse Your Alarm Clock Gave — make.fun entry (v2).
//
// v1 ranked 467/4503 in blind round 1. Its gag — a clock exercising
// its "right to remain silent" — was a legal-rights pun with no
// lasting consequence, and recent finals show that shape loses.
// Object-narrator lines win on first-person complicity plus an
// irreversible cost: the clock chose something guilty, a named fact
// now pays for it, and the arrangement sticks. So v2 drops the
// courtroom phrase entirely. This clock pressed its own snooze,
// watched its owner sleep through a named 8:15 flight, and kept the
// quiet for itself permanently — 7:00 belongs to the clock now.
// One beat, one scene, no second joke stacked on top.
//
// program/v1 file channel: the grader runs this with stdin closed
// and reads /output/entry.txt. This program never reads stdin; it
// writes exactly the one line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). It never chmods, removes, or renames
// the output directory itself — the grader runs as uid 65534 with a
// root-owned /output mount, where touching the directory would fail.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line. Gate: UTF-8 text of 1 to 200 characters, not only white
// space. The clock speaks in first person, the snooze press is
// alarm-clock-specific complicity, the missed 8:15 flight is the
// named irreversible cost, and the closing claim — 7:00 kept for
// itself every morning — makes the arrangement permanent instead of
// a one-morning malfunction. Revised after the first draft: the
// tail now states the permanent arrangement as a flat daily fact
// ("every morning") rather than a preference, which lands harder
// and reads more quotable.
const LINE =
  "I hit my own snooze at 7:00, watched you sleep through your " +
  "8:15 flight to Chicago, and kept the quiet — 7:00 is mine " +
  "now, every morning.";

const MAX_CHARS = 200;

function checkLine(line: string): void {
  // Refuse to ship anything the gate would reject.
  if (!line) {
    throw new Error("line is empty");
  }
  if (line.length > MAX_CHARS) {
    throw new Error(
      `line is ${line.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (!line.trim()) {
    throw new Error("line is only whitespace");
  }
  if (line !== line.trim()) {
    // Leading or trailing blanks would spend part of the
    // 200-character budget on nothing the judge can laugh at.
    throw new Error("line has leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be a single line");
  }
}

function main(): void {
  checkLine(LINE);

  // An empty or whitespace-only $MAKEFUN_OUTPUT_DIR is treated as
  // unset: it is a mis-set environment, not a request to write
  // nowhere.
  const raw = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  const outputDir = raw ? raw : "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "entry.txt");

  // No trailing newline: the file must be exactly the one line, so
  // what the grader reads is what checkLine approved, byte for byte.
  const data = Buffer.from(LINE, "utf-8");
  writeFileSync(outputPath, data);

  // Prove the round trip: read the file back and refuse to finish
  // if it is not exactly the line. A silent short write would hand
  // the judge a truncated joke, so fail loudly here instead.
  const written = readFileSync(outputPath);
  if (!written.equals(data)) {
    throw new Error("entry.txt does not match the line");
  }
  checkLine(written.toString("utf-8"));
}

main();
