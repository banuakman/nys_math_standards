// npm run validate: the design-system rules, enforced in code.
//
// Tokens
//   T1 every semantic token has a $description with exactly one "Use for ..." and
//      one "Don't use for ..." sentence
//   T2 accent, notice and danger tokens each say, under "Don't use for", what the
//      other two families are for
//   T3 semantic names state purpose: no hue words
//   T4 primitive names are numeric scale steps (a short allowlist of named values)
//   T5 $deprecated is boolean or a reason string; a replacement must exist and
//      must not itself be deprecated
// Components (src/**, stories included, generated/ excluded)
//   C1 every var(--qb-*) is a semantic token that exists
//   C2 no primitive token, raw hex, rgb()/hsl() colour or raw px value
//      (a line marked "qb-exception: <reason>" is allowed and reported)
//   C3 tokens are used for their property: background-* on backgrounds,
//      content-* on text colour, border-* on borders and outlines, space-gap-*
//      on gap and margin, space-inset-* on padding
//   C4 every component and layout component has a story, a doc comment with
//      Use when / Don't use when / Options, and is exported from src/index.ts
//   C5 every optional prop that is not a callback declares a default
//   C6 no component accepts className or style
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenPaths } from './build-tokens.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const HUES = [
  'white', 'black', 'slate', 'gray', 'grey', 'zinc', 'red', 'orange', 'amber', 'yellow', 'lime',
  'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'pink', 'rose',
];
const NAMED_PRIMITIVES = new Set(['white', 'inter', 'system-mono', 'tabular-nums']);
const FAMILIES = {
  accent: /accent is for links, selection and the one primary action/,
  notice: /notice is for information that needs attention/,
  danger: /danger is for destructive actions and errors only/,
} as const;

export interface Finding {
  rule: string;
  file: string;
  line?: number;
  message: string;
}

type Tree = Record<string, unknown>;

function readJson(path: string): Tree {
  return JSON.parse(readFileSync(path, 'utf8')) as Tree;
}

function leaf(tree: Tree, path: string): Tree {
  return path.split('.').reduce<Tree>((node, key) => node[key] as Tree, tree);
}

