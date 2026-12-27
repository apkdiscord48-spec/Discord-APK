/**
 * Turns one .md file into a hero plus sections.
 * We parse it ourselves (instead of using Astro's Markdown renderer) because every H2 becomes
 * its own visual block, and because the text must stay exactly as written, quotes included.
 */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'ol'; items: string[] }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'img'; src: string; alt: string };

/** Content under one H2 or H3. The first group of a section has no H3. */
export interface Group { h3?: { id: string; text: string }; blocks: Block[] }
export interface Section { id: string; title: string; isFaq: boolean; groups: Group[] }
export interface Hero {
  h1: string;
  intro: string;
  image?: { src: string; alt: string };
  facts: [string, string][];
  button?: string;
  note?: string;
}
export interface Article { hero: Hero; sections: Section[] }

const FAQ_TITLES = ['Sıkça Sorulan Sorular', 'FAQs'];

const TR_MAP: Record<string, string> = { ı: 'i', ğ: 'g', ş: 's', ö: 'o', ü: 'u', ç: 'c', â: 'a' };
export const slugify = (text: string) =>
  text.replace(/İ/g, 'i').toLowerCase().replace(/[ığşöüçâ]/g, (c) => TR_MAP[c]!)
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const splitRow = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function parseArticle(markdown: string): Article {
  const chunks = markdown.replace(/\r/g, '').trim().split(/\n{2,}/).map((c) => c.trim());
  const hero: Hero = { h1: '', intro: '', facts: [] };
  const sections: Section[] = [];
  const used = new Set<string>();
  const uniqueId = (text: string) => {
    const base = slugify(text);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  };

  for (const chunk of chunks) {
    const section = sections.at(-1);
    const heading = chunk.match(/^(#{1,3}) (.+)$/);
    const image = chunk.match(/^!\[(.*)\]\((\S+)\)$/);
    const lines = chunk.split('\n');

    if (heading) {
      const text = heading[2]!;
      if (heading[1] === '#') hero.h1 = text;
      else if (heading[1] === '##') sections.push({ id: uniqueId(text), title: text, isFaq: FAQ_TITLES.includes(text), groups: [{ blocks: [] }] });
      else section!.groups.push({ h3: { id: uniqueId(text), text }, blocks: [] });
      continue;
    }

    if (!section) {
      const button = chunk.match(/^\[\[BUTTON: (.+)\]\]$/);
      if (image) hero.image = { alt: image[1]!, src: image[2]! };
      else if (button) hero.button = button[1]!;
      else if (chunk.startsWith('>')) hero.note = chunk.replace(/^>\s*/, '');
      else if (chunk.startsWith('|')) hero.facts = lines.slice(2).map((l) => splitRow(l) as [string, string]);
      else if (!hero.intro) hero.intro = chunk;
      else throw new Error(`Unexpected hero content: ${chunk}`);
      continue;
    }

    const blocks = section.groups.at(-1)!.blocks;
    if (image) blocks.push({ type: 'img', alt: image[1]!, src: image[2]! });
    else if (chunk.startsWith('|')) blocks.push({ type: 'table', head: splitRow(lines[0]!), rows: lines.slice(2).map(splitRow) });
    else if (/^\d+\. /.test(chunk)) blocks.push({ type: 'ol', items: lines.map((l) => l.replace(/^\d+\. /, '')) });
    else if (chunk.startsWith('- ')) blocks.push({ type: 'ul', items: lines.map((l) => l.replace(/^- /, '')) });
    else if (/^(\[\[|>)/.test(chunk) || lines.length > 1) throw new Error(`Unexpected article content: ${chunk}`);
    else blocks.push({ type: 'p', text: chunk });
  }
  return { hero, sections };
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Web addresses, the package name and Windows folders that get a code-style chip. */
const ADDRESS = /(?:https:\/\/)?(?:[a-z]+\.)?(?:discord\.com|discordapp\.com|discordstatus\.com|discord\.gg)(?:\/[a-z]+)*\/?|com\.discord\b|%[a-z]+%/g;

/** Links, bold text, address chips and `commands`. */
export function inline(text: string): string {
  return escapeHtml(text)
    .split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/)
    .map((part) => {
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) return `<a href="${link[2]}">${link[1]}</a>`;
      if (/^`.+`$/.test(part)) return `<code>${part.slice(1, -1)}</code>`;
      return part.replace(ADDRESS, '<code>$&</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    })
    .join('');
}

/** Same text without any Markdown, for structured data. */
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '');
