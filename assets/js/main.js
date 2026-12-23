/* Shovan Samanta Turzo - portfolio behavior. No libraries.
   Each feature runs on its own, so one failure never affects the rest of the page. */
(() => {
  'use strict';

  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canBlend = !calm && typeof document.startViewTransition === 'function';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const run = (fn) => { try { fn(); } catch (err) { console.warn('[portfolio]', fn.name, err); } };

  /** Call fn once, when el first scrolls into view. The tall top margin also counts anything already scrolled past. */
  const whenSeen = (el, fn, margin = '99999px 0px -12% 0px') => {
    if (!('IntersectionObserver' in window)) { fn(el); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(el); }
    }, { rootMargin: margin, threshold: 0.01 });
    io.observe(el);
  };

  /** Run done when a view transition ends, including when the browser skips it. */
  const settle = (t, done) => {
    [t.ready, t.updateCallbackDone].forEach((p) => p.catch(() => {}));
    t.finished.catch(() => {}).finally(done);
  };

  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  };

  /* ---------- Header ---------- */
  function header() {
    const bar = $('.site-header');
    const stick = () => bar.classList.toggle('is-stuck', scrollY > 8);
    addEventListener('scroll', stick, { passive: true });
    stick();

    const btn = $('.menu-btn');
    const nav = $('.nav');
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); btn.focus(); }
    });
    document.addEventListener('click', (e) => { if (!bar.contains(e.target)) set(false); });

    if (!calm && !(window.CSS && CSS.supports('animation-timeline: scroll()'))) {
      const line = $('.progress');
      const draw = () => {
        const max = root.scrollHeight - innerHeight;
        line.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      };
      addEventListener('scroll', draw, { passive: true });
      draw();
    }
  }

  /** Home page: mark the menu link of the section being read. */
  function currentSection() {
    if (!document.body.classList.contains('home') || !('IntersectionObserver' in window)) return;
    const links = new Map();
    $$('.nav a[href*="#"]').forEach((a) => {
      const target = document.getElementById(a.getAttribute('href').split('#')[1]);
      if (target) links.set(target, a);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const a = links.get(e.target);
        if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a, target) => io.observe(target));
  }

  /* ---------- Reveals and counters ---------- */
  function reveals() {
    $$('[data-reveal], .rows > li, .skills div').forEach((el) => whenSeen(el, () => el.classList.add('is-in')));
    $$('.map').forEach((el) => whenSeen(el, () => el.classList.add('is-in'), '99999px 0px -28% 0px'));
  }

  function counters() {
    if (calm || !('IntersectionObserver' in window)) return;
    $$('[data-count]').forEach((el) => {
      const raw = el.dataset.count;
      const end = Number(raw);
      const digits = (raw.split('.')[1] || '').length;
      const show = (n) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
      whenSeen(el, () => {
        el.style.minWidth = `${el.offsetWidth}px`;
        const length = 1500;
        const start = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - start) / length);
          el.textContent = show(end * (1 - (1 - k) ** 4));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(() => { el.textContent = show(end); }, length + 300);
      });
    });
  }

  /* ---------- Portrait ----------
     The photo sits on an 8 x 10 grid of patches, the way a Vision Transformer reads an image.
     Patches clear from the face outward, then their tint follows the pointer like attention. */
  function portrait() {
    const box = $('.portrait');
    const back = box && $('.patches', box);
    if (!back) return;
    const cols = 8;
    const rows = 10;
    const cells = [];
    for (let i = 0; i < cols * rows; i += 1) {
      const el = document.createElement('i');
      const x = (i % cols + 0.5) / cols;
      const y = (Math.floor(i / cols) + 0.5) / rows;
      const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      cells.push({ el, x, y, noise });
      back.append(el);
    }
    const attend = (cx, cy) => cells.forEach((c) => {
      const near = Math.exp(-((c.x - cx) ** 2 + (c.y - cy) ** 2) / 0.075);
      c.el.style.setProperty('--a', (0.06 + 0.7 * near + 0.24 * c.noise).toFixed(3));
    });
    attend(0.5, 0.3);

    if (calm) return;
    if (matchMedia('(hover: hover)').matches) {
      box.addEventListener('pointermove', (e) => {
        const r = box.getBoundingClientRect();
        attend((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      });
      box.addEventListener('pointerleave', () => attend(0.5, 0.3));
    }

    if (root.classList.contains('via-nav')) return;
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.setAttribute('aria-hidden', 'true');
    cells.forEach((c) => {
      const el = document.createElement('i');
      const far = Math.hypot((c.x - 0.5) * 0.8, c.y - 0.3);
      el.style.setProperty('--d', `${Math.round(180 + far * 900 + c.noise * 160)}ms`);
      cover.append(el);
    });
    box.append(cover);
    setTimeout(() => cover.remove(), 2100);
  }

  /* ---------- Research map tooltip ---------- */
  function mapTooltip() {
    const map = $('.map');
    if (!map) return;
    const tip = document.createElement('div');
    tip.className = 'tip';
    tip.setAttribute('aria-hidden', 'true');
    map.append(tip);

    const show = (dot) => {
      const title = document.createElement('strong');
      title.textContent = dot.dataset.t;
      const venue = document.createElement('span');
      venue.textContent = dot.dataset.v;
      tip.replaceChildren(title, venue);
      const m = map.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      const left = Math.max(0, Math.min(d.left - m.left + d.width / 2 - tip.offsetWidth / 2, m.width - tip.offsetWidth));
      const above = d.top - tip.offsetHeight - 10;
      const top = above > 76 ? above - m.top : d.bottom - m.top + 10;
      tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      tip.classList.add('is-on');
    };
    const hide = () => tip.classList.remove('is-on');
    map.addEventListener('pointerover', (e) => { const dot = e.target.closest('.dot'); if (dot) show(dot); else hide(); });
    map.addEventListener('pointerleave', hide);
    map.addEventListener('focusin', (e) => { const dot = e.target.closest('.dot'); if (dot) show(dot); });
    map.addEventListener('focusout', hide);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  }

  /* ---------- Copy buttons ---------- */
  function copyButtons() {
    $$('[data-copy], [data-copy-from]').forEach((btn) => {
      const label = $('span', btn) || btn;
      const before = label.textContent;
      let timer;
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copy || document.getElementById(btn.dataset.copyFrom).textContent;
        const ok = await copyText(text);
        label.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        clearTimeout(timer);
        timer = setTimeout(() => { label.textContent = before; }, 2200);
      });
    });
  }

  /** Animate list items from their old places to their new ones. */
  const rearrange = (items, change) => {
    if (!canBlend) { change(); return; }
    const near = (el) => {
      if (el.hidden || el.closest('[hidden]')) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > -100 && r.top < innerHeight + 100;
    };
    const name = () => items.forEach((el) => { el.style.viewTransitionName = near(el) ? `item-${el.id}` : ''; });
    root.dataset.vt = 'list';
    name();
    const t = document.startViewTransition(() => { change(); name(); });
    settle(t, () => {
      items.forEach((el) => { el.style.viewTransitionName = ''; });
      delete root.dataset.vt;
    });
  };

  /* ---------- Publications page ---------- */
  function publications() {
    const form = $('#pub-filters');
    if (!form) return;
    const items = $$('.pub');
    const groups = $$('.pub-group');
    const count = $('#pub-count');
    const empty = $('#pub-empty');
    const f = form.elements;
    const words = new Map(items.map((el) => [el, el.textContent.toLowerCase()]));

    const params = new URLSearchParams(location.search);
    f.q.value = params.get('q') || '';
    ['status', 'field'].forEach((k) => {
      const v = params.get(k);
      if (v && [...f[k].options].some((o) => o.value === v)) f[k].value = v;
    });
    f.first.checked = params.get('first') === '1';

    const apply = () => {
      const q = f.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      items.forEach((el) => {
        const ok = (!f.status.value || el.dataset.status === f.status.value)
          && (!f.field.value || el.dataset.field === f.field.value)
          && (!f.first.checked || el.dataset.first === '1')
          && q.every((w) => words.get(el).includes(w));
        el.hidden = !ok;
        if (ok) n += 1;
      });
      groups.forEach((g) => { g.hidden = !$$('.pub', g).some((el) => !el.hidden); });
      count.textContent = n === items.length ? `${n} papers` : `${n} of ${items.length} papers`;
      empty.hidden = n > 0;

      const next = new URLSearchParams();
      if (f.q.value.trim()) next.set('q', f.q.value.trim());
      ['status', 'field'].forEach((k) => { if (f[k].value) next.set(k, f[k].value); });
      if (f.first.checked) next.set('first', '1');
      const query = next.toString();
      if (location.protocol !== 'file:') history.replaceState(null, '', (query ? `?${query}` : location.pathname) + location.hash);
    };

    f.q.addEventListener('input', apply);
    form.addEventListener('change', (e) => { if (e.target !== f.q) rearrange(items, apply); });
    form.addEventListener('submit', (e) => e.preventDefault());
    $('#pub-reset').addEventListener('click', () => { form.reset(); rearrange(items, apply); f.q.focus(); });
    apply();

    $$('.cite-btn').forEach((btn) => btn.addEventListener('click', () => {
      const box = document.getElementById(btn.getAttribute('aria-controls'));
      box.hidden = !box.hidden;
      btn.setAttribute('aria-expanded', String(!box.hidden));
    }));
  }

  /* ---------- Certificates page ---------- */
  function certificates() {
    const cards = $$('.cert');
    if (!cards.length) return;

    const tabs = $$('.tabs button');
    const pick = (cat) => {
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
      cards.forEach((c) => { c.hidden = cat !== 'all' && c.dataset.cat !== cat; });
    };
    tabs.forEach((b) => b.addEventListener('click', () => rearrange(cards, () => pick(b.dataset.cat))));

    if (typeof HTMLDialogElement === 'undefined') return;
    const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-labelledby', 'lightbox-title');
    box.innerHTML = `<div class="lightbox-stage"><img alt=""></div>
      <div class="lightbox-bar"><div><h2 id="lightbox-title"></h2><p></p></div>
      <div><button type="button" class="icon-btn" data-step="-1" aria-label="Previous certificate">${icon('i-left')}</button>
      <button type="button" class="icon-btn" data-step="1" aria-label="Next certificate">${icon('i-right')}</button>
      <button type="button" class="icon-btn" data-close aria-label="Close">${icon('i-close')}</button></div></div>`;
    document.body.append(box);
    const img = $('img', box);
    let current = null;

    const fill = (card) => {
      current = card;
      const link = $('.cert-open', card);
      const thumb = $('img', card);
      img.width = Number(link.dataset.w);
      img.height = Number(link.dataset.h);
      img.alt = thumb.alt;
      img.src = thumb.currentSrc || thumb.src;
      const full = new Image();
      full.onload = () => { if (current === card) img.src = full.src; };
      full.src = link.href;
      $('h2', box).textContent = $('h3', card).textContent;
      $('p', box).textContent = $('.issuer', card).textContent;
    };

    const blend = (before, change, after) => {
      if (!canBlend) { change(); return; }
      root.dataset.vt = 'view';
      if (before) before.style.viewTransitionName = 'certificate';
      const t = document.startViewTransition(() => {
        if (before) before.style.viewTransitionName = '';
        change();
        if (after) after.style.viewTransitionName = 'certificate';
      });
      settle(t, () => {
        if (after) after.style.viewTransitionName = '';
        delete root.dataset.vt;
      });
    };

    const open = (card) => blend($('img', card), () => { fill(card); box.showModal(); }, img);
    const close = () => {
      const card = current;
      blend(img, () => {
        box.close();
        card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        $('.cert-open', card).focus({ preventScroll: true });
      }, $('img', card));
    };
    const step = (by) => {
      const list = cards.filter((c) => !c.hidden);
      const next = list[(list.indexOf(current) + by + list.length) % list.length];
      blend(null, () => fill(next), null);
    };

    cards.forEach((card) => $('.cert-open', card).addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      open(card);
    }));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (e.target === box || (b && 'close' in b.dataset)) close();
      else if (b) step(Number(b.dataset.step));
    });
    box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  [header, currentSection, reveals, counters, portrait, mapTooltip, copyButtons, publications, certificates].forEach(run);
})();