function jsonFiles(dir: string): string[] {
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)) : [];
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** T1-T5 on the token source. */
export function validateTokens(tokensDir: string): Finding[] {
  const findings: Finding[] = [];
  const semanticNames = new Map<string, Tree>();
  for (const file of jsonFiles(join(tokensDir, 'semantic'))) {
    const tree = readJson(file);
    const rel = relative(ROOT, file);
    for (const path of tokenPaths(tree)) {
      const token = leaf(tree, path);
      semanticNames.set(path, token);
      const desc = token.$description;
      const name = path.replace(/\./g, '-');
      const m =
        typeof desc === 'string' ? desc.match(/^Use for ([^]+?)\.\s+Don't use for ([^]+?)\.$/) : null;
      if (!m || /Use for|Don't use for/.test(`${m[1]} ${m[2]}`)) {
        findings.push({ rule: 'T1', file: rel, message: `${name}: $description must be one "Use for ..." sentence then one "Don't use for ..." sentence.` });
      } else {
        const dont = m[2]!;
        for (const fam of Object.keys(FAMILIES) as Array<keyof typeof FAMILIES>) {
          if (!path.split('.').some((part) => part.split('-').includes(fam))) continue;
          for (const other of Object.keys(FAMILIES) as Array<keyof typeof FAMILIES>) {
            if (other !== fam && !FAMILIES[other].test(dont)) {
              findings.push({ rule: 'T2', file: rel, message: `${name}: "Don't use for" must say what ${other} is for.` });
            }
          }
        }
      }
      for (const part of path.split('.').flatMap((p) => p.split('-'))) {
        if (HUES.includes(part)) findings.push({ rule: 'T3', file: rel, message: `${name}: semantic names state purpose, not a hue ("${part}").` });
      }
      const dep = token.$deprecated;
      if (dep !== undefined && typeof dep !== 'boolean' && !(typeof dep === 'string' && dep.trim())) {
        findings.push({ rule: 'T5', file: rel, message: `${name}: $deprecated must be true/false or a reason string.` });
      }
    }
  }
  for (const [path, token] of semanticNames) {
    const replacedBy = ((token.$extensions as Tree | undefined)?.qb as Tree | undefined)?.replacedBy;
    if (replacedBy === undefined) continue;
    const target = typeof replacedBy === 'string' ? semanticNames.get(replacedBy) : undefined;
    if (!target) findings.push({ rule: 'T5', file: 'tokens/semantic', message: `${path}: replacedBy "${String(replacedBy)}" is not a semantic token path.` });
    else if (target.$deprecated) findings.push({ rule: 'T5', file: 'tokens/semantic', message: `${path}: replacedBy "${String(replacedBy)}" is itself deprecated.` });
    if (!token.$deprecated) findings.push({ rule: 'T5', file: 'tokens/semantic', message: `${path}: has replacedBy but is not marked $deprecated.` });
  }
  for (const file of jsonFiles(join(tokensDir, 'primitives'))) {
    const tree = readJson(file);
    for (const path of tokenPaths(tree)) {
      const last = path.split('.').pop()!;
      if (!/^\d+$/.test(last) && !NAMED_PRIMITIVES.has(last)) {
        findings.push({ rule: 'T4', file: relative(ROOT, file), message: `${path}: primitive names are numeric scale steps (e.g. slate.200, space.400).` });
      }
    }
  }
  return findings;
}

const COLOR_PROPS: Record<string, RegExp> = {
  background: /^(background|background-color)$/,
  content: /^(color|fill|stroke|caret-color|text-decoration-color)$/,
  border: /^(border|border-[a-z-]*color|border-(block|inline)(-start|-end)?|border-(top|right|bottom|left)|outline|outline-color)$/,
};

/** C1-C3 on one source file's text. */
export function validateSource(
  rel: string,
  text: string,
  semantic: Set<string>,
  primitive: Set<string>,
): { findings: Finding[]; exceptions: Finding[] } {
  const findings: Finding[] = [];
  const exceptions: Finding[] = [];
  const isCss = rel.endsWith('.css');
  text.split('\n').forEach((line, i) => {
    const at = { file: rel, line: i + 1 };
    const code = isCss ? line.replace(/\/\*.*?\*\//g, '') : line.replace(/\/\/.*$/, '');
    const excepted = /qb-exception:\s*\S/.test(line);
    for (const m of code.matchAll(/var\(--qb-([a-z0-9-]+)\)/g)) {
      const name = m[1]!;
      if (primitive.has(name)) findings.push({ rule: 'C2', ...at, message: `--qb-${name} is a primitive; use a semantic token.` });
      else if (!semantic.has(name)) findings.push({ rule: 'C1', ...at, message: `--qb-${name} is not a token in generated/tokens.json.` });
    }
    const raw: string[] = [];
    if (/#[0-9a-fA-F]{3,8}\b/.test(code) && (isCss || /['"`]#[0-9a-fA-F]{3,8}\b/.test(code))) raw.push('raw hex colour');
    if (/\b(rgba?|hsla?|oklch|lab|lch)\(/.test(code)) raw.push('raw colour function');
    if (/(^|[^\w-])-?\d*\.?\d+px\b/.test(code)) raw.push('raw px value');
    if (raw.length) (excepted ? exceptions : findings).push({ rule: 'C2', ...at, message: `${raw.join(', ')}: use a semantic token.` });
    if (isCss) {
      for (const decl of code.matchAll(/(?:^|[{;])\s*([a-z-]+)\s*:\s*([^;{}]+)/g)) {
        const prop = decl[1]!;
        const value = decl[2]!;
        for (const m of value.matchAll(/var\(--qb-color-(background|content|border)-[a-z0-9-]+\)/g)) {
          const kind = m[1]!;
          if (!COLOR_PROPS[kind]!.test(prop)) {
            findings.push({ rule: 'C3', ...at, message: `${m[0]} is a ${kind} token used on "${prop}".` });
          }
        }
        for (const m of value.matchAll(/var\(--qb-space-(gap|inset)-[a-z0-9-]+\)/g)) {
          const kind = m[1]!;
          const ok = kind === 'gap' ? /^(gap|row-gap|column-gap|margin(-[a-z-]+)?)$/ : /^padding(-[a-z-]+)?$/;
          if (!ok.test(prop) && !/^--/.test(prop)) {
            findings.push({ rule: 'C3', ...at, message: `${m[0]} is a space-${kind} token used on "${prop}" (gap is for space between items, inset for padding).` });
          }
        }
      }
    }
  });
  return { findings, exceptions };
}

interface ManifestShape {
  components: Array<{
    name: string;
    file: string;
    useWhen: string | null;
    dontUseWhen: string | null;
    options: string | null;
    stories: string[];
    props: Array<{ name: string; required: boolean; default: string | null; type: string }>;
  }>;
}

/** C4-C6 from the generated manifest and src/index.ts. */
export function validateComponents(manifest: ManifestShape, indexSource: string): Finding[] {
  const findings: Finding[] = [];
  for (const c of manifest.components) {
    if (!c.stories.length) findings.push({ rule: 'C4', file: c.file, message: `${c.name} has no stories.` });
    if (!c.useWhen || !c.dontUseWhen || !c.options) {
      findings.push({ rule: 'C4', file: c.file, message: `${c.name}'s doc comment needs "Use when:", "Don't use when:" and "Options:".` });
    }
    const dir = c.file.split('/').slice(1, 3).join('/');
    if (!indexSource.includes(`'./${dir}'`)) findings.push({ rule: 'C4', file: 'src/index.ts', message: `${c.name} is not exported from src/index.ts.` });
    for (const p of c.props) {
      if (p.name === 'className' || p.name === 'style') {
        findings.push({ rule: 'C6', file: c.file, message: `${c.name} accepts ${p.name}; styling comes from tokens only.` });
      }
      const callback = /^on[A-Z]/.test(p.name) || p.type.includes('=>');
      if (!p.required && !callback && p.default === null) {
        findings.push({ rule: 'C5', file: c.file, message: `${c.name}.${p.name} is optional but declares no default (add a default or @default).` });
      }
    }
  }
  return findings;
}

export function runValidate(): { findings: Finding[]; exceptions: Finding[] } {
  const tokensJson = JSON.parse(readFileSync(join(ROOT, 'generated/tokens.json'), 'utf8')) as {
    tokens: Array<{ name: string }>;
  };
  const semantic = new Set(tokensJson.tokens.map((t) => t.name));
  const primitive = new Set(
    jsonFiles(join(ROOT, 'tokens/primitives')).flatMap((f) => tokenPaths(readJson(f)).map((p: string) => p.replace(/\./g, '-'))),
  );
  const findings = [...validateTokens(join(ROOT, 'tokens'))];
  const exceptions: Finding[] = [];
  for (const file of walk(join(ROOT, 'src'))) {
    if (!['.css', '.ts', '.tsx'].includes(extname(file))) continue;
    const r = validateSource(relative(ROOT, file), readFileSync(file, 'utf8'), semantic, primitive);
    findings.push(...r.findings);
    exceptions.push(...r.exceptions);
  }
  const manifest = JSON.parse(readFileSync(join(ROOT, 'generated/component-manifest.json'), 'utf8')) as ManifestShape;
  findings.push(...validateComponents(manifest, readFileSync(join(ROOT, 'src/index.ts'), 'utf8')));
  return { findings, exceptions };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { findings, exceptions } = runValidate();
  for (const e of exceptions) console.log(`allowed exception ${e.file}:${e.line}: ${e.message}`);
  for (const f of findings) console.error(`${f.rule} ${f.file}${f.line ? `:${f.line}` : ''}: ${f.message}`);
  if (findings.length) {
    console.error(`\nvalidate: ${findings.length} problem(s).`);
    process.exit(1);
  }
  console.log(`validate: tokens and components pass (${exceptions.length} marked exception(s)).`);
}
