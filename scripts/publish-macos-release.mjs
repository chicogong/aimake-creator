import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyAppcast } from './macos-appcast.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { version } = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const tag = 'v' + version;
assert.equal(process.env.GITHUB_REF, 'refs/tags/' + tag);
const repository = process.env.GITHUB_REPOSITORY;
assert.equal(repository, 'chicogong/aimake-creator');
const publicKey = (await fs.readFile(path.join(root, 'desktop/macos/sparkle-public-key.txt'), 'utf8')).trim();
const assets = path.join(root, 'dist-exports/release');
const names = await fs.readdir(assets);
const gh = (...args) => execFileSync('gh', ['release', ...args, '--repo', repository], { encoding: 'utf8' });
const release = () => JSON.parse(gh('view', tag, '--json', 'isDraft,assets'));
let initial;
try {
  initial = release();
} catch {
  // --verify-tag prevents accidentally creating the release at a different commit.
  gh('create', tag, '--verify-tag', '--draft', '--generate-notes', '--title', 'Aimake Studio ' + version);
  initial = release();
}

if (!initial.isDraft && initial.assets.some(asset => asset.name === 'appcast.xml')) {
  // A retry may rebuild byte-different ZIPs. Keep the original published installer and signed feed together.
  const downloaded = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-published-'));
  try {
    gh('download', tag, '--pattern', 'appcast.xml', '--pattern', 'Aimake-v' + version + '-macOS*.zip', '--dir', downloaded);
    await verifyAppcast(downloaded, version, publicKey);
  } finally {
    await fs.rm(downloaded, { recursive: true, force: true });
  }
} else {
  await verifyAppcast(assets, version, publicKey);
  // Check each uploaded object's digest, staging the signed feed only after the installer is available.
  const uploadOrder = [...names.filter(name => name !== 'appcast.xml'), 'appcast.xml'];
  for (const name of uploadOrder) {
    const file = path.join(assets, name);
    const digest = 'sha256:' + createHash('sha256').update(await fs.readFile(file)).digest('hex');
    const existing = initial.assets.find(asset => asset.name === name);
    if (existing?.state === 'uploaded' && existing.digest === digest) continue;
    assert.ok(!existing || initial.isDraft, 'A different asset is already public: ' + name);
    gh('upload', tag, file, ...(initial.isDraft ? ['--clobber'] : []));
    assert.equal(release().assets.find(asset => asset.name === name)?.digest, digest, 'Uploaded digest: ' + name);
  }
  if (initial.isDraft) {
    // Tag builds share a release queue. A delayed older tag must not move the users' update URL backwards.
    const stable = JSON.parse(gh('list', '--exclude-drafts', '--exclude-pre-releases', '--limit', '1', '--json', 'tagName'));
    const latest = stable.length ? JSON.parse(gh('view', '--json', 'tagName')).tagName : '';
    const prerelease = version.includes('-');
    const promote = !prerelease && (!latest || tag.localeCompare(latest, 'en', { numeric: true }) > 0);
    gh('edit', tag, '--draft=false', '--latest=' + promote, ...(prerelease ? ['--prerelease'] : []));
  }
}
console.log('Published and verified https://github.com/' + repository + '/releases/tag/' + tag);
