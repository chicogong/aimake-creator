import fs from 'node:fs/promises';
import { getDeckSlideSourceRanges } from '../renderer/deck-parser.js';
import { compileDeckToHtml } from '../renderer/html-compiler.js';
import { readSlideImage } from '../renderer/cover-image.js';
import type { DeckDocument } from '../schema/types.js';

/** Preserve comments, code and authored formatting. Only replace each slide's actual image destination. */
async function portableManuscript(deck: DeckDocument, markdown: string): Promise<string> {
  const ranges = getDeckSlideSourceRanges(markdown);
  let result = markdown;
  for (let i = ranges.length - 1; i >= 0; i--) {
    const slide = deck.slides[i];
    if (!slide?.imageUrl?.startsWith('./')) continue;
    const image = await readSlideImage(deck, slide);
    if (!image) continue;
    const { start, end } = ranges[i];
    // Consume fenced/inline code and HTML comments verbatim, including example Markdown image syntax.
    const source = markdown.slice(start, end);
    const markup = /<!--[\s\S]*?-->|^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*\r?$|(`+)[^\n]*?\2|(!\[[^\]\n]*\]\(\s*)([^)\n]+?)(\s*\))/gm;
    const updated = source.replace(markup, (literal, _fence, _inline, before, target, after) =>
      target === slide.imageUrl ? before + image + after : literal
    );
    result = result.slice(0, start) + updated + result.slice(end);
  }
  return result;
}

export async function writeOfflineReader(
  file: string, deck: DeckDocument, markdown: string, filename: string
): Promise<void> {
  const [{ html }, editable] = await Promise.all([
    compileDeckToHtml(deck, { standaloneReader: true }),
    portableManuscript(deck, markdown),
  ]);
  // A native download works from file:// offline. Base64 keeps literal Markdown out of HTML and scripts.
  const data = Buffer.from(editable, 'utf8').toString('base64');
  const safeName = filename.replace(/[^\p{L}\p{N}._-]/gu, '-');
  const footer = `<footer class="aimake-delivery-footer"><a href="data:text/markdown;charset=utf-8;base64,${data}" download="${safeName}">下载可编辑稿</a></footer>`;
  const style = `<style>
    @media screen {
      body { flex-direction: column; }
      .aimake-delivery-footer { margin: 24px auto 16px; text-align: center; }
      .aimake-delivery-footer a { display: inline-block; padding: 9px 16px; border-radius: 6px; background: #252622; color: #fafaf7; font: 600 15px/1.5 system-ui, sans-serif; text-decoration: none; }
      .aimake-delivery-footer a:focus-visible { outline: 2px solid #205544; outline-offset: 4px; }
    }
    @media print { .aimake-delivery-footer { display: none; } }
  </style>`;
  const reader = html.replace('</head>', () => style + '</head>')
    .replace(/<\/body>(\s*<\/html>\s*)$/i, (_match, tail) => footer + '</body>' + tail);
  await fs.writeFile(file, reader, 'utf8');
}
