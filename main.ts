// Entrypoint for The Gilded Aviary: copies game/ and screenshots/ into the output directory
// and writes dossier.json with the kit's buildDossier. Node 22+, standard library only.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  const target = join(out, dir);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  cpSync(join(here, dir), target, { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`The Gilded Aviary: wrote ${join(out, 'dossier.json')} (${dossier.byteLength} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`The Gilded Aviary: dossier refused: ${err.message}`);
  process.exitCode = 1;
}
