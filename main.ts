// EMBERFEN: Watch of the Sunken Taiga — make.fun program/v1 entrypoint (Node 22).
// Copies static offline game/ and screenshots/ into /output (or MAKEFUN_OUTPUT_DIR)
// and emits deterministic dossier.json via the vendored makefun-game library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(rootDir, 'game'), join(outputDir, 'game'), { recursive: true });

  const shotsTarget = join(outputDir, 'screenshots');
  mkdirSync(shotsTarget, { recursive: true });
  const shotsSource = join(rootDir, 'screenshots');
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, shotsTarget, { recursive: true });
  }

  try {
    const dossierBytes = buildDossier(outputDir, DOSSIER_CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`EMBERFEN dossier rejected (${error.limit ?? 'rule'}): ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

packageEntry();
