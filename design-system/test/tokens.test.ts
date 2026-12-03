// The token build: themes override the semantic tier only, and the generated
// files match the source.
import { mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { buildTokens } from '../scripts/build-tokens.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const dirs: string[] = [];

function tokensWithTheme(theme: object): string {
  const dir = mkdtempSync(join(tmpdir(), 'qb-tokens-'));
  dirs.push(dir);
  cpSync(join(ROOT, 'tokens'), dir, { recursive: true });
  writeFileSync(join(dir, 'themes', 'test.json'), JSON.stringify(theme));
  return dir;
}

afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

describe('token build', () => {
  it('emits only semantic tokens as CSS variables', async () => {
    const { css } = await buildTokens({ write: false });
    expect(css).toContain('--qb-color-background-surface:');
    expect(css).not.toMatch(/--qb-color-(slate|blue|amber|red|white)/);
    expect(css).not.toMatch(/--qb-space-\d/);
  });

  it('lets a theme override a semantic token, scoped to data-qb-theme', async () => {
    const tokensDir = tokensWithTheme({
      $extensions: { qb: { theme: 'test' } },
      color: { background: { page: { $value: '{color.white}' } } },
    });
    const { css, themes } = await buildTokens({ tokensDir, write: false });
    expect(themes).toContain('test');
    expect(css).toMatch(/\[data-qb-theme="test"\] \{\n {2}--qb-color-background-page: #ffffff;\n\}/);
  });

  it('rejects a theme that overrides a primitive', async () => {
    const tokensDir = tokensWithTheme({ color: { slate: { '50': { $value: '#000000' } } } });
    await expect(buildTokens({ tokensDir, write: false })).rejects.toThrow(/overrides primitive color\.slate\.50/);
  });

  it('rejects a theme that invents a token', async () => {
    const tokensDir = tokensWithTheme({ color: { background: { brand: { $value: '{color.white}' } } } });
    await expect(buildTokens({ tokensDir, write: false })).rejects.toThrow(/unknown token color\.background\.brand/);
  });
});
