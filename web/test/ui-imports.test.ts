// /web builds its UI only from the design system: no other UI library, no deep imports into the
// design system's source, no className or style, and no CSS except app/globals.css (page base
// styles from semantic tokens).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import tokens from '../../design-system/generated/tokens.json';

const SRC = path.join(__dirname, '..', 'src');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(SRC);
const code = files.filter((f) => /\.(ts|tsx)$/.test(f));

// Packages /web may import. Anything else (a UI kit, Base UI, TanStack) fails.
const ALLOWED = [
  /^react$/,
  /^react-dom/,
  /^next(\/|$)/,
  /^@qb\/design-system$/,
  /^@qb\/design-system\/tokens\.css$/,
  /^@fontsource-variable\/inter$/,
  /^schema-dts$/,
  /^node:/,
  /^@\//,
  /^\.\.?\//,
];

describe('/web imports UI only from the design system', () => {
  it.each(code.map((f) => [path.relative(SRC, f), f]))('%s', (_rel, file) => {
    const text = readFileSync(file, 'utf8');
    const specs = [...text.matchAll(/(?:import|export)[^'"]*?from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g)].map((m) => m[1] ?? m[2]!);
    const bad = specs.filter((s) => !ALLOWED.some((re) => re.test(s)));
    expect(bad, `not allowed: ${bad.join(', ')}`).toEqual([]);
    const cssImports = specs.filter((s) => s.endsWith('.css') && s !== '@qb/design-system/tokens.css' && s !== './globals.css');
    expect(cssImports).toEqual([]);
    expect(text).not.toMatch(/\bclassName\s*=/);
    expect(text).not.toMatch(/\bstyle\s*=\s*\{/);
  });

  it('has no CSS file except app/globals.css', () => {
    expect(files.filter((f) => f.endsWith('.css')).map((f) => path.relative(SRC, f))).toEqual(['app/globals.css']);
  });

  it('globals.css uses semantic tokens only, no raw values', () => {
    const css = readFileSync(path.join(SRC, 'app', 'globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const names = new Set((tokens as { tokens: Array<{ name: string }> }).tokens.map((t) => t.name));
    for (const m of css.matchAll(/var\(--qb-([a-z0-9-]+)\)/g)) expect(names.has(m[1]!), m[1]).toBe(true);
    const decls = [...css.matchAll(/([a-z-]+)\s*:\s*([^;]+);/g)];
    for (const [, prop, value] of decls) {
      if (prop === 'margin' && value!.trim() === '0') continue;
      expect(value, `${prop}: ${value}`).toMatch(/^var\(--qb-[a-z0-9-]+\)$/);
    }
  });
});
