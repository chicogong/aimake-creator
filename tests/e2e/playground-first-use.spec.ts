import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import JSZip from 'jszip';
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { buildStaticSite } from '../../src/site/site-builder.js';
import { parseDeckMarkdown } from '../../src/renderer/deck-parser.js';
import { compileDeckToHtml } from '../../src/renderer/html-compiler.js';
import { readCoverImage } from '../../src/renderer/cover-image.js';
import { CURATED_TECH_SAMPLES, newsExpiresAt, recentNews } from '../../src/samples/catalog.js';
import { startStudioServer } from '../../src/studio/studio-server.js';

const portraitDraft = [
  '---',
  'title: 试用草稿',
  'template: video-kinetic-reel',
  'aspect: 9:16',
  '---',
  '',
  '# 第一个画面',
  '- 先看第一张卡片',
  '',
  '---',
  '',
  '# 第二个画面',
  '- 接着看第二张卡片',
].join('\n');

let outDir: string;
let baseUrl: string;
let server: ReturnType<typeof createServer>;
const asOf = new Date('2026-11-30T12:00:00Z');

test.beforeAll(async () => {
  outDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-playground-'));
  await buildStaticSite(outDir, { asOf });
  const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
    '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  };
  server = createServer(async (req, res) => {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    const file = path.join(outDir, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
    try {
      const content = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(content);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  baseUrl = 'http://127.0.0.1:' + address.port;
});

test.afterAll(async () => {
  if (server) await new Promise<void>(resolve => server.close(() => resolve()));
  if (outDir) await fs.rm(outDir, { recursive: true, force: true });
});

test('the homepage downloads a portable example workspace with offline editions and their sources', async ({ page }) => {
  await page.goto(baseUrl);
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('link', { name: '下载科技图刊示例工作区（ZIP）' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('aimake-tech-journal.zip');
  const archive = await JSZip.loadAsync(await fs.readFile((await download.path())!));
  const files = Object.keys(archive.files);
  expect(files.filter(file => file.includes('/exports/') && file.endsWith('.html'))).toHaveLength(2);
  expect(files.filter(file => file.startsWith('科技图刊/decks/') && file.endsWith('.deck.md'))).toHaveLength(2);
  expect(await archive.file('科技图刊/wiki/补给飞船发射与捕获.md')?.async('string')).toContain('../sources/crs-25.md#L');
  expect(files.filter(file => file.endsWith('.json') || file.includes('.codex/'))).toEqual([]);
  expect(await archive.file('科技图刊/.aimake/last-opened-deck.txt')?.async('string')).toBe('decks/cygnus/xiaohongshu.deck.md\n');
});

test('homepage opens a shared technology sample with a photo and a portable Markdown export', async ({ page }) => {
  await page.clock.setFixedTime(asOf);
  await page.goto(baseUrl);
  await expect(page.locator('header.hero h1')).toHaveText(/尽管想象，\s*自由创作/);
  await expect(page.getByRole('link', { name: '开始创作', exact: true })).toHaveAttribute('href', '/playground/');
  await expect(page.locator('#works .featured-work')).toHaveCount(recentNews(CURATED_TECH_SAMPLES, asOf).length);
  const remix = page.locator('a[href*="sample=bonsai_27b"]').first();
  await expect(remix).toBeVisible();
  for (const selector of ['.hero-sample-cover', '.hero-sample-checklist']) {
    await expect.poll(() => page.locator(selector).evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await remix.click();
  const frame = page.frameLocator('#preview-frame');
  await expect(frame.getByRole('heading', { name: '27B 只占 5.9 GB？' })).toBeVisible();
  await expect(page.locator('.pg-brand .brand-token')).toBeVisible();
  await expect(page.locator('#template-select')).toHaveValue('xhs-warm-magazine');
  await expect(page.locator('#aspect-select')).toHaveValue('3:4');
  const image = frame.getByRole('img', { name: '层叠玻璃表现模型权重压缩，概念图' });
  await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.locator('#tab-mode-card').click();
  await page.locator('#card-title').fill('本地模型怎么试跑');
  await expect(frame.getByRole('heading', { name: '本地模型怎么试跑' })).toBeVisible();
  await expect(image).toBeVisible();

  const [markdownDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#btn-download-md').click(),
  ]);
  const portable = await fs.readFile((await markdownDownload.path())!, 'utf8');
  const deck = parseDeckMarkdown(portable);
  expect(portable).not.toContain('/samples/news-bonsai-27b/compression.jpg');
  expect(await readCoverImage(deck, deck.slides[0])).toMatch(/^data:image\/jpeg;base64,/);

  await page.locator('[data-sample-key="genie_4_weather"]').click();
  await expect(frame.getByRole('img', { name: '雨后海边观测站，AI 概念图' })).toBeVisible();
  await page.getByRole('button', { name: '预览', exact: true }).click();
  await page.locator('#pg-next-slide').click();
  await expect(frame.getByRole('heading', { name: '在场景里直接改天气' })).toBeVisible();
});

test('editing one title preserves every other byte of an imported narrated manuscript', async ({ page }) => {
  const original = await fs.readFile('examples/zh-creator-flywheel.deck.md', 'utf8');
  const heading = '# 为什么纯本地 LLM Wiki 是超级个体最深的护城河？';
  const updatedHeading = '# 更短的标题';
  const manuscript = original.replace(heading, [
    '<!-- opaque metadata: keep spacing | series: one -->',
    '![原图](./assets/figure-a.jpg)',
    '![另一张原图](./assets/figure-b.jpg)',
    '',
    heading + '   ',
  ].join('\n')).replaceAll('\n', '\r\n');
  await page.goto(baseUrl + '/playground/');
  await page.locator('#pg-draft-file').setInputFiles({ name: 'story.deck.md', mimeType: 'text/markdown', buffer: Buffer.from(manuscript) });
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  await page.locator('#card-title').fill(updatedHeading.slice(2));
  await page.reload();
  await expect(page.locator('#md-input')).toHaveValue(manuscript.replace(heading, updatedHeading).replaceAll('\r\n', '\n'));
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-download-md').click()]);
  expect(await fs.readFile((await download.path())!, 'utf8')).toBe(manuscript.replace(heading, updatedHeading));
});

test('card fields patch only the selected source ranges even on identical pages', async ({ page }) => {
  const raw = [
    '<!-- scene: source | eyebrow: FACTS  | cite: ./sources/research.md#L8 -->',
    '# Original  ', '## Intro', '', '* first', '', 'paragraph one', '',
    '![Protected image](./figure.jpg)', '',
    '::: speech', '# Spoken title', '- private speech', ':::', '',
    '<!-- internal instruction from my editor -->', '',
    'paragraph two', '', '- second', '',
    '~~~markdown', '# Fenced example', '---', '~~~',
  ].join('\n');
  const prefix = '---\ntitle: Sample\ntemplate: xhs-warm-magazine\n---\n\n' + raw + '\n\n----\n\n';
  const original = prefix + raw + '\n\n';
  await page.goto(baseUrl + '/playground/');
  await page.locator('#pg-draft-file').setInputFiles({ name: 'repeated.deck.md', mimeType: 'text/markdown', buffer: Buffer.from(original) });
  await page.getByRole('button', { name: '预览', exact: true }).click();
  await page.locator('#pg-next-slide').click();
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  const md = page.locator('#md-input');
  let expected = raw;
  await page.locator('#card-title').fill('Current only');
  expected = expected.replace('# Original', '# Current only');
  await expect(md).toHaveValue(prefix + expected + '\n\n');
  await page.locator('#card-subtitle').fill('Specific intro');
  expected = expected.replace('## Intro', '## Specific intro');
  await expect(md).toHaveValue(prefix + expected + '\n\n');
  await page.locator('#card-eyebrow').fill('EVIDENCE');
  expected = expected.replace('eyebrow: FACTS', 'eyebrow: EVIDENCE');
  await expect(md).toHaveValue(prefix + expected + '\n\n');
  await page.locator('#card-bullets').fill('amended\nsecond\nadded');
  expected = expected.replace('* first', '* amended').replace('- second', '- second\n- added');
  await expect(md).toHaveValue(prefix + expected + '\n\n');
  const extra = page.locator('#card-extra');
  await extra.fill((await extra.inputValue()).replace('paragraph two', 'amended paragraph'));
  expected = expected.replace('paragraph two', 'amended paragraph');
  await expect(md).toHaveValue(prefix + expected + '\n\n');
});

test('photo essay keeps live text and embeds both photos in the offline web and Studio readers', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl + '/playground/?sample=genie_4_weather');
  await page.locator('#pg-next-slide').click();
  const frame = page.frameLocator('#preview-frame');
  await expect(frame.locator('.essay-figure figcaption')).toHaveText('海岸观测站局部 · AI 概念图');
  const currentImage = frame.locator('.essay-figure img');
  await expect.poll(() => currentImage.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(1080);
  await page.locator('#btn-open-export').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '下载 HTML 作品' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('让雨停下来.html');
  const webHtml = await fs.readFile((await download.path())!, 'utf8');
  const deckPath = path.resolve('examples/news-genie-4/xiaohongshu.deck.md');
  const deck = parseDeckMarkdown(await fs.readFile(deckPath, 'utf8'), deckPath);
  const native = await compileDeckToHtml(deck, { standaloneReader: true });
  const network: string[] = [];
  await context.route(/^https?:/, route => { network.push(route.request().url()); return route.abort(); });
  const pages = [];
  for (const html of [webHtml, native.html]) {
    const reader = await context.newPage();
    await reader.setViewportSize({ width: 390, height: 844 });
    await reader.setContent(html);
    await expect(reader).toHaveTitle('让雨停下来');
    await expect(reader.locator('.photo-essay')).toHaveCount(4);
    await expect(reader.locator('.photo-essay:visible')).toHaveCount(4);
    const cover = reader.locator('.photo-essay').first();
    await expect.poll(async () => Math.round((await cover.boundingBox())!.width)).toBe(366);
    const figures = reader.locator('.photo-essay img');
    await expect(figures).toHaveCount(2);
    for (const figure of await figures.all()) {
      await expect(figure).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
      await expect.poll(() => figure.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(1080);
    }
    await expect(reader.locator('.metric-val').first()).toHaveText('720p');
    await expect(reader.getByRole('link', { name: 'Google DeepMind · 发布公告' })).toHaveAttribute('href', deck.slides[1]!.cite!);
    await expect(reader.getByText(/你可以沿路行走/)).toBeVisible();
    await expect(reader.locator('blockquote')).toContainText('让雨停下来。');
    const geometry = await reader.locator('.photo-essay').evaluateAll(slides => slides.map(slide => {
      const zone = slide.querySelector('.content-zone')!;
      const card = slide.getBoundingClientRect();
      const title = slide.querySelector('h1')!.getBoundingClientRect();
      return { clipped: zone.scrollHeight > zone.clientHeight + 2, titleY: Math.round(title.top - card.top) };
    }));
    expect(geometry.every(item => !item.clipped)).toBe(true);
    pages.push(geometry);
    await reader.close();
  }
  for (const [i, page] of pages[0]!.entries()) {
    expect(Math.abs(page.titleY - pages[1]![i]!.titleY)).toBeLessThan(3);
  }
  expect(network).toEqual([]);
});

test('a radar topic opens its shareable work with sources and remixes the complete story', async ({ page, context }) => {
  await page.clock.setFixedTime(asOf);
  await page.setViewportSize({ width: 390, height: 844 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(baseUrl);
  const path = '/works/genie-4-weather/';
  await expect(page.locator('#works a', { hasText: '让雨停下来' })).toHaveAttribute('href', path);
  await page.locator('#radar').getByRole('link', { name: '让雨停下来' }).click();
  await expect(page).toHaveURL(baseUrl + path);
  await expect(page.locator('.photo-essay')).toHaveCount(4);
  await expect.poll(() => page.locator('.work-nav').evaluate(el => el.getBoundingClientRect().width)).toBe(366);
  await expect.poll(() => page.locator('.photo-essay').first().evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(366, 0);
  await expect.poll(() => page.locator('.cover-backdrop').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('[property="og:url"]')).toHaveAttribute('content', 'https://aimake.cc' + path);
  await expect(page.locator('[property="og:image"]')).toHaveAttribute('content', 'https://aimake.cc/brand/showcase/genie-4-weather.webp');
  await expect(page.getByRole('link', { name: 'Google DeepMind · 发布原文' })).toHaveAttribute('href', /^https:\/\/blog.google\//);
  await page.getByRole('button', { name: '复制链接' }).click();
  await expect(page.getByRole('button', { name: '已复制' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(baseUrl + path);
  await page.getByRole('link', { name: '做同款' }).click();
  await expect(page).toHaveURL(/sample=genie_4_weather/);
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.getByRole('heading', { name: '让雨停下来' })).toBeVisible();
  await page.locator('#pg-next-slide').click();
  await expect(preview.getByRole('heading', { name: '在场景里直接改天气' })).toBeVisible();
});

test('the Cygnus reader and its remix keep both NASA photographs in the exported manuscript', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl + '/works/cygnus-xl/');
  const photos = [
    { slide: 0, file: 'launch.jpg' },
    { slide: 2, file: 'ohalo.jpg' },
  ];
  for (const { slide, file } of photos) {
    const picture = page.locator('.photo-essay').nth(slide).locator('img');
    await expect(picture).toHaveAttribute('src', '/samples/news-cygnus-xl/' + file);
    await expect.poll(() => picture.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  }
  await expect(page.locator('.essay-figure figcaption')).toContainText('Ohalo III');
  await page.getByRole('link', { name: '做同款' }).click();
  await expect(page).toHaveURL(/sample=cygnus_xl/);
  const preview = page.frameLocator('#preview-frame');
  for (const { slide, file } of photos) {
    if (slide > 0) {
      await page.locator('#pg-next-slide').click();
      await page.locator('#pg-next-slide').click();
    }
    const picture = preview.getByRole('img');
    await expect(picture).toHaveAttribute('src', baseUrl + '/samples/news-cygnus-xl/' + file);
    await expect.poll(() => picture.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  }
  await page.locator('#btn-open-export').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#btn-drawer-download-md button').click(),
  ]);
  const markdown = await fs.readFile((await download.path())!, 'utf8');
  const exported = parseDeckMarkdown(markdown);
  for (const { slide, file } of photos) {
    const original = await fs.readFile(path.join('examples/news-cygnus-xl/assets', file));
    expect(exported.slides[slide]!.imageUrl === 'data:image/jpeg;base64,' + original.toString('base64')).toBe(true);
  }
});

test('expires news in an existing site build while keeping explicit sample links usable', async ({ page }) => {
  const latest = recentNews(CURATED_TECH_SAMPLES, asOf)[0]!;
  await page.clock.setFixedTime(new Date(newsExpiresAt(latest.news)));
  await page.goto(baseUrl);
  await expect(page.locator('#works')).toBeHidden();
  await expect(page.locator('#news-empty')).toBeVisible();
  await expect(page.locator('.hero-sample-cover')).toBeVisible();
  await page.goto(baseUrl + '/playground/');
  await expect(page.locator('[data-sample-key="bonsai_27b"]')).toHaveCount(0);
  await page.goto(baseUrl + '/playground/?sample=bonsai_27b');
  await expect(page.frameLocator('#preview-frame').getByRole('heading', { name: '27B 只占 5.9 GB？' })).toBeVisible();
});

test('hands the same photo draft to local AI and reopens it in Playground', async ({ page }) => {
  await page.goto(baseUrl + '/playground/?sample=bonsai_27b');
  const preview = page.frameLocator('#preview-frame');
  await expect(preview.locator('.cover-backdrop')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(preview.locator('.cover-backdrop')).toHaveCSS('animation-name', 'none');

  await page.locator('#cover-background-file').setInputFiles('examples/news-ai-shopping/assets/shopping.jpg');
  await expect(preview.getByRole('img', { name: '封面背景图' })).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await page.locator('#pg-next-slide').click();
  await page.getByRole('button', { name: '本地 AI 改稿' }).click();
  const handoff = page.getByRole('dialog', { name: '在本地用 AI 改稿' });
  await expect(handoff.getByRole('link', { name: /在桌面端导入/ })).toHaveAttribute('href', 'aimake://pane/import-draft');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    handoff.getByRole('button', { name: '下载当前稿' }).click(),
  ]);
  const portable = await fs.readFile((await download.path())!);

  const workspaceDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-ai-handoff-'));
  const deckPath = path.join(workspaceDir, 'existing.deck.md');
  const existing = '---\ntitle: Existing work\n---\n\n# Keep me\n';
  await fs.writeFile(deckPath, existing);
  const studio = await startStudioServer({ workspaceDir, deckPath });
  try {
    await page.goto(studio.url);
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('aimake:deeplink', {
      detail: { url: 'aimake://pane/import-draft' },
    })));
    const importer = page.getByRole('dialog', { name: '导入原稿' });
    await expect(importer).toBeVisible();
    await importer.locator('#import-deck-file').setInputFiles({
      name: 'bonsai.deck.md', mimeType: 'text/markdown', buffer: portable,
    });
    await expect(page.locator('#chat-input')).toBeFocused();
    await expect(page.locator('[data-jump-slide="1"]')).toHaveAttribute('aria-current', 'page');
    await page.locator('[data-jump-slide="0"]').click();
    await expect(preview.getByRole('img', { name: '封面背景图' })).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    const { activeDeckRel } = await page.request.get(studio.url + '/api/state').then(res => res.json());
    expect(portable.toString('utf8')).toContain('# aimake:resume-page 2');
    expect(await fs.readFile(path.join(workspaceDir, activeDeckRel), 'utf8')).toBe(portable.toString('utf8').replace('# aimake:resume-page 2\n', ''));
    expect(await fs.readFile(deckPath, 'utf8')).toBe(existing);

    await page.goto(baseUrl + '/playground/');
    await page.locator('#pg-draft-file').setInputFiles({
      name: 'bonsai.deck.md', mimeType: 'text/markdown', buffer: portable,
    });
    await expect(page.locator('#pg-slide-indicator')).toHaveText(/02/);
    await page.locator('#pg-prev-slide').click();
    await expect(preview.getByRole('img', { name: '封面背景图' })).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  } finally {
    await studio.close();
    await fs.rm(workspaceDir, { recursive: true, force: true });
  }
});

test('sources appear as a quiet action only when the manuscript has citations', async ({ page }) => {
  await page.goto(baseUrl + '/playground/?sample=bonsai_27b');
  const sources = page.getByRole('button', { name: '来源 (3)', exact: true });
  await expect(sources).toBeVisible();
  await expect(sources).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await sources.click();
  const drawer = page.getByRole('dialog', { name: '作品来源' });
  await expect(drawer.getByRole('listitem')).toHaveCount(3);
  const firstNote = drawer.getByRole('link', { name: '编辑核验稿 · L5–8' });
  await expect(firstNote).toHaveAttribute('href', baseUrl + '/works/bonsai-27b/sources/#L5-L8');
  const [notes] = await Promise.all([page.waitForEvent('popup'), firstNote.click()]);
  await expect(notes.locator(':target')).toHaveAttribute('id', 'L5-L8');
  await expect(notes.getByRole('heading', { name: '发布与容量' })).toBeInViewport();
  await expect(notes.locator('#L8')).toHaveCSS('background-color', 'rgb(217, 233, 217)');
  await expect(notes.locator('#L9')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(notes.getByRole('link', { name: '发布原文' })).toHaveAttribute('href', /^https:\/\/prismml.com/);
  await notes.getByRole('link', { name: '← 27B 只占 5.9 GB？' }).click();
  await expect(notes).toHaveURL(baseUrl + '/works/bonsai-27b/');
  await notes.locator('#aimake-deck-root').getByRole('link', { name: '编辑核验稿 · L10–13' }).click();
  await expect(notes.locator(':target')).toHaveAttribute('id', 'L10-L13');
  await notes.close();
  await page.keyboard.press('Escape');
  await expect(sources).toHaveAttribute('aria-expanded', 'false');
  await expect(sources).toBeFocused();

  await page.locator('#tab-mode-source').click();
  await page.locator('#md-input').fill(portraitDraft);
  await expect(page.locator('#btn-toggle-context-drawer')).toBeHidden();
  await page.locator('#md-input').fill(portraitDraft.replace(
    '# 第一个画面',
    '<!-- scene: cover | cite: https://example.org/note -->\n# 第一个画面'
  ));
  await page.getByRole('button', { name: '来源 (1)', exact: true }).click();
  await expect(drawer.getByRole('link')).toHaveAttribute('href', 'https://example.org/note');
});

test('WeChat copy reports rich text, plain Markdown and blocked clipboard accurately', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(baseUrl + '/playground/?sample=cygnus_xl');
  await page.locator('#pg-next-slide').click();
  const copy = page.locator('#btn-copy-wechat');
  const toast = page.locator('#toast');
  await copy.click();
  await expect(toast).toContainText('已复制微信公众号富文本');
  const result = await page.evaluate(async () => {
    const item = (await navigator.clipboard.read())[0]!;
    const html = await (await item.getType('text/html')).text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return [...doc.querySelectorAll<HTMLElement>('.aimake-slide')].map(slide => ({
      title: slide.querySelector('h1')?.textContent, hidden: slide.style.display === 'none',
    }));
  });
  expect(result).toHaveLength(4);
  expect(result.some(slide => slide.hidden)).toBe(false);
  expect(result[2]!.title).toContain('怎么给根浇水');

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: navigator.clipboard.writeText.bind(navigator.clipboard) },
    });
  });
  await copy.click();
  await expect(toast).toContainText('已复制 Markdown 原稿');
  await page.evaluate(() => { Reflect.deleteProperty(navigator, 'clipboard'); });
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator('#md-input').inputValue());

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      write: () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')),
    } });
  });
  await copy.click();
  await expect(toast).toContainText('复制失败，请检查浏览器的剪贴板权限');
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  await copy.click();
  await expect(toast).toContainText('当前浏览器无法访问剪贴板');
});

