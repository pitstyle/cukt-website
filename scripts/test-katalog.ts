import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MKIDN_CREDIT_EN, MKIDN_CREDIT_PL } from '../src/lib/katalog.ts';
import { hasla, KROTKIE, os, teczka, teksty, WYDANIE } from '../src/lib/czytelnia.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

// Adresy haseł są publiczne od grudnia 2026 i nie mogą zniknąć.
const ENTRY_SLUGS = [
  '120h-mega-techno-obecnosci', '36-hours', 'antyelekcja-technodemonstracja', 'cukt-urzad',
  'czyn-dla-miasta-bytow', 'dzien-sztuki', 'testy-na-cyborga-torun', 'infomaja',
  'klasa-iib-public-relation', 'lab-6-rodzina-cukt', 'ntsc-nowa-techno-scena', 'recepcja-1999-2025',
  'roland-miller', 'techno-party-pwssp-1997', 'technopera', 'testy-na-cyborga', 'virus',
  'wiktoria-cukt-kampania', 'young-polish-sculpture',
];

describe('katalog: dane', () => {
  it('ma dokładnie 19 teczek pod stałymi adresami', () => {
    assert.equal(hasla.length, 19);
    assert.equal(KROTKIE.length, 19);
    assert.deepEqual(hasla.map((h) => h.id).sort(), [...ENTRY_SLUGS].sort());
  });

  it('nie używa nazwy, którą Piotr wycofał z hasła 5', () => {
    assert.equal(/\b(here|tu) performance\b/i.test(JSON.stringify({ hasla, os })), false);
  });

  it('nie publikuje notatek redakcyjnych ani pełnego tekstu artykułów prasowych', () => {
    const wszystko = JSON.stringify(hasla);
    assert.equal(/\[(weryfikator|źródła)\]|NOTATK[AI] DLA REDAKCJI/.test(wszystko), false);
    for (const h of hasla) {
      for (const [n] of h.sek) assert.equal(/^(Prasa:|Do weryfikacji|Pytania do rozmowy)/.test(n), false, `${h.id}: ${n}`);
    }
  });

  it('ma wszystkie pliki zdjęć i nie zostawia zbędnych odwołań', () => {
    for (const h of hasla) {
      const obrazy = h.sek.flatMap(([, it]) => it).filter((x) => typeof x !== 'string');
      for (const f of [...h.foto, ...obrazy]) {
        const plik = (f as { img: [string, number, number] }).img[0];
        assert.ok(existsSync(join(ROOT, 'public', plik)), `${h.id}: ${plik}`);
      }
      assert.ok(teksty(h).length > 5);
      assert.match(teczka(h).tresc, /id="in-english"/, h.id);
    }
  });
});

describe('katalog: źródła strony', () => {
  it('keeps ARCHIVE in top nav and links /katalog from the /archive callout (Option A)', () => {
    const base = readFileSync(join(ROOT, 'src/layouts/Base.astro'), 'utf8');
    const archive = readFileSync(join(ROOT, 'src/pages/archive/index.astro'), 'utf8');
    assert.match(base, /href="\/archive"/);
    assert.match(base, /data-en="ARCHIVE"/);
    assert.match(base, /data-pl="ARCHIWUM"/);
    assert.equal(/href="\/katalog"/.test(base), false);
    assert.match(base, /\.nav-logo\s*\{[^}]*flex-shrink:\s*0/s);
    assert.match(base, /\.nav-links a\s*\{[^}]*white-space:\s*nowrap/s);
    assert.match(base, /@media \(max-width: 1099px\)/);
    assert.match(archive, /href="\/katalog"/);
    assert.match(archive, /class="katalog-callout"/);
    assert.match(archive, /19 opracowanych haseł C\.U\.K\.T\./);
  });

  it('uses the exact Polish MKiDN credit line', () => {
    assert.equal(MKIDN_CREDIT_PL, 'Zrealizowano w ramach stypendium Ministra Kultury i Dziedzictwa Narodowego');
    assert.equal(/Dofinansowano ze środków/i.test(MKIDN_CREDIT_PL + MKIDN_CREDIT_EN), false);
    const uklad = readFileSync(join(ROOT, 'src/layouts/Czytelnia.astro'), 'utf8');
    assert.match(uklad, /MKIDN_CREDIT_PL/);
    assert.match(uklad, /logo_mkidn_jasne\.png/);
  });

  it('jest oznaczone jako wydanie robocze, bez terminu rozliczenia', () => {
    assert.match(WYDANIE, /^Wydanie robocze/);
    assert.equal(/2027/.test(WYDANIE), false);
  });
});

const distIndex = join(DIST, 'katalog/index.html');
describe('built katalog pages', { skip: !existsSync(distIndex) }, () => {
  it('builds /katalog with all 19 entries, edition note and MKiDN credit', () => {
    const html = readFileSync(distIndex, 'utf8');
    for (const s of ENTRY_SLUGS) assert.ok(html.includes(`href="/katalog/${s}"`), s);
    assert.ok(html.includes(WYDANIE));
    assert.ok(html.includes(MKIDN_CREDIT_PL));
    assert.match(html, /logo_mkidn_jasne\.png/);
    assert.ok(existsSync(join(DIST, 'katalog/szukaj.json')));
  });

  it('builds every entry page with full text, edition note and credit', () => {
    for (const h of hasla) {
      const html = readFileSync(join(DIST, `katalog/${h.id}/index.html`), 'utf8');
      assert.ok(html.includes(`Teczka nr ${h.nr}`), h.id);
      assert.ok(html.includes(WYDANIE), h.id);
      assert.ok(html.includes(MKIDN_CREDIT_PL), h.id);
      assert.match(html, /id="in-english"/, h.id);
    }
  });

  it('redirects the retired address of entry 5', () => {
    const html = readFileSync(join(DIST, 'katalog/here-performance/index.html'), 'utf8');
    assert.match(html, /http-equiv=["']refresh["']/i);
    assert.match(html, /\/katalog\/testy-na-cyborga-torun/);
  });
});
