// Reads the front end's code, to say where each component is.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('../../client/src/', import.meta.url));
// A component starts with a capital. The comment right above it says what it is.
const COMPONENT = /(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\n)?export (?:function|const) ([A-Z][a-z]\w*)/g;

/** The first sentence of a comment, without the stars at the start of its lines. */
const firstSentence = (comment = '') =>
  comment
    .replace(/^\s*\*/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
    .match(/^.*?[.](?=\s|$)|^.*/)[0];

/** Every component by its name: its file, what it is, and which files draw it. */
export function findComponents() {
  const files = readdirSync(SOURCE, { recursive: true })
    .filter(file => file.endsWith('.jsx'))
    .sort()
    .map(file => ({ file, code: readFileSync(SOURCE + file, 'utf8') }));
  const found = files.flatMap(({ file, code }) =>
    [...code.matchAll(COMPONENT)].map(([, comment, name]) => {
      const isUsed = new RegExp(`<${name}[\\s/>]|Component: ${name}\\b|: ${name}[,\\s}]|\\)\\.${name}\\b`);
      return [
        name,
        {
          file,
          about: firstSentence(comment),
          drawnBy: files
            .filter(other => other.file !== file && isUsed.test(other.code))
            .map(other => other.file),
        },
      ];
    })
  );
  return Object.fromEntries(found);
}