test('linked presentation wins over an old draft and offers recovery', async ({ page }) => {
  await page.goto(baseUrl + '/playground/');
  await page.locator('#tab-mode-source').click();
  const markdown = page.locator('#md-input');
  await markdown.fill(portraitDraft);
  await expect(page.locator('#aspect-select')).toHaveValue('9:16');
  await page.reload();
  await page.locator('#tab-mode-source').click();
  await expect(markdown).toHaveValue(portraitDraft);

  await page.goto(baseUrl + '/playground/?sample=karpathy_wiki&template=xhs-swiss-grid&aspect=3%3A4&mode=play');
  await expect(page.locator('#editor-pane')).toBeHidden();
  await expect(page.locator('#template-select')).toHaveValue('xhs-swiss-grid');
  await expect(page.locator('#aspect-select')).toHaveValue('3:4');
  await expect(page.frameLocator('#preview-frame').getByRole('heading', { level: 1 }).first()).toContainText('LLM Wiki');
  await page.getByRole('button', { name: '恢复上次草稿' }).click();
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  await page.locator('#tab-mode-source').click();
  await expect(markdown).toHaveValue(portraitDraft);
  await expect(page.locator('#aspect-select')).toHaveValue('9:16');
});

test('narrow Playground restores the same remix after reload and exports the selected page at native aspect', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl + '/playground/?sample=bonsai_27b&template=xhs-warm-magazine&aspect=3%3A4');
  const frame = page.frameLocator('#preview-frame');
  const slide = frame.locator('#slide-0');
  await expect(slide).toBeVisible();
  await expect(page.locator('#editor-pane')).toBeHidden();
  const box = await slide.boundingBox();
  expect(box!.width).toBeGreaterThan(280);
  expect(box!.width / box!.height).toBeCloseTo(3 / 4, 2);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(391);

  await page.getByRole('button', { name: '编辑', exact: true }).click();
  await expect(page.locator('#editor-pane')).toBeVisible();
  await expect(page.locator('#stage-pane')).toBeHidden();
  const title = page.locator('#card-title');
  await title.fill('Model');
  await title.pressSequentially(' size');
  await page.getByRole('button', { name: '预览', exact: true }).click();
  await expect(frame.getByRole('heading', { name: 'Model size' })).toBeVisible();
  await page.reload();
  await expect(frame.getByRole('heading', { name: 'Model size' })).toBeVisible();
  await page.locator('#pg-next-slide').click();
  await page.locator('#pg-next-slide').click();
  await page.locator('#pg-view-mode').click();
  await page.locator('#btn-open-export').click();
  const drawerPng = page.getByRole('button', { name: '导出当前页 PNG', exact: true });
  const [download] = await Promise.all([page.waitForEvent('download'), drawerPng.click()]);
  expect(download.suggestedFilename()).toBe('slide-03.png');
  const content = await fs.readFile((await download.path())!);
  expect(content.subarray(1, 4).toString()).toBe('PNG');
  expect(content.readUInt32BE(16)).toBe(2160);
  expect(content.readUInt32BE(20)).toBe(2880);
  expect(content.length).toBeGreaterThan(6_000);
  await expect(page.getByRole('link', { name: '下载 slide-03.png' })).toBeVisible();
  await expect(drawerPng).toBeEnabled();

  await page.goto(baseUrl + '/playground/?sample=karpathy_wiki&template=xhs-swiss-grid');
  await expect(frame.getByRole('heading', { level: 1 }).first()).toContainText('LLM Wiki');
  await expect(page.getByRole('button', { name: '恢复上次草稿' })).toBeVisible();
});

