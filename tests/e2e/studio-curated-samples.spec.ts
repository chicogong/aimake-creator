import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { startStudioServer } from '../../src/studio/studio-server.js';
import { CURATED_TECH_SAMPLES, recentNews } from '../../src/samples/catalog.js';

test('Studio opens the shared technology samples with local sources, artwork, and editable copies', async ({ page }) => {
  const workspaceDir = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-curated-samples-'));
  const deckPath = path.join(workspaceDir, 'original.deck.md');
  const original = '---\ntitle: My own work\n---\n\n# Keep this work\n';
  await fs.writeFile(deckPath, original);
  const studio = await startStudioServer({ deckPath, workspaceDir });
  try {
    await page.goto(studio.url);
    await expect(page.frameLocator('#preview-frame').getByRole('heading', { name: 'Keep this work' })).toBeVisible();

    await page.locator('#btn-open-samples').click();
    const gallery = page.locator('#gallery-samples-grid');
    const currentNews = recentNews(CURATED_TECH_SAMPLES);
    await expect(gallery.getByRole('article')).toHaveCount(currentNews.length);
    for (const [index, item] of currentNews.entries()) {
      await expect(gallery.getByRole('article').nth(index)).toContainText(item.news.publishedAt.slice(5).replace('-', '.'));
    }
    await expect.poll(() => gallery.locator('img').evaluateAll((images) =>
      images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0)
    )).toBe(true);

    if (currentNews.some(item => item.key === 'bonsai_27b')) {
      await gallery.getByRole('article').filter({ hasText: '27B 只占 5.9 GB？' })
        .getByRole('button', { name: '打开样稿', exact: true }).click();
    } else {
      const archived = await page.request.post(studio.url + '/api/samples/import', { data: { id: 'bonsai_27b', mode: 'import' } });
      expect(archived.ok()).toBe(true);
      await page.reload();
    }
    const preview = page.frameLocator('#preview-frame');
    await expect(preview.getByRole('heading', { name: '27B 只占 5.9 GB？', exact: true })).toBeVisible();
    await expect(preview.locator('img.cover-backdrop').first()).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    expect(await fs.readFile(deckPath, 'utf8')).toBe(original);

    const state = await page.request.get(studio.url + '/api/state').then((res) => res.json());
    const samplePath = path.join(workspaceDir, state.activeDeckRel);
    const companion = await fs.readFile(path.join(path.dirname(samplePath), 'assets', 'compression.jpg'));
    expect(companion).toEqual(await fs.readFile('examples/news-bonsai-27b/assets/compression.jpg'));
    const noteRel = /cite: (sources\/bonsai-27b-[^/]+\/fact-check\.md)#L5-L8/.exec(state.rawMarkdown)?.[1];
    expect(noteRel).toBeTruthy();
    expect(await fs.readFile(path.join(workspaceDir, noteRel!), 'utf8')).toBe(
      await fs.readFile('examples/news-bonsai-27b/sources/fact-check.md', 'utf8'),
    );

    await page.locator('#source-list').getByRole('button', { name: /fact-check/ }).click();
    await expect(page.locator('#source-reader-content')).toContainText('Bonsai 2.5 27B · 事实卡');
    await page.getByRole('button', { name: '编辑', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Markdown 源码' })).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'Markdown 源码' })).toHaveValue(/# 27B/);

    const result = await page.request.post(studio.url + '/api/export', { data: { format: 'png' } });
    expect(result.ok()).toBe(true);
    const { artifacts } = await result.json();
    expect(artifacts).toHaveLength(4);
    const exported = await fs.readFile(artifacts[0]);
    expect(exported.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(exported.readUInt32BE(16) * 4).toBe(exported.readUInt32BE(20) * 3);
  } finally {
    await studio.close();
    await fs.rm(workspaceDir, { recursive: true, force: true });
  }
});
