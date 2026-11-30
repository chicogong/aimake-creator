#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

async function verifyInstalledApp(appPath, workspace) {
  const resources = path.join(appPath, 'Contents', 'Resources');
  const cli = path.join(resources, 'dist', 'cli.js');
  const localModules = path.join(await fs.realpath(resources), 'node_modules') + path.sep;
  const playwright = createRequire(cli).resolve('playwright/package.json');
  const playwrightCore = createRequire(playwright).resolve('playwright-core/package.json');
  for (const dependency of [playwright, playwrightCore]) {
    if (!(await fs.realpath(dependency)).startsWith(localModules)) {
      throw new Error('The installed app must resolve Playwright from its own bundle.');
    }
  }

  await fs.mkdir(workspace);
  const displayTitle = 'Aimake installer verification';
  const deck = path.join(workspace, 'installer-check.deck.md');
  const output = path.join(workspace, 'installer-check.html');
  await fs.writeFile(
    deck,
    [
      '---',
      'title: Installer check',
      'template: xhs-swiss-grid',
      '---',
      '',
      '# ' + displayTitle,
      '',
      '- Rendered with the packaged CLI.',
      '',
    ].join('\n'),
    'utf8'
  );

  const env = { ...process.env, PATH: '/usr/bin:/bin:/usr/sbin:/sbin' };
  delete env.NODE_PATH;
  delete env.NODE_OPTIONS;
  const opts = { cwd: workspace, env, encoding: 'utf8', timeout: 20_000 };
  execFileSync(process.execPath, [cli, '--version'], opts);
  execFileSync(process.execPath, [cli, 'render', deck, '-f', 'html', '-o', output], opts);
  if (!(await fs.readFile(output, 'utf8')).includes(displayTitle)) {
    throw new Error('The installed CLI did not render the verification deck.');
  }
  execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', appPath]);
}

async function verifyInstallers(dmgFile, zipFile) {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'aimake-installer-check-'));
  const mount = path.join(temp, 'mount');
  const expanded = path.join(temp, 'zip');
  let mounted = false;
  try {
    await fs.mkdir(mount);
    execFileSync('/usr/bin/hdiutil', ['verify', dmgFile]);
    execFileSync('/usr/bin/hdiutil', ['attach', '-readonly', '-nobrowse', '-mountpoint', mount, dmgFile]);
    mounted = true;
    await verifyInstalledApp(path.join(mount, 'Aimake.app'), path.join(temp, 'dmg-workspace'));

    execFileSync('/usr/bin/ditto', ['-x', '-k', zipFile, expanded]);
    await verifyInstalledApp(path.join(expanded, 'Aimake.app'), path.join(temp, 'zip-workspace'));
  } finally {
    if (mounted) execFileSync('/usr/bin/hdiutil', ['detach', mount]);
    await fs.rm(temp, { recursive: true, force: true });
  }
}

async function main() {
  if (process.platform !== 'darwin') {
    throw new Error(`Aimake DMG installer build requires macOS (current platform: ${process.platform})`);
  }

  const pkgJsonPath = path.join(repoRoot, 'package.json');
  const pkg = JSON.parse(await fs.readFile(pkgJsonPath, 'utf8'));
  const version = String(pkg.version || '2.0.0');

  const { values } = parseArgs({ options: { out: { type: 'string' } } });
  const outDir = path.resolve(values.out ?? path.join(repoRoot, 'dist-desktop'));
  const appPath = path.join(outDir, 'Aimake.app');
  const dmgRoot = path.join(outDir, 'dmg-staging');
  const dmgFile = path.join(outDir, `Aimake-v${version}-macOS.dmg`);
  const zipFile = path.join(outDir, `Aimake-v${version}-macOS.zip`);

  process.stdout.write(`Step 1: Building native Aimake.app bundle...\n`);
  execFileSync(process.execPath, [path.join(__dirname, 'build-macos-app.mjs'), '--out', outDir], {
    stdio: 'inherit',
    cwd: repoRoot,
  });

  process.stdout.write(`\nStep 2: Preparing DMG staging environment...\n`);
  await fs.rm(dmgRoot, { recursive: true, force: true });
  await fs.mkdir(dmgRoot, { recursive: true });

  // Copy Aimake.app
  execFileSync('/bin/cp', ['-R', appPath, dmgRoot]);

  // Create Applications symlink for drag-and-drop installer
  const appSymlink = path.join(dmgRoot, 'Applications');
  try {
    await fs.symlink('/Applications', appSymlink);
  } catch (err) {
    execFileSync('/bin/ln', ['-s', '/Applications', appSymlink]);
  }

  process.stdout.write(`\nStep 3: Creating compressed UDZO Disk Image (DMG)...\n`);
  await fs.rm(dmgFile, { force: true });
  execFileSync(
    '/usr/bin/hdiutil',
    [
      'create',
      '-volname',
      `Aimake Studio v${version}`,
      '-srcfolder',
      dmgRoot,
      '-ov',
      '-format',
      'UDZO',
      dmgFile,
    ],
    { stdio: 'inherit' }
  );

  // Clean staging
  await fs.rm(dmgRoot, { recursive: true, force: true });

  // Step 4: Also create standard zip archive for portable use
  process.stdout.write(`\nStep 4: Creating standalone ZIP archive...\n`);
  await fs.rm(zipFile, { force: true });
  execFileSync('/usr/bin/ditto', ['-c', '-k', '--keepParent', appPath, zipFile]);

  process.stdout.write('\nStep 5: Verifying bundled runtime in the actual DMG and ZIP...\n');
  await verifyInstallers(dmgFile, zipFile);

  const dmgStat = await fs.stat(dmgFile);
  const zipStat = await fs.stat(zipFile);

  process.stdout.write(
    [
      `\n✅ Aimake macOS Installer Package Ready:`,
      `  DMG Installer : ${dmgFile} (${(dmgStat.size / (1024 * 1024)).toFixed(2)} MB)`,
      `  ZIP Archive   : ${zipFile} (${(zipStat.size / (1024 * 1024)).toFixed(2)} MB)`,
      `  Drag-and-Drop : Enabled (/Applications symlink included)`,
    ].join('\n') + '\n'
  );
}

main().catch((err) => {
  process.stderr.write(`DMG build failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
