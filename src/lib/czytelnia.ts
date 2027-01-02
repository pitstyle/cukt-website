/**
 * Czytelnia akt: internetowe wydanie katalogu C.U.K.T.
 * Dane: src/data/katalog.json, generowane z katalogu Piotra (DOCX) skryptem eks.py w archiwum CUKTAI.
 * Nie poprawiać tekstów tutaj: poprawki idą do DOCX, potem nowy katalog.json.
 */
import dane from '../data/katalog.json' with { type: 'json' };

type Img = [string, number, number];
export type Foto = { img: Img; p: string };
export type Obraz = Foto & { et: string; pelny?: { id: string; tytul: string; tekst: string[][] } };
export type Haslo = {
  nr: string; id: string; tytul: string; lata: string; rok: string; miejsca: string;
  tworcy: string[][]; inni: string[][]; sek: [string, (string | Obraz)[]][]; foto: Foto[];
};

export const hasla = dane.hasla as unknown as Haslo[];
export const os = dane.os as string[][];
export const WYDANIE = 'Wydanie robocze, 29 grudnia 2026';
export const KROTKIE = ['Urząd', '120 godzin', 'Antyelekcja', '36 Hours', 'Testy: Toruń', 'N.T.S.C.', 'VIRUS', 'Roland Miller', 'Orońsko', 'Bytów', 'Testy na Cyborga', 'Technopera', 'Infomaja', 'Rodzina C.U.K.T.', 'Techno party', 'Dzień Sztuki', 'Klasa IIb', 'Wiktoria Cukt', 'Muzea'];
const LISTY = new Set(['Materiał', 'Białe plamy', 'Wersje i dokumenty']);

export const E = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const syg = (h: Haslo) => `C.U.K.T./${h.nr}/${h.rok}`;
export const LOGO = '<svg aria-hidden="true"><use href="#logo"/></svg>';

const obraz = (f: Foto, lazy = true) =>
  `<img src="${E(f.img[0])}" width="${f.img[1]}" height="${f.img[2]}" alt="${E(f.p)}"${lazy ? ' loading="lazy"' : ''}>`;

export const teksty = (h: Haslo): string[] =>
  h.sek.flatMap(([, i]) => i.flatMap((x) => (typeof x === 'string' ? x : [x.p, ...(x.pelny?.tekst.map((w) => w.join(' ')) ?? [])])))
    .concat(h.tworcy.flat(), h.inni.flat(), h.miejsca, h.tytul);

export function polka(): string {
  const g = hasla.map((h) => teksty(h).join('').length + h.foto.length * 900);
  const max = Math.max(...g);
  return hasla.map((h, i) =>
    `<a href="/katalog/${h.id}" data-t="${h.id}" style="--g:${(1 + (3 * g[i]) / max).toFixed(2)}" title="${E(h.tytul)}"><span class="grz"><b>${h.nr}</b><span>${E(KROTKIE[i])}</span></span><span class="dz">${LOGO}</span></a>`).join('');
}

export function rejestr(): string {
  return hasla.map((h) =>
    `<li data-t="${h.id}"><a href="/katalog/${h.id}"><span class="n">${h.nr}</span>${h.foto[0] ? `<img class="f" src="${E(h.foto[0].img[0])}" alt="" loading="lazy">` : '<span class="f"></span>'}<span class="t"><strong>${E(h.tytul)}</strong><small>${E(h.lata)}</small><small class="traf"></small></span><small class="m">${E(h.miejsca.split(' · ').slice(0, 3).join(' · ').slice(0, 120))}</small><svg class="p jest-pieczec" role="img" aria-label="Zapoznano się"><use href="#logo"/></svg></a></li>`).join('');
}

export function osCzasu(): string {
  const lata = [...new Set(os.map((r) => r[0]))];
  return lata.map((rok) =>
    `<section><h3>${E(rok)}</h3><ul>${os.filter((r) => r[0] === rok).map((r) =>
      `<li><time>${E(r[1])}</time><span>${E(r[2])}</span><span>${r[3].split(',').map((n) => {
        const h = hasla[Number(n) - 1];
        return `<a href="/katalog/${h.id}" aria-label="Teczka ${h.nr}">${h.nr}</a>`;
      }).join('')}</span></li>`).join('')}</ul></section>`).join('');
}

