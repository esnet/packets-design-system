import { glob } from 'glob';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Build component registry by scanning CSS files under src/components.
 * Returns a map of PascalCase component name → { name, kebabName, cssPath }.
 */
export async function buildComponentRegistry() {
  const componentsDir = path.join(__dirname, '../src/components');
  const cssFiles = await glob('*/*.css', { cwd: componentsDir });

  const registry = {};

  for (const file of cssFiles) {
    const kebabName = path.basename(file, '.css');
    const name = toPascalCase(kebabName);

    registry[name] = {
      name,
      kebabName,
      cssPath: path.join(componentsDir, file),
    };

    console.log(`✓ Registered ${name}`);
  }

  return registry;
}

function toPascalCase(str) {
  return 'Pkts' + str.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const registry = await buildComponentRegistry();
  console.log('\n📋 Component Registry:\n');
  console.log(JSON.stringify(registry, null, 2));
}
