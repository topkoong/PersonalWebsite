/** Turns the HTML of a post into plain paragraphs. The result still has to be escaped. */
export function toParagraphs(html) {
  return html
    .split(/<\/(?:p|h\d|li|pre|blockquote)>|<br\s*\/?>/i)
    .map(part =>
      decode(part.replace(/<[^>]*>/g, ''))
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
const decode = text => text.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (match, name) => ENTITIES[name]);

/** The first words of a text, as many as search results show. */
export function summarize(text, length = 155) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= length) return clean;
  const cut = clean.slice(0, length);
  return `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`;
}

/** Makes text safe to put inside HTML, also between quotation marks. */
export const escapeHtml = text =>
  String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);
