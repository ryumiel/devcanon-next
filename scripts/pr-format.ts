const required = ['Summary', 'Why', 'Changes', 'Impact', 'Verification', 'Related Issues'];
const titlePattern = /^(?:feat|fix|refactor|perf|style|test|docs|build|ops|chore)(?:\([a-z0-9][a-z0-9-]*\))?: (\S.*)$/;
const issue = /^(?:Closes|Refs) #[1-9]\d*$/;

function hasText(line: string) {
  if (/^\s*\[[^\]]+\]:\s*\S/.test(line)) return false;
  const text = line
    .replace(/&(?:nbsp|ensp|emsp|thinsp|Tab|NewLine|ZeroWidthSpace|#\d+|#x[\da-f]+);/gi, ' ')
    .replace(/\p{Cf}/gu, '')
    .replace(/`[^`]*`/g, '')
    .replace(/<[^<>]*>/g, '')
    .replace(/\]\([^()]*\)/g, ']')
    .replace(/^\s*(?:[-*+]|\d{1,9}[.)])(?:\s+|$)(?:\[[ xX]\]\s*)?/, '')
    .replace(/[*_~[\]]/g, '')
    .trim();
  return /[\p{L}\p{N}]/u.test(text) &&
    !/^(?:todo|tbd|tba|fixme|n\/?a|none|placeholder|fill (?:this )?in|replace me|example)[\s:.!?…-]*$/i.test(text);
}

// Recognize top-level template lines only. Keep examples and hidden prompts
// out of both the heading list and the evidence for a filled section.
function* visibleLines(body: string) {
  let fence;
  let comment = false;
  for (const line of body.split(/\r\n?|\n/)) {
    if (fence) {
      if (fence.test(line)) fence = undefined;
      continue;
    }
    if (!comment) {
      const html = /^ {0,3}<(pre|code|blockquote)\b/i.exec(line);
      if (html) {
        const end = new RegExp(`</${html[1]}>`, 'i');
        if (!end.test(line)) fence = end;
        continue;
      }
      const marker = /^ {0,3}(?:[-+*] +|\d+[.)] +)?(`{3,}|~{3,})/.exec(line)?.[1];
      if (marker) {
        fence = new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`);
        continue;
      }
    }
    // Mask same-line code spans before looking for HTML comment delimiters.
    // The opening and closing runs must have the same number of backticks.
    let rest = line.replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g, '``');
    let visible = '';
    while (comment || rest.includes('<!--')) {
      if (!comment) {
        const start = rest.indexOf('<!--');
        visible += rest.slice(0, start) + ' ';
        rest = rest.slice(start + 4);
        comment = true;
      }
      const end = rest.indexOf('-->');
      if (end < 0) {
        rest = '';
        break;
      }
      rest = rest.slice(end + 3);
      comment = false;
    }
    const content = (visible + rest).trimEnd();
    if (content && !/^(?: {4}|\s*[\t>])/.test(content)) yield content;
  }
}

export function validate(pr: { title?: unknown; body?: unknown } | null | undefined) {
  const errors = [];
  const title = typeof pr?.title === 'string' ? pr.title : '';
  const summary = titlePattern.exec(title)?.[1];
  if (!summary || !hasText(summary) || title !== title.trim()) {
    errors.push('Use type: summary or type(scope): summary with a descriptive summary.');
  }
  if (title.length > 80) errors.push('Keep the title at 80 characters or fewer.');

  const sections = new Map<string, string[]>();
  let current: string[] | undefined;
  for (const line of visibleLines(typeof pr?.body === 'string' ? pr.body : '')) {
    if (/^ {0,3}#{1,6}(?:\s|$)/.test(line)) {
      current = undefined;
      const name = /^## (.+)$/.exec(line)?.[1];
      if (!name || !required.includes(name)) continue;
      if (sections.has(name)) errors.push(`Duplicate heading: ## ${name}`);
      current = [];
      sections.set(name, current);
    } else {
      current?.push(line);
    }
  }
  for (const name of required) {
    const lines = sections.get(name);
    if (!lines) errors.push(`Missing heading: ## ${name}`);
    else if (name === 'Related Issues') {
      if (!lines.length || !lines.every(line => issue.test(line))) {
        errors.push('Under Related Issues, use one Closes #123 or Refs #123 per line.');
      }
    } else if (!lines.some(hasText)) {
      errors.push(`Fill in ## ${name}.`);
    }
  }
  return errors;
}
