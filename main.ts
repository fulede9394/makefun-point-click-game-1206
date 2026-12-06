// The Lighthouse Keeper's Last Letter — hand-in program (Node 22, standard library only).
//
// It hands the entry in: mirror this repository's game/ and screenshots/ into the
// platform's output directory and write /output/dossier.json there with the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory is never removed itself — when it already holds files from an
// earlier run, only those contents are swept away first, so a grader-mounted /output
// stays mounted and usable.

import { existsSync, lstatSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The scorer's caps for this bounty: text is capped at 160 KiB; the rest refuse an
// entry the scorer would refuse (over 4 screenshots or one over 256 KiB; game/ over
// 993 entries or 48 MiB, or a path under game/ over 1000 bytes).
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Clear the contents of a directory that already exists, leaving the directory itself in place. */
function sweepContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

/** Copy one tree into another, file by file, creating directories as needed. */
function mirrorTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      mirrorTree(src, dst);
    } else if (entry.isFile()) {
      mkdirSync(dirname(dst), { recursive: true });
      copyFileSync(src, dst);
    } else {
      throw new Error(`main.ts: refusing to hand in ${src}: only plain files and directories may be handed in`);
    }
  }
}

/** True when path is a plain file we can read, false when it is missing or anything else. */
function isPlainFile(path: string): boolean {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

function handIn(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('main.ts: game/ is missing beside main.ts');
  if (!isPlainFile(join(gameDir, 'index.html'))) throw new Error('main.ts: game/index.html is missing');

  mkdirSync(targetDir, { recursive: true });
  sweepContents(targetDir);
  mirrorTree(gameDir, join(targetDir, 'game'));
  if (existsSync(shotsDir)) mirrorTree(shotsDir, join(targetDir, 'screenshots'));

  const dossier = buildDossier(targetDir, dossierCaps);
  writeFileSync(join(targetDir, 'dossier.json'), dossier);
  const shotCount = existsSync(join(targetDir, 'screenshots'))
    ? readdirSync(join(targetDir, 'screenshots')).filter((n) => !n.startsWith('.')).length
    : 0;
  console.log(`main.ts: handed in game/ + ${shotCount} screenshot(s) + dossier.json (${dossier.length} bytes) to ${targetDir}`);
}

try {
  handIn();
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
