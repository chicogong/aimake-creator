import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { buildStaticSite } from '../../src/site/site-builder.js';
import { parseDeckMarkdown } from '../../src/renderer/deck-parser.js';
import { compileDeckToHtml } from '../../src/renderer/html-compiler.js';
import { readCoverImage } from '../../src/renderer/cover-image.js';
import { CURATED_TECH_SAMPLES, recentNews } from '../../src/samples/catalog.js';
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
  const files: Record<string, { path: string; type: string }> = {
    '/': { path: 'index.html', type: 'text/html; charset=utf-8' },
    '/playground/': { path: 'playground/index.html', type: 'text/html; charset=utf-8' },
    '/samples/news-bonsai-27b/compression.jpg': { path: 'samples/news-bonsai-27b/compression.jpg', type: 'image/jpeg' },
    '/samples/news-genie-4/weather-shift.jpg': { path: 'samples/news-genie-4/weather-shift.jpg', type: 'image/jpeg' },
    ...Object.fromEntries(CURATED_TECH_SAMPLES.flatMap(work =>
      [work.cover, work.secondaryCover].filter((file): file is string => Boolean(file))
        .map(file => ['/brand/' + file, { path: 'brand/' + file, type: 'image/webp' }])
    )),
  };
  server = createServer(async (req, res) => {
    const route = files[new URL(req.url || '/', 'http://localhost').pathname];
    if (!route) {
      res.writeHead(404).end();
      return;
    }
    try {
      const content = await fs.readFile(path.join(outDir, route.path));
      res.writeHead(200, { 'Content-Type': route.type }).end(content);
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

test('expires news in an existing site build while keeping explicit sample links usable', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T00:00:00Z'));
  await page.goto(baseUrl);
  await expect(page.locator('#works')).toBeHidden();
  await expect(page.locator('#news-empty')).toBeVisible();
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
    await importer.locator('input[type=file]').setInputFiles({
      name: 'bonsai.deck.md', mimeType: 'text/markdown', buffer: portable,
    });
    await expect(page.locator('#chat-input')).toBeFocused();
    await expect(preview.getByRole('img', { name: '封面背景图' })).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    const { activeDeckRel } = await page.request.get(studio.url + '/api/state').then(res => res.json());
    expect(await fs.readFile(path.join(workspaceDir, activeDeckRel))).toEqual(portable);
    expect(await fs.readFile(deckPath, 'utf8')).toBe(existing);

    await page.goto(baseUrl + '/playground/');
    await page.locator('#pg-draft-file').setInputFiles({
      name: 'bonsai.deck.md', mimeType: 'text/markdown', buffer: portable,
    });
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
  const drawer = page.getByRole('complementary', { name: '作品来源' });
  await expect(drawer.getByRole('listitem')).toHaveCount(3);
  await expect(drawer.getByRole('link').first()).toHaveAttribute('href', /sources\/fact-check\.md#L5-L8$/);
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
