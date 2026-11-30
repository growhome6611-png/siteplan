import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';

const out = 'dist';
const defaultClientId = '14365016820-rhlfhvlgqd218891j83bc55jal8pme65.apps.googleusercontent.com';
const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || defaultClientId;
const defaultFolder = (process.env.GOOGLE_DRIVE_FOLDER || '').trim();
if (clientId && !/^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$/.test(clientId)) {
  throw new Error('GOOGLE_CLIENT_ID phải là OAuth Client ID dành cho Web application.');
}
await rm(out, { recursive: true, force: true });
await cp('public', out, { recursive: true });
await mkdir(out + '/vendor', { recursive: true });
await cp('vendor/mpp', out + '/vendor/mpp', { recursive: true });
await cp('node_modules/cfb/LICENSE', out + '/vendor/mpp/CFB-LICENSE.txt');
await build({
  entryPoints: ['scripts/cfb-entry.mjs'],
  outfile: out + '/assets/cfb.js',
  format: 'esm',
  bundle: true,
  minify: true,
  target: 'es2020',
  legalComments: 'inline'
});
execFileSync(process.execPath, [
  'node_modules/tailwindcss/lib/cli.js', '-i', 'scripts/input.css',
  '-o', out + '/assets/siteplan.css', '--minify'
], { stdio: 'inherit' });
await writeFile(out + '/assets/config.js',
  'window.SITEPLAN_CONFIG = ' + JSON.stringify({ googleClientId: clientId, defaultFolder }) + ';\n');

const files = (await readdir(out, { recursive: true }))
  .filter((path) => /\.(html|js|css|png|webmanifest)$/.test(path))
  .sort();
const template = await readFile('scripts/service-worker.js', 'utf8');
const hash = createHash('sha256').update(template);
for (const file of files) hash.update(await readFile(out + '/' + file));
const worker = template.replace('__CACHE_NAME__', 'siteplan-' + hash.digest('hex').slice(0, 16))
  .replace('__APP_PATHS__', JSON.stringify(files.map((file) => '/' + file)));
await writeFile(out + '/sw.js', worker);