const cytat = (t: string) => {
  const [q, o = ''] = t.split('… ');
  return `<div class="cyt"><span>${E(q)}…</span><div>${o.split(' · ').map((a) => {
    const m = a.match(/^(.+) \((\d[^()]*)\)$/);
    return m ? `<p>${E(m[1])}<small>karta ${E(m[2])}</small></p>` : `<p>${E(a)}</p>`;
  }).join('')}</div></div>`;
};

/** Cała treść teczki jako HTML: działa i drukuje się także bez JavaScriptu. */
export function teczka(h: Haslo) {
  const spis: { id: string; n: string }[] = [];
  const galeria: Foto[] = [...h.foto];
  const sek = (n: string, html: string, c = '') => {
    const id = n === 'In English' ? 'in-english' : n === 'Białe plamy' ? 'biale-plamy' : `p${spis.length + 1}`;
    spis.push({ id, n });
    return `<section id="${id}"${c ? ` class="${c}"` : ''}${n === 'In English' ? ' lang="en"' : ''}><h2>§ ${spis.length}. ${E(n)}</h2>${html}</section>`;
  };
  let tresc = '';
  for (const [n, it] of h.sek) {
    let x: string;
    if (n === 'Białe plamy') {
      x = `<ul class="bp">${it.map((t) => `<li><span>${E(t)}</span><button class="guz" type="button" data-z>Wiem coś o tym</button></li>`).join('')}</ul>`;
    } else if (n === 'Cytaty z kart') {
      x = it.map((t) => cytat(t as string)).join('');
    } else {
      const lista = LISTY.has(n);
      x = it.map((t) => {
        if (typeof t !== 'string') {
          galeria.push(t);
          const ai = t.et === 'OBRAZ AI';
          return `<figure class="rys${ai ? ' ai' : ''}"><button type="button" data-f="${galeria.length - 1}">${obraz(t)}</button><figcaption><b>${ai ? 'Obraz AI' : t.et === 'DOK.' ? 'Dokument' : 'Rysunek'}</b> ${E(t.p)}</figcaption>${t.pelny ? `<details class="pelny" id="${E(t.pelny.id)}"><summary>${E(t.pelny.tytul)}</summary><div>${t.pelny.tekst.map((w) => `<p>${w.map(E).join(' <br>')}</p>`).join('')}</div></details>` : ''}</figure>`;
        }
        return lista ? `<li>${E(t)}</li>` : `<p>${E(t)}</p>`;
      }).join('');
      if (lista) x = `<ul class="l">${x}</ul>`;
    }
    tresc += sek(n, x, n === 'W skrócie' ? 'skr' : '');
    if (n === 'Fakty' && h.foto.length > 1) {
      tresc += sek('Załączniki fotograficzne', `<ul class="zal" tabindex="0" aria-label="Zdjęcia, przewijaj w bok">${h.foto.slice(1).map((f, i) =>
        `<li><button type="button" data-f="${i + 1}">${obraz(f)}</button><p class="pod"><b>Fot. ${i + 2}</b> ${E(f.p)}</p></li>`).join('')}</ul>`);
    }
  }
  if (h.inni.length) {
    tresc += sek('Uczestnicy i świadkowie', `<table class="osob"><tbody>${h.inni.map((o) => `<tr><td>${E(o[0])}</td><td>${E(o[1])}</td></tr>`).join('')}</tbody></table>`);
  }
  const f0 = h.foto[0];
  return {
    tresc,
    spis: spis.map((s, i) => `<a href="#${s.id}">§ ${i + 1}. ${E(s.n)}</a>`).join(''),
    zdjecie: f0 ? `<figure class="duze"><button type="button" data-f="0">${obraz(f0, false)}</button><figcaption><b>Fot. 1</b> ${E(f0.p)}</figcaption></figure>` : '',
    metryka: `<dl class="met"><div><dt>Daty</dt><dd>${E(h.lata)}</dd></div><div><dt>Miejsce</dt><dd>${h.miejsca.split(' · ').map((x) => `<p>${E(x)}</p>`).join('')}</dd></div><div><dt>Twórcy</dt><dd>${h.tworcy.map((o) => `<p><b>${E(o[0])}</b>, ${E(o[1])}</p>`).join('')}</dd></div></dl>`,
  };
}

export const opis = (h: Haslo) => {
  const t = String(h.sek.find((s) => s[0] === 'W skrócie')?.[1][0] ?? h.tytul);
  return t.length > 200 ? t.slice(0, 197).replace(/\s\S*$/, '') + '…' : t;
};
