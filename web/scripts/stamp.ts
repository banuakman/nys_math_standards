// web/data-stamp.json records when /data was last rebuilt, for the "last updated" date on
// every page. It holds the date and a SHA-256 of the JSON files in /data.
//   npm run stamp -w web          write a new stamp (today's date) after rebuilding the data
//   npm run stamp:check -w web    fail if /data changed since the stamp was written (CI, prebuild)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(here, '..', '..', 'data');
const STAMP = path.join(here, '..', 'data-stamp.json');

export function hashData(): string {
  const h = createHash('sha256');
  for (const f of readdirSync(DATA).filter((n) => n.endsWith('.json')).sort()) {
    h.update(f + '\0');
    h.update(readFileSync(path.join(DATA, f)));
    h.update('\0');
  }
  return h.digest('hex');
}

const sha256 = hashData();
if (process.argv.includes('--check')) {
  const stamp = JSON.parse(readFileSync(STAMP, 'utf8')) as { data_built: string; sha256: string };
  if (stamp.sha256 !== sha256) {
    console.error('FAIL web/data-stamp.json is out of date: /data changed. Run `npm run stamp -w web` and commit it.');
    process.exit(1);
  }
  console.log(`PASS data stamp matches /data (built ${stamp.data_built})`);
} else {
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(STAMP, JSON.stringify({ data_built: today, sha256 }, null, 2) + '\n');
  console.log(`Wrote web/data-stamp.json (${today})`);
}
