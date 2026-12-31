// Checks that the code shown in docs/ is still the real code. Part of `npm run lint`.
//
// It looks at every code block that comes right after a line such as
// "From [`app.js`](../server/src/app.js):". A line with only "// …" stands for code left out.
import { readdir, readFile } from 'node:fs/promises';

const DOCS = new URL('../../docs/', import.meta.url);
const SNIPPET = /^From \[[^\]]+\]\(([^)]+)\).*:\n\n```\w+\n([\s\S]*?)\n```$/gm;
const LEFT_OUT = /^\s*(?:\/\/ …|\/\* … \*\/|\{\/\* … \*\/\})$/m;

// Indentation may differ, because a snippet can come from the middle of a function.
const withoutIndentation = code => code.replace(/^[ \t]+/gm, '').trim();

let checked = 0;
const outdated = [];
for (const name of (await readdir(DOCS)).filter(file => file.endsWith('.md'))) {
  const text = await readFile(new URL(name, DOCS), 'utf8');
  for (const [, path, snippet] of text.matchAll(SNIPPET)) {
    const source = withoutIndentation(await readFile(new URL(path, DOCS), 'utf8').catch(() => ''));
    const parts = snippet.split(LEFT_OUT).map(withoutIndentation).filter(Boolean);
    checked += 1;
    const missing = parts.find(part => !source.includes(part));
    if (missing) outdated.push(`docs/${name} shows code that is no longer in ${path}:\n${missing}\n`);
  }
}

if (outdated.length > 0) {
  console.error(outdated.join('\n'));
  process.exit(1);
}
console.log(`${checked} code snippets in docs/ match the code`);
