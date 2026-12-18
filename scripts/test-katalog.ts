import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  DRAFT_BANNER_EN,
  DRAFT_BANNER_PL,
  MKIDN_CREDIT_EN,
  MKIDN_CREDIT_PL,
  splitKatalogBody,
  statusLabel,
} from '../src/lib/katalog.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const CONTENT = join(ROOT, 'src/content/katalog');

const ENTRY_SLUGS = [
  '120h-mega-techno-obecnosci',
  '36-hours',
  'antyelekcja-technodemonstracja',
  'cukt-urzad',
  'czyn-dla-miasta-bytow',
  'dzien-sztuki',
  'here-performance',
  'infomaja',
  'klasa-iib-public-relation',
  'lab-6-rodzina-cukt',
  'ntsc-nowa-techno-scena',
  'recepcja-1999-2025',
  'roland-miller',
  'techno-party-pwssp-1997',
  'technopera',
  'testy-na-cyborga',
  'virus',
  'wiktoria-cukt-kampania',
  'young-polish-sculpture',
] as const;

describe('katalog content collection sources', () => {
  it('stores exactly 19 markdown entries', () => {
    const files = readdirSync(CONTENT).filter((f) => f.endsWith('.md'));
    assert.equal(files.length, 19);
    for (const slug of ENTRY_SLUGS) {
      assert.ok(files.includes(`${slug}.md`), `missing ${slug}.md`);
    }
  });

  it('standardizes Adam Popek as współzałożyciel C.U.K.T. in people lines', () => {
    for (const slug of ENTRY_SLUGS) {
      const text = readFileSync(join(CONTENT, `${slug}.md`), 'utf8');
      const peopleBlock = text.match(/^people:\n([\s\S]*?)(?=^[a-z_]+:)/m)?.[1] ?? '';
      const popekLines = peopleBlock.split('\n').filter((l) => /Adam Popek/i.test(l));
      for (const line of popekLines) {
        assert.match(
          line,
          /współzałożyciel C\.U\.K\.T\./,
          `${slug} people line should use współzałożyciel C.U.K.T.: ${line}`,
        );
        assert.equal(/członek CUKT|urzędnik CUKT/i.test(line), false, `${slug}: ${line}`);
      }
    }
  });

  it('keeps technopera Haleh Abhari mention intact', () => {
    const text = readFileSync(join(CONTENT, 'technopera.md'), 'utf8');
    assert.match(text, /Haleh Abhari/);
  });

  it('splits bilingual body parts for an entry', () => {
    const text = readFileSync(join(CONTENT, 'technopera.md'), 'utf8');
    const body = text.replace(/^---[\s\S]*?---\n/, '');
    const parts = splitKatalogBody(body);
    assert.ok(parts.narrativePl.includes('## Fakty'));
    assert.ok(parts.english.toLowerCase().includes('technopera'));
    assert.ok(parts.researchPl.includes('Białe plamy'));
    assert.ok(parts.researchPl.includes('Pytania do rozmowy'));
    assert.ok(parts.summaryEn.length > 40);
    assert.equal(statusLabel('szkic', 'en'), 'DRAFT');
    assert.equal(statusLabel('szkic', 'pl'), 'SZKIC');
  });

  it('does not ship the raw export archive', () => {
    assert.equal(existsSync(join(ROOT, 'katalog-site-export-20261217.tar.gz')), false);
    assert.equal(existsSync(join(ROOT, 'uploads')), false);
  });
});

