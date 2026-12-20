// Runs before every build (decision 25).
//   Public build (QB_QUESTION_CONTENT unset): removes web/public/questions, so no question image
//   can reach the output.
//   Private build: checks questions.json against data/items.json, then copies the images to
//   web/public/questions/<grade>/<year>/<id>.png.
import { cpSync, existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTENT_ENV, checkRecords, type ContentRecord } from '../src/lib/questionImages';

const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGET = path.join(WEB, 'public', 'questions');
const dir = process.env[CONTENT_ENV];

rmSync(TARGET, { recursive: true, force: true });
if (!dir) {
  console.log(`Public build: no question images (${CONTENT_ENV} is not set).`);
  process.exit(0);
}

const src = path.resolve(dir);
const records = JSON.parse(readFileSync(path.join(src, 'questions.json'), 'utf8')) as ContentRecord[];
const items = JSON.parse(readFileSync(path.join(WEB, '..', 'data', 'items.json'), 'utf8')) as Array<{ id: string }>;
const problems = checkRecords(records, new Set(items.map((i) => i.id)));
for (const r of records) {
  const file = path.join(src, r.image.path);
  if (!existsSync(file) || !statSync(file).isFile()) problems.push(`${r.id}: ${r.image.path} not found`);
}
if (problems.length) {
  for (const p of problems) console.error('FAIL ' + p);
  process.exit(1);
}
for (const r of records) cpSync(path.join(src, r.image.path), path.join(TARGET, r.image.path));
console.log(`Private build: copied ${records.length} question images from ${src}.`);
