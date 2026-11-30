import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { it, expect } from 'vitest';
import { distillWorkspace } from '../src/wiki/distill.js';

it('grounds the outline in current source lines, links the exact archived revision, and updates the index', async () => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-distill-'));
  const opts = { workspace, template: 'xhs-warm-magazine', locale: 'zh-CN' };
  try {
    expect((await distillWorkspace('雨量', opts)).excerptCount).toBe(0);
    expect(await fs.readFile(path.join(workspace, 'wiki/index.md'), 'utf8')).not.toContain('./雨量.md');
    await fs.mkdir(path.join(workspace, 'sources', 'lab'), { recursive: true });
    const file = path.join(workspace, 'sources/lab/rain.md');
    const original = '# 七月观测\n\n站点 A 在首轮采样里记录到 17 mm 降雨。\n';
    await fs.writeFile(file, original);
    await fs.writeFile(path.join(workspace, 'sources/other.md'), '# 另一项研究\n\n这次样本没有涉及站点 A。');
    const first = await distillWorkspace('sources/lab/rain.md', opts);
    expect(first).toMatchObject({ usedModel: false, method: 'extractive', excerptCount: 1, sourceCount: 1 });
    const brief = await fs.readFile(path.join(workspace, first.briefPath), 'utf8');
    expect(brief).toContain('17 mm');
    expect(brief).toContain('../sources/lab/rain.md#L3');
    const ref = brief.match(/\[快照\]\(([^)]+)#L(\d+)\)/)!;
    const snapshot = await fs.readFile(path.resolve(workspace, 'briefs', decodeURIComponent(ref[1])), 'utf8');
    expect(snapshot.split('\n')[Number(ref[2]) - 1]).toContain('17 mm');
    await fs.writeFile(file, original.replace('17 mm', '29 mm'));
    const updated = await distillWorkspace('sources/lab/rain.md', opts);
    const next = await fs.readFile(path.join(workspace, updated.briefPath), 'utf8');
    expect(next).toContain('29 mm');
    expect(next).not.toContain('17 mm');
    expect(await fs.readFile(path.join(workspace, updated.wikiPaths[0]), 'utf8')).toContain('29 mm');
    expect(await fs.readFile(path.join(workspace, 'wiki/index.md'), 'utf8')).toContain('七月观测');
    expect((await fs.readdir(path.join(workspace, 'raw'))).length).toBe(2);
    await expect(distillWorkspace('sources/missing.md', opts)).rejects.toThrow(/找不到/);
  } finally { await fs.rm(workspace, { recursive: true, force: true }); }
});
