import path from 'node:path';
import { Marked, Renderer } from 'marked';

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function renderSourcePreview(source: string, markdown: boolean, sourceRel = ''): string {
  if (!markdown) return '<pre>' + escapeHtml(source) + '</pre>';

  const renderer = new Renderer();
  renderer.html = ({ text }) => escapeHtml(text);
  renderer.image = ({ text }) => escapeHtml(text);
  renderer.link = function ({ href, tokens }) {
    const label = this.parser.parseInline(tokens);
    if (!/^https?:\/\//i.test(href)) return label;
    return '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  };

  const body = source.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  const parser = new Marked({ renderer });
  parser.use({
    extensions: [{
      name: 'rawSnapshot',
      level: 'inline',
      start: text => text.indexOf('[[../raw/'),
      tokenizer(text) {
        const match = /^\[\[\.\.\/raw\/([^/\\|\]\r\n]+\.md)(?:\|([^\]\r\n]+))?\]\]/.exec(text);
        if (!match) return;
        const rel = path.posix.join(path.posix.dirname(sourceRel), '../raw', match[1]);
        if (!rel.startsWith('wiki/')) return;
        const label = match[2] && match[2] !== match[1] ? match[2] : '查看原始快照';
        return { type: 'rawSnapshot', raw: match[0], rel, label };
      },
      renderer(token) {
        return '<a href="#source-reader-content" data-snapshot-rel="' + escapeHtml(token.rel) +
          '">' + escapeHtml(token.label) + '</a>';
      },
    }],
  });
  return parser.parse(body, { async: false });
}
