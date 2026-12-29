{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const E = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LG = '<svg aria-hidden="true"><use href="#logo"/></svg>';
  let pam = {};
  try { pam = JSON.parse(localStorage.getItem('cukt_petent') || '{}'); } catch { /* bez pamięci */ }
  pam.nr ??= 100 + Math.floor(Math.random() * 8900);
  pam.p ??= {};
  const zapisz = () => { try { localStorage.setItem('cukt_petent', JSON.stringify(pam)); } catch { /* bez pamięci */ } };
  zapisz();
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  // półka i rejestr
  const q = $('#q');
  if (q) {
    $$('[data-t]').forEach((x) => x.classList.toggle('ma', !!pam.p[x.dataset.t]));
    const ile = $('#ile'), wiersze = $$('#lst > li'), wszystkich = wiersze.length;
    const stan = () => { ile.textContent = `Zapoznano się z ${wiersze.filter((l) => pam.p[l.dataset.t]).length} z ${wszystkich} teczek. Petent nr ${pam.nr}.`; };
    let akta;
    const pobierz = () => (akta ??= fetch('/katalog/szukaj.json').then((r) => { if (!r.ok) throw r.status; return r.json(); }).catch(() => { akta = undefined; return null; }));
    const szukaj = async () => {
      const f = q.value.trim().toLowerCase();
      if (f.length < 2) { wiersze.forEach((l) => { l.hidden = false; l.querySelector('.traf').textContent = ''; }); return stan(); }
      const A = await pobierz();
      if (f !== q.value.trim().toLowerCase()) return;
      if (!A) { ile.textContent = 'Wyszukiwarka chwilowo nieczynna. Proszę spróbować ponownie.'; return; }
      let n = 0;
      for (const l of wiersze) {
        const t = A[l.dataset.t].find((x) => x.toLowerCase().includes(f)), out = l.querySelector('.traf');
        l.hidden = !t; out.textContent = '';
        if (!t) continue;
        n++;
        const i = t.toLowerCase().indexOf(f), a = Math.max(0, i - 60), m = document.createElement('mark');
        m.textContent = t.slice(i, i + f.length);
        out.append((a ? '…' : '') + t.slice(a, i), m, t.slice(i + f.length, i + f.length + 80) + (t.length > i + f.length + 80 ? '…' : ''));
      }
      ile.textContent = n ? `Wydano teczek: ${n}.` : 'Brak akt w tej sprawie. Proszę podać inne słowo.';
    };
    q.addEventListener('focus', pobierz, { once: true });
    q.addEventListener('input', szukaj);
    szukaj();
  }

  // teczka
  const akta = $('#akta');
  if (akta) {
    const { id, syg } = akta.dataset;
    const pz = $('#pz');
    const pieczec = () => {
      const d = pam.p[id];
      pz.hidden = false;
      pz.innerHTML = `<div><h2>Potwierdzenie zapoznania się z aktami</h2><p>Sygn. ${E(syg)}<br>Petent nr ${E(pam.nr)}</p>${d ? '<p>Akta przeczytano. Teczka wraca na półkę z pieczęcią.</p>' : '<button class="guz cz" type="button" id="bum">Przystaw pieczęć</button>'}</div><div class="piec${d ? ' jest' : ''}">${d ? `<span>${LG}<br>Zapoznano się<br>${E(d)}</span>` : 'miejsce na pieczęć'}</div>`;
      $('#bum')?.addEventListener('click', () => {
        pam.p[id] = new Date().toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
        zapisz(); pieczec();
      });
    };
    pieczec();

    const sp = $('#sp');
    sp.innerHTML = '<div class="c"><h2>Spis teczki</h2><nav class="spis"></nav></div>';
    sp.querySelector('nav').innerHTML = $('.akt > .spis').innerHTML;
    sp.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => sp.close()));
    $('#sb').addEventListener('click', () => sp.showModal());

    const rozwin = () => {
      const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (d?.matches('details')) { d.open = true; d.scrollIntoView(); }
    };
    rozwin();
    addEventListener('hashchange', rozwin);

    const G = [];
    $$('[data-f]').forEach((b) => { const i = b.querySelector('img'); G[+b.dataset.f] = { src: i.currentSrc || i.src, alt: i.alt, w: i.width, h: i.height }; });
    const lup = $('#lup');
    let i = 0;
    const pokaz = () => {
      const f = G[i];
      lup.innerHTML = `<img src="${E(f.src)}" alt=""><div><button class="guz" type="button" data-k="-1" aria-label="Poprzednie">←</button><p>${E(f.alt)}</p><button class="guz" type="button" data-k="1" aria-label="Następne">→</button><button class="guz" type="button" data-k="0">Zamknij</button></div>`;
    };
    const krok = (k) => { if (!k) return lup.close(); i = (i + G.length + k) % G.length; pokaz(); };
    lup.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) krok(+b.dataset.k); });
    lup.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') krok(1); if (e.key === 'ArrowLeft') krok(-1); });
    $$('[data-f]').forEach((b) => b.addEventListener('click', () => { i = +b.dataset.f; pokaz(); lup.showModal(); }));

    const zgl = $('#zgl');
    $$('[data-z]').forEach((b) => b.addEventListener('click', () => {
      const s = `Zgłoszenie uzupełnienia\nSygn. ${syg}\nPetent nr ${pam.nr}\n\nDotyczy: ${b.previousElementSibling.textContent}\n\nMoja wiadomość: `;
      zgl.innerHTML = `<div class="c"><h2>Zgłoszenie uzupełnienia</h2><pre>${E(s)}</pre><p>Proszę wysłać na adres <a href="mailto:peter@cukt.click?subject=${encodeURIComponent('Uzupełnienie akt ' + syg)}&body=${encodeURIComponent(s)}"><b>peter@cukt.click</b></a></p><button class="guz cz" type="button" id="kop">Kopiuj formularz</button> <button class="guz" type="button" id="zz">Zamknij</button></div>`;
      $('#kop').addEventListener('click', (e) => navigator.clipboard.writeText(s).then(() => { e.target.textContent = 'Skopiowano'; }, () => { e.target.textContent = 'Proszę zaznaczyć ręcznie'; }));
      $('#zz').addEventListener('click', () => zgl.close());
      zgl.showModal();
    }));
  }
}