test('PNG toolbar renders the built-in photo and paper templates retain readable dark palettes', async ({ page }) => {
  await page.goto(baseUrl + '/playground/?sample=bonsai_27b');
  let frame = page.frameLocator('#preview-frame');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#btn-export-png').click()]);
  const content = await fs.readFile((await download.path())!);
  const colors = await page.evaluate(async data => {
    const image = new Image();
    image.src = data;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0, 64, 64);
    const samples = ctx.getImageData(16, 20, 32, 32).data;
    return new Set(Array.from({ length: samples.length / 4 }, (_, i) =>
      samples.slice(i * 4, i * 4 + 3).join(',')
    )).size;
  }, 'data:image/png;base64,' + content.toString('base64'));
  expect(colors).toBeGreaterThan(100);

  const markdown = page.locator('#md-input');
  const manuscript = await markdown.inputValue();
  await page.locator('#tab-mode-source').click();
  await markdown.fill(manuscript.replace(/^---\n/, '---\ntheme: dark\n'));
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#pg-next-slide').click();
  for (const template of ['xhs-morandi-cream', 'xhs-apple-notes']) {
    await page.locator('#template-select').selectOption(template);
    frame = page.frameLocator('#preview-frame');
    const item = frame.locator('#slide-1 .bullet-list li').first();
    await expect(item).toBeVisible();
    await expect(item).toHaveCSS('color', 'rgb(241, 245, 249)');
    await expect(item).toHaveCSS('background-color', 'rgb(26, 30, 41)');
  }
});

