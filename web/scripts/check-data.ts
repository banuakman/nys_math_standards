// Runs before `next build`. Fails the build if /data changed without a new data stamp, or if any
// record references a standard missing from data/standards.json (the data module throws).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStandardSummaries } from '../src/data';

const here = path.dirname(fileURLToPath(import.meta.url));
execFileSync(process.execPath, ['--import', 'tsx', path.join(here, 'stamp.ts'), '--check'], { stdio: 'inherit' });

const all = await getStandardSummaries();
console.log(`PASS every record's standards exist in data/standards.json (${all.length} standards)`);
