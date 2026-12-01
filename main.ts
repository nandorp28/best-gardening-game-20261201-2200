// main.ts — hand in the Sunpetal Acres entry.
// Copies game/ and screenshots/ from beside this file into the output
// directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts. The output directory comes only from
// MAKEFUN_OUTPUT_DIR (default /output): never from the working directory
// or from this file's own path. Two runs write identical bytes.

import { buildDossier } from './vendor/makefun-game.ts';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir).sort();
  for (const entry of entries) {
    const src = join(srcDir, entry);
    const dest = join(destDir, entry);
    const stat = statSync(src);
    if (stat.isDirectory()) {
      copyTreeSorted(src, dest);
    } else if (stat.isFile()) {
      copyFileSync(src, dest);
    } else {
      throw new Error(`main.ts: refusing non-regular entry ${src}`);
    }
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error(`main.ts: game/ not found at ${gameDir}`);
  if (!existsSync(shotsDir)) throw new Error(`main.ts: screenshots/ not found at ${shotsDir}`);

  const outGame = resolve(outDir, 'game');
  const outShots = resolve(outDir, 'screenshots');
  mkdirSync(outDir, { recursive: true });
  copyTreeSorted(gameDir, outGame);
  copyTreeSorted(shotsDir, outShots);

  // The gate needs 3 or 4 screenshots: fail loudly here instead of
  // handing in an entry the scorer would refuse.
  const shotCount = readdirSync(outShots).filter((name) => !name.startsWith('.')).length;
  if (shotCount < 3 || shotCount > 4) {
    throw new Error(`main.ts: expected 3 or 4 screenshots, found ${shotCount}`);
  }

  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${dossier.length} bytes to ${join(outDir, 'dossier.json')}`);
}

try {
  main();
} catch (err) {
  console.error(`main.ts: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
