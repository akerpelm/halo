import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const { build } = createRequire(`${root}/packages/react/package.json`)('esbuild');
const out = resolve(process.argv[2] ?? `${here}/out`);

const result = await build({
  entryPoints: [`${here}/main.tsx`],
  bundle: true,
  minify: true,
  write: false,
  outdir: out,
  jsx: 'automatic',
  nodePaths: [`${root}/packages/react/node_modules`, `${root}/apps/site/node_modules`],
  loader: { '.woff2': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'error',
});

const text = (extension) => result.outputFiles.find((file) => file.path.endsWith(extension)).text;
const page = readFileSync(`${here}/index.html`, 'utf8')
  .replace('/*css*/', () => text('.css'))
  .replace('/*js*/', () => text('.js').replaceAll('</script', '<\\/script'));

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/index.html`, page);
console.log(`${out}/index.html`);