test('blocked browser storage keeps an editable manuscript and explicit download', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage blocked'); };
    Storage.prototype.setItem = () => { throw new Error('Storage blocked'); };
  });
  await page.goto(baseUrl + '/playground/');
  await page.locator('#tab-mode-source').click();
  await page.locator('#md-input').fill(portraitDraft);
  await expect(page.locator('#draft-storage-status')).toContainText('请下载原稿');
  await page.locator('#btn-open-export').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#btn-drawer-download-md button').click(),
  ]);
  expect(await fs.readFile((await download.path())!, 'utf8')).toBe(portraitDraft);
});

test('appearance, preview controls and template choices work across keyboard and pointer', async ({ page }) => {
  await page.goto(baseUrl + '/playground/?sample=cygnus_xl');
  const source = page.locator('#md-input');
  const original = await source.inputValue();
  const footer = page.getByRole('contentinfo');
  const appearance = footer.getByRole('combobox', { name: '工坊外观' });
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    const preferences = await appearance.boundingBox();
    const toolbar = await footer.getByRole('toolbar', { name: '翻页与预览' }).boundingBox();
    expect(preferences!.x).toBeLessThanOrEqual(16);
    expect(preferences!.x + preferences!.width + 4).toBeLessThanOrEqual(toolbar!.x);
    expect(toolbar!.x + toolbar!.width).toBeLessThanOrEqual(width);
    expect(preferences!.y).toBeGreaterThan(toolbar!.y - preferences!.height);
  }
  await appearance.selectOption('paper');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
  const pageTheme = await page.frameLocator('#preview-frame').locator('html').getAttribute('data-theme');
  await appearance.selectOption('dark');
  await expect(page.frameLocator('#preview-frame').locator('html')).toHaveAttribute('data-theme', pageTheme!);
  await page.reload();
  await expect(appearance).toHaveValue('dark');
  await expect(page.locator('#pg-prev-slide')).toBeDisabled();
  await footer.getByRole('button', { name: '在当前页后新增卡片' }).click();
  await expect(page.locator('#pg-slide-indicator')).toHaveText('02 / 05');
  await expect(source).toHaveValue(/# 新卡片/);
  await footer.getByRole('button', { name: '复制当前页' }).click();
  await expect(page.locator('#pg-slide-indicator')).toHaveText('03 / 06');
  await footer.getByRole('button', { name: '删除当前页' }).click();
  await page.locator('#pg-prev-slide').click();
  await footer.getByRole('button', { name: '删除当前页' }).click();
  await expect(source).toHaveValue(original);
  const templates = page.getByRole('button', { name: '选择模板' });
  await templates.click();
  const dialog = page.getByRole('dialog', { name: '设计系统与模版画廊' });
  await expect(dialog.getByRole('button', { name: '关闭' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.locator('.drawer-card').last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(templates).toBeFocused();
  await templates.press('Enter');
  await dialog.locator('[data-drawer-apply="xhs-swiss-grid"]').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#template-select')).toHaveValue('xhs-swiss-grid');
  await page.locator('#pg-next-slide').focus();
  await page.keyboard.press('PageDown');
  await expect(page.locator('#pg-slide-indicator')).toHaveText('03 / 04');
  await page.keyboard.press('f');
  await expect(page.locator('body')).toHaveClass(/fullscreen-mode/);
  await page.keyboard.press('Escape');
  await expect(page.locator('body')).not.toHaveClass(/fullscreen-mode/);
});

test('homepage commands run from a blank directory and denied clipboard access selects the exact command', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('denied'); } } });
    document.execCommand = () => false;
  });
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-site-cli-'));
  const commandLine = path.resolve('dist/cli.js');
  const run = promisify(execFile);
  try {
    const commands: string[] = [];
    for (const lang of ['zh', 'en', 'ja', 'ko']) {
      await page.goto(baseUrl + '/' + lang + '/#cli');
      for (const [index, tab] of (await page.locator('[data-scenario-id]').all()).entries()) {
        await tab.click();
        const command = await page.locator('#terminal-active-cmd').innerText();
        expect(command).toMatch(/^aimake /);
        if (lang === 'zh') {
          commands.push(command);
          await run(process.execPath, [commandLine, ...command.split(' ').slice(1)], { cwd: directory });
        } else {
          expect(command).toBe(commands[index]);
        }
      }
    }
    const journal = path.join(directory, 'journal');
    const rendered = await fs.readFile(path.join(journal, 'exports/cygnus.html'), 'utf8');
    expect(rendered).toContain('空间站的货单');
    expect(rendered).toContain('data:image/jpeg;base64,');
    const receipt = JSON.parse(await fs.readFile(path.join(journal, 'exports/issue-01/receipt.json'), 'utf8'));
    expect(receipt.results.every((target: { status: string }) => target.status === 'packaged')).toBe(true);
    for (const file of ['.codex/config.toml', '.mcp.json', 'opencode.json']) {
      expect((await fs.stat(path.join(journal, file))).size).toBeGreaterThan(0);
    }
    await page.goto(baseUrl + '/zh/#cli');
    await page.locator('#btn-copy-terminal').click();
    await expect(page.getByRole('status')).toHaveText('请选中命令手动复制。');
    expect(await page.evaluate(() => getSelection()?.toString())).toBe(commands[0]);
    await page.goto(baseUrl + '/zh/templates/xhs-swiss-grid/');
    await page.locator('#detail-cli-copy').click();
    await expect(page.getByRole('status')).toHaveText('请选中命令手动复制。');
    expect(await page.evaluate(() => getSelection()?.toString())).toBe(await page.locator('.detail-cli-code').innerText());
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
