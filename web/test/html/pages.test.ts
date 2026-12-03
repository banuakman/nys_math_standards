// Fetches built pages as plain HTML, the way a crawler or a browser with JavaScript off gets them,
// and checks the summary sentence and every table row are in it. Run `npm run build` first.
import { existsSync, readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getFormerStandards, getStandardDetail } from '@/data';
import { summarySentence } from '@/lib/format';

const OUT = path.join(__dirname, '..', '..', 'out');
let server: Server;
let base = '';

beforeAll(async () => {
  if (!existsSync(path.join(OUT, 'index.html'))) throw new Error('out/ is missing: run `npm run build -w web` first');
  server = createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? '/').split('?')[0]!);
    const file = path.join(OUT, url.endsWith('/') ? url + 'index.html' : url);
    if (!file.startsWith(OUT) || !existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/plain' }).end(readFileSync(file));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server?.close());

const decode = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** The rows of the table whose caption starts with the given text. */
function tableRows(html: string, captionStart: string): string[] {
  const tables = html.split('<table').slice(1);
  const t = tables.find((x) => decode(x).includes(`>${captionStart}`));
  if (!t) return [];
  const body = t.split('<tbody>')[1]!.split('</tbody>')[0]!;
  return body.split('<tr').slice(1);
}

async function get(p: string): Promise<string> {
  const res = await fetch(base + p);
  expect(res.status).toBe(200);
  return decode(await res.text());
}

describe('built pages read without JavaScript', () => {
  it.each(['NY-7.RP.2b', 'NY-7.RP.2'])('/standard/%s/ has its summary sentence and every row', async (code) => {
    const d = (await getStandardDetail(code))!;
    const html = await get(`/standard/${code}/`);
    expect(html).toContain(summarySentence(code, d.own.totalAsked, d.own.released, d.own.years));
    // A parent page starts with its sub-standards included.
    const view = d.withChildren ?? d.own;
    const scope = d.withChildren ? `${code} and its sub-standards` : code;
    const rows = tableRows(html, `Released questions on ${scope}`);
    expect(rows).toHaveLength(view.rows.length);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of view.rows) expect(html).toContain(`${r.year} released questions (PDF)`);
    expect(tableRows(html, `Questions on ${scope} by year`)).toHaveLength(view.years.length);
  });

  it('/former/ has each former standard, its sentence and every row', async () => {
    const html = await get('/former/');
    for (const d of await getFormerStandards()) {
      const code = d.standard.code;
      expect(html).toContain(summarySentence(code, d.own.totalAsked, d.own.released, d.own.years));
      expect(tableRows(html, `Released questions on ${code}`)).toHaveLength(d.own.rows.length);
    }
  });

  it('the acceptance counts are on the pages', async () => {
    for (const [code, n] of [['NY-7.G.1', 21], ['NY-7.RP.2', 1], ['NY-7.RP.2a', 15], ['NY-7.RP.2b', 24], ['NY-7.RP.2c', 14], ['NY-7.RP.2d', 11], ['NY-7.EE.4b', 27]] as const) {
      const html = await get(`/standard/${code}/`);
      expect(html).toContain(`${code} was tested ${n} time${n === 1 ? '' : 's'} on New York State Grade 7 math tests`);
    }
  });
});
