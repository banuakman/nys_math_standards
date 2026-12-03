// npm run check:contrast: measures the WCAG 2.2 contrast ratio of every pair in
// checks/contrast-pairs.json using the resolved values in generated/tokens.json.
// Fails on a required pair below its minimum, on an unknown token, and when a
// content-* token (other than disabled) appears in no pair.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export interface Pair {
  foreground: string;
  background: string;
  usedIn: string;
  kind: 'text' | 'non-text';
  minimum: number;
  level: 'required' | 'advisory';
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => channel(parseInt(h!, 16))) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export function checkContrast(pairs: Pair[], values: Map<string, string>) {
  const rows = pairs.map((p) => {
    const fg = values.get(p.foreground);
    const bg = values.get(p.background);
    if (!fg || !bg) return { ...p, ratio: NaN, pass: false, error: `unknown token ${!fg ? p.foreground : p.background}` };
    const ratio = Math.floor(contrast(fg, bg) * 100) / 100;
    return { ...p, ratio, pass: ratio >= p.minimum, error: null as string | null };
  });
  const covered = new Set(pairs.map((p) => p.foreground));
  const uncovered = [...values.keys()].filter(
    (n) => n.startsWith('color-content-') && n !== 'color-content-disabled' && !covered.has(n),
  );
  return { rows, uncovered };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const tokens = JSON.parse(readFileSync(join(ROOT, 'generated/tokens.json'), 'utf8')) as {
    tokens: Array<{ name: string; value: string; type: string | null }>;
  };
  const values = new Map(tokens.tokens.filter((t) => t.type === 'color').map((t) => [t.name, t.value]));
  const { pairs } = JSON.parse(readFileSync(join(ROOT, 'checks/contrast-pairs.json'), 'utf8')) as { pairs: Pair[] };
  const { rows, uncovered } = checkContrast(pairs, values);
  let failed = 0;
  for (const r of rows) {
    const status = r.error ? 'ERROR' : r.pass ? 'pass' : r.level === 'required' ? 'FAIL' : 'advisory-fail';
    if (status === 'FAIL' || status === 'ERROR') failed++;
    console.log(
      `${status.padEnd(13)} ${String(r.ratio.toFixed(2)).padStart(5)}:1 (min ${r.minimum}) ${r.foreground} on ${r.background}  [${r.usedIn}]${r.error ? ` ${r.error}` : ''}`,
    );
  }
  for (const n of uncovered) {
    failed++;
    console.log(`ERROR         ${n} is used for text but appears in no pair in checks/contrast-pairs.json`);
  }
  if (failed) {
    console.error(`\ncheck:contrast: ${failed} required pair(s) fail.`);
    process.exit(1);
  }
  const adv = rows.filter((r) => !r.pass).length;
  console.log(`\ncheck:contrast: all ${rows.length - adv} required pairs meet WCAG AA${adv ? `; ${adv} advisory pair(s) below 3:1, see docs/gaps.md` : ''}.`);
}