describe('katalog routes in source', () => {
  it('keeps ARCHIVE in top nav and links /katalog from the /archive callout (Option A)', () => {
    const base = readFileSync(join(ROOT, 'src/layouts/Base.astro'), 'utf8');
    const archive = readFileSync(join(ROOT, 'src/pages/archive/index.astro'), 'utf8');

    // Top nav: ARCHIVE stays; CATALOGUE/KATALOG removed from the desktop bar.
    assert.match(base, /href="\/archive"/);
    assert.match(base, /data-en="ARCHIVE"/);
    assert.match(base, /data-pl="ARCHIWUM"/);
    assert.equal(/href="\/katalog"/.test(base), false);
    assert.equal(/data-en="CATALOGUE"/.test(base), false);
    assert.equal(/data-pl="KATALOG"/.test(base), false);

    // Logo and multi-word nav items must not collapse or wrap.
    assert.match(base, /\.nav-logo\s*\{[^}]*flex-shrink:\s*0/s);
    assert.match(base, /\.nav-links a\s*\{[^}]*white-space:\s*nowrap/s);
    assert.match(base, /@media \(max-width: 1099px\)/);

    // Prominent /katalog callout at the top of /archive (EN + PL).
    assert.match(archive, /href="\/katalog"/);
    assert.match(archive, /class="katalog-callout"/);
    assert.match(archive, /19 curated C\.U\.K\.T\. works/);
    assert.match(archive, /19 opracowanych haseł C\.U\.K\.T\./);
    assert.match(archive, /Open Catalogue \(\/katalog\)/);
    assert.match(archive, /Otwórz Katalog \(\/katalog\)/);
  });

  it('uses the exact Polish MKiDN credit line', () => {
    assert.equal(
      MKIDN_CREDIT_PL,
      'Zrealizowano w ramach stypendium Ministra Kultury i Dziedzictwa Narodowego',
    );
    assert.equal(/Dofinansowano ze środków/i.test(MKIDN_CREDIT_PL), false);
    assert.equal(/Dofinansowano ze środków/i.test(MKIDN_CREDIT_EN), false);

    const indexPage = readFileSync(join(ROOT, 'src/pages/katalog/index.astro'), 'utf8');
    const entryPage = readFileSync(join(ROOT, 'src/pages/katalog/[slug].astro'), 'utf8');
    const base = readFileSync(join(ROOT, 'src/layouts/Base.astro'), 'utf8');
    assert.match(indexPage, /MkidnCredit/);
    assert.match(entryPage, /MkidnCredit/);
    assert.match(base, /Zrealizowano w ramach stypendium Ministra Kultury i Dziedzictwa Narodowego/);
    assert.match(base, /logo_mkidn\.png/);
  });

  it('includes working-draft banners in EN and PL without a deadline date', () => {
    assert.equal(
      DRAFT_BANNER_EN,
      'Working draft — archive catalogue under editing and verification.',
    );
    assert.equal(
      DRAFT_BANNER_PL,
      'Wersja robocza — katalog archiwalny w trakcie redakcji i weryfikacji.',
    );
    assert.ok(DRAFT_BANNER_EN.endsWith('editing and verification.'));
    assert.equal(/15 February 2027|February 15, 2027|15 lutego 2027|15\.02\.2027|2027-02-15/.test(DRAFT_BANNER_EN), false);
    assert.equal(/15 February 2027|February 15, 2027|15 lutego 2027|15\.02\.2027|2027-02-15/.test(DRAFT_BANNER_PL), false);
    const indexPage = readFileSync(join(ROOT, 'src/pages/katalog/index.astro'), 'utf8');
    const entryPage = readFileSync(join(ROOT, 'src/pages/katalog/[slug].astro'), 'utf8');
    assert.match(indexPage, /DraftBanner/);
    assert.match(entryPage, /DraftBanner/);
  });
});

function extractDraftBannerHtml(pageHtml: string): string {
  const match = pageHtml.match(/<aside class="draft-banner"[^>]*>[\s\S]*?<\/aside>/);
  assert.ok(match, 'expected a draft-banner aside');
  return match[0];
}

const BANNER_DEADLINE_RE = /15 February 2027|February 15, 2027|15 lutego 2027|15\.02\.2027|2027-02-15/;

const distIndex = join(DIST, 'katalog/index.html');
const distReady = existsSync(distIndex);

describe('built katalog pages', { skip: !distReady }, () => {
  it('builds /katalog with all 19 entry links, draft banner, and MKiDN credit', () => {
    const html = readFileSync(distIndex, 'utf8');
    assert.match(html, /CATALOGUE|KATALOG/);
    assert.ok(html.includes(DRAFT_BANNER_EN) || html.includes('WORKING DRAFT'));
    assert.match(html, /logo_mkidn\.png/);
    assert.match(html, /Zrealizowano w ramach stypendium Ministra Kultury i Dziedzictwa Narodowego/);
    for (const slug of ENTRY_SLUGS) {
      assert.match(html, new RegExp(`/katalog/${slug}`));
    }
  });

  it('builds every entry page with back-link and draft notice', () => {
    for (const slug of ENTRY_SLUGS) {
      const rel = `katalog/${slug}/index.html`;
      assert.ok(existsSync(join(DIST, rel)), `missing ${rel}`);
      const html = readFileSync(join(DIST, rel), 'utf8');
      assert.match(html, /href="\/katalog"/);
      assert.ok(html.includes(DRAFT_BANNER_EN) || html.includes('WORKING DRAFT'));
      assert.match(html, /logo_mkidn\.png/);
      assert.equal(/Dofinansowano ze środków/i.test(html), false);
    }
  });

  it('omits the February 2027 deadline from draft banners on built katalog pages', () => {
    const pages = [
      distIndex,
      ...ENTRY_SLUGS.map((slug) => join(DIST, `katalog/${slug}/index.html`)),
    ];
    for (const pagePath of pages) {
      const html = readFileSync(pagePath, 'utf8');
      const banner = extractDraftBannerHtml(html);
      assert.ok(banner.includes(DRAFT_BANNER_EN) || banner.includes(DRAFT_BANNER_PL));
      assert.equal(
        BANNER_DEADLINE_RE.test(banner),
        false,
        `draft banner must not contain a February 2027 deadline: ${pagePath}`,
      );
      assert.equal(/15 lutego 2027/.test(banner), false);
      assert.equal(/15 February 2027/.test(banner), false);
    }
  });

  it('keeps technopera entry mentioning Haleh Abhari', () => {
    const html = readFileSync(join(DIST, 'katalog/technopera/index.html'), 'utf8');
    assert.match(html, /Haleh Abhari/);
  });
});
