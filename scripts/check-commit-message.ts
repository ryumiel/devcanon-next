import { readFileSync } from "node:fs";

const types = [
  "feat", "fix", "refactor", "perf", "style",
  "test", "docs", "build", "ops", "chore",
];

function check(message: string) {
  const lines = [];
  for (const raw of message.split(/\r?\n/)) {
    // A leading "#" can be a literal subject from git commit -m.
    if (lines.length && raw.startsWith("#")) {
      if (raw === "# ------------------------ >8 ------------------------") break;
      continue;
    }
    const line = raw.trimEnd();
    if (line || lines.length) lines.push(line);
  }

  const [header, separator] = lines;
  if (!header) return "Commit message is empty.";
  if (/^(?:Merge|Revert|fixup!|squash!|amend!) \S/.test(header)) return;

  const match = /^([a-z]+)(?:\([a-z0-9][a-z0-9-]*\))?: \S.*$/.exec(header);
  if (!match || !types.includes(match[1])) {
    return `Use type: subject or type(scope): subject. Types: ${types.join(", ")}.`;
  }
  if (header.endsWith(".")) return "Remove the period at the end of the subject.";
  if (separator) return "Leave a blank line after the commit header.";
  if (lines.some((line) => line.length > 80)) {
    return "Keep the header and each body or footer line at 80 characters or fewer.";
  }
}

const path = process.argv[2];
try {
  if (!path) throw new Error("Expected a commit message file path.");
  const problem = check(readFileSync(path, "utf8"));
  if (problem) throw new Error(problem);
} catch (error) {
  console.error(`commit-msg: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
