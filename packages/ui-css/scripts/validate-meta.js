import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = join(__dirname, '../schema/component-meta.schema.json');
const COMPONENTS_DIR = join(__dirname, '../src/components');
const REPO_ROOT = join(__dirname, '../../..');

async function loadAjv() {
  const candidates = [
    join(REPO_ROOT, 'node_modules/ajv/dist/ajv.js'),
    join(REPO_ROOT, 'node_modules/.pnpm/ajv@8.17.1/node_modules/ajv/dist/ajv.js'),
    join(REPO_ROOT, 'node_modules/.pnpm/ajv@8.12.0/node_modules/ajv/dist/ajv.js'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      const mod = await import(pathToFileURL(p));
      return mod.default?.default || mod.default;
    }
  }
  return null;
}

export async function validateMeta() {
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8'));

  const AjvClass = await loadAjv();
  if (!AjvClass) {
    console.warn('  ⚠️  Ajv not found — skipping schema validation');
    return;
  }

  const ajv = new AjvClass({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);

  const folders = readdirSync(COMPONENTS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();

  let errorCount = 0;
  let checkedCount = 0;

  for (const folder of folders) {
    const metaPath = join(COMPONENTS_DIR, folder, `${folder}.meta.json`);
    if (!existsSync(metaPath)) continue;

    let meta;
    try {
      meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    } catch (e) {
      console.error(`  ✗ Invalid JSON in ${folder}.meta.json: ${e.message}`);
      errorCount++;
      continue;
    }

    // Files with todo items are works-in-progress; skip full validation
    if (meta.todo?.length) continue;

    checkedCount++;

    if (!validate(meta)) {
      const errs = validate.errors
        .map(e => `      ${e.instancePath || '(root)'} ${e.message}`)
        .join('\n');
      console.error(`  ✗ ${folder}.meta.json\n${errs}`);
      errorCount++;
    }
  }

  if (errorCount > 0) {
    throw new Error(`Meta validation failed: ${errorCount} file(s) with violations`);
  }

  console.log(`  ✓ ${checkedCount} meta.json file(s) validated`);
}

// Runnable standalone: node scripts/validate-meta.js
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  validateMeta().catch(e => {
    console.error(e.message);
    process.exit(1);
  });
}
