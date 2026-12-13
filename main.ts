// Tide & Tackle — the hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice in the grader; both runs must write the same bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces: keep the entry inside them or refuse loudly.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function treeProblems(dir) {
  const problems = [];
  const walk = (path, rel) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      const child = join(path, entry.name);
      if (!entry.isFile() && !entry.isDirectory()) problems.push(`${childRel}: not a plain file or directory`);
      if (Buffer.byteLength(childRel) > 1000) problems.push(`${childRel}: path over 1000 bytes`);
      if (entry.isDirectory()) walk(child, childRel);
    }
  };
  if (!existsSync(join(dir, 'game', 'index.html'))) problems.push('game/index.html is missing');
  walk(join(dir, 'game'), 'game');
  const shots = existsSync(join(dir, 'screenshots'))
    ? readdirSync(join(dir, 'screenshots')).filter((n) => !n.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`screenshots/${name}: bad file name`);
    if (lstatSync(join(dir, 'screenshots', name)).size > 262144) problems.push(`screenshots/${name} is over 256 KiB`);
  }
  return problems;
}

const problems = treeProblems(out);
if (problems.length > 0) {
  console.error('main.ts: entry refused before the dossier:');
  for (const p of problems) console.error(`  ${p}`);
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('main.ts: wrote dossier.json');
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
