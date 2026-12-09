import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The funniest thing my phone would say, if it could talk:
// a single line, kept in entry.txt next to this program.
// The gate only accepts UTF-8 text of 1 to 200 characters, not only
// whitespace, so validate entry.txt fail-closed before writing anything.
const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "entry.txt"));
const line = new TextDecoder("utf-8", { fatal: true }).decode(raw).trimEnd();

function fail(message: string): never {
  console.error(`entry invalid: ${message}`);
  process.exit(1);
}

if (line.length === 0) fail("entry is empty");
if (line.trim().length === 0) fail("entry is only whitespace");
if (line.length > 200) fail(`entry is ${line.length} characters, over the 200 limit`);
if (/[\r\n]/.test(line)) fail("entry must be a single line");
if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(line)) {
  fail("entry contains control characters");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");

// Read-back guard: the file the grader reads must be exactly the
// validated line plus one trailing newline, nothing else.
const written = new TextDecoder("utf-8", { fatal: true }).decode(
  readFileSync(outPath),
);
if (written !== line + "\n") fail("written output does not match validated entry");
