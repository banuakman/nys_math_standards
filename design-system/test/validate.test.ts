// The validate rules catch what they claim to catch.
import { describe, expect, it } from 'vitest';
import { validateComponents, validateSource } from '../scripts/validate';
import { contrast } from '../scripts/check-contrast';

const semantic = new Set(['color-content-default', 'color-background-surface', 'space-gap-sm']);
const primitive = new Set(['color-slate-200', 'space-400']);
const rules = (css: string) => validateSource('x.module.css', css, semantic, primitive).findings.map((f) => f.rule);

describe('validate: component sources', () => {
  it('passes semantic tokens used on the right property', () => {
    expect(rules('.a { color: var(--qb-color-content-default); background: var(--qb-color-background-surface); }')).toEqual([]);
  });
  it('fails a token that does not exist', () => expect(rules('.a { gap: var(--qb-space-gap-huge); }')).toEqual(['C1']));
  it('fails a primitive token', () => expect(rules('.a { gap: var(--qb-space-400); }')).toEqual(['C2']));
  it('fails raw hex', () => expect(rules('.a { color: #0F172A; }')).toEqual(['C2']));
  it('fails raw px', () => expect(rules('.a { padding: 12px; }')).toEqual(['C2']));
  it('fails rgb()', () => expect(rules('.a { color: rgb(0 0 0); }')).toEqual(['C2']));
  it('fails a colour token on the wrong property', () =>
    expect(rules('.a { color: var(--qb-color-background-surface); }')).toEqual(['C3']));
  it('fails a space-gap token used as padding', () =>
    expect(rules('.a { padding: var(--qb-space-gap-sm); }')).toEqual(['C3']));
  it('allows a marked exception and reports it', () => {
    const r = validateSource('x.module.css', '.a { width: 1px; /* qb-exception: reason */ }', semantic, primitive);
    expect(r.findings).toEqual([]);
    expect(r.exceptions).toHaveLength(1);
  });
  it('fails raw hex in TSX strings', () => {
    const r = validateSource('x.tsx', "const c = '#ffffff';", semantic, primitive);
    expect(r.findings.map((f) => f.rule)).toEqual(['C2']);
  });
});

describe('validate: components', () => {
  const base = {
    name: 'Thing',
    file: 'src/components/Thing/Thing.tsx',
    useWhen: 'x',
    dontUseWhen: 'y',
    options: 'z',
    stories: ['Default'],
    props: [] as Array<{ name: string; required: boolean; default: string | null; type: string }>,
  };
  const index = "export * from './components/Thing';";
  it('passes a complete component', () => expect(validateComponents({ components: [base] }, index)).toEqual([]));
  it('fails a component with no stories or intent', () => {
    const r = validateComponents({ components: [{ ...base, stories: [], useWhen: null }] }, index);
    expect(r.map((f) => f.rule)).toEqual(['C4', 'C4']);
  });
  it('fails an optional prop without a default, and a className prop', () => {
    const r = validateComponents(
      {
        components: [
          {
            ...base,
            props: [
              { name: 'size', required: false, default: null, type: 'string' },
              { name: 'className', required: false, default: "''", type: 'string' },
            ],
          },
        ],
      },
      index,
    );
    expect(r.map((f) => f.rule).sort()).toEqual(['C5', 'C6']);
  });
});

describe('check:contrast', () => {
  it('matches known WCAG ratios', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(Math.floor(contrast('#0f172a', '#ffffff') * 100) / 100).toBe(17.85);
  });
});
