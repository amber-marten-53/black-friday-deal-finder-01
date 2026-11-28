import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// This entry reads the committed site and writes only to the designated output.
const repository = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const fromRepository = relative(repository, destination);
if (!fromRepository || (!fromRepository.startsWith('..' + '/') && !isAbsolute(fromRepository))) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be outside the source repository.');
}

function copySubmissionFolder(folder: string): void {
  const source = new URL(`./${folder}/`, import.meta.url);
  const target = resolve(destination, folder);
  mkdirSync(target, { recursive: true });
  for (const item of readdirSync(source, { withFileTypes: true })) {
    if (!item.isFile() && !item.isDirectory()) {
      throw new Error(`Unsupported submission entry: ${folder}/${item.name}`);
    }
    cpSync(new URL(item.name, source), resolve(target, item.name), { recursive: true });
  }
}

mkdirSync(destination, { recursive: true });
copySubmissionFolder('app');
copySubmissionFolder('screenshots');
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(resolve(destination, 'dossier.json'), dossier);
console.log('Hand-in complete: app/, screenshots/, dossier.json');
