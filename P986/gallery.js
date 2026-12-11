/*
 * P986 card gallery
 *
 * - cards/manifest.json (built by tools/build_card_data.py) lists the card
 *   groups in order (NPCs, FOEs, Eyes, ...). Every card is listed once.
 * - Groups are added to the page one at a time: the next group is only built
 *   once the previous one has been scrolled (almost) to its end.
 * - A group has ONE shared back. It is set once on the group (CSS variable), so
 *   the browser downloads it a single time for every card in that group. The
 *   few cards with a different back carry their own override.
 * - Front images are only downloaded when someone shows interest in that card
 *   (hover / touch / focus / click).
 */
(() => {
  'use strict';

  const MANIFEST_URL = 'cards/manifest.json';
  const LOOKAHEAD = '1500px 0px';   // start the next group this far before the end
  const FLIP_WAIT_MS = 1500;        // max wait for a front before flipping anyway

    const cssUrl = (path) => `url("${new URL(path, document.baseURI).href}")`;

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k in node) node[k] = v;
      else node.setAttribute(k, v);
    }
    node.append(...[].concat(children));
    return node;
  }

  /* ---------- card ---------- */

  function createCard(group, entry) {
    const frontImg = el('img', {
      alt: entry.name,
      decoding: 'async',
    });
    frontImg.dataset.src = entry.front;

    const card = el('div', {
      className: group.landscape ? 'card map-card' : 'card',
      tabIndex: 0,
      role: 'button',
      'aria-label': `${entry.name}. Activate to flip.`,
    }, [
      el('div', { className: 'card-inner' }, [
        el('div', { className: 'card-back' }),       // picture comes from --back
        el('div', { className: 'card-front' }, [frontImg]),
      ]),
    ]);

    const override = group.backOverrides && group.backOverrides[entry.id];
    if (override) card.style.setProperty('--back', cssUrl(override));
    return card;
  }

  // Starts downloading the front once; resolves true/false when it settles.
  function ensureFront(card) {
    if (card._frontReady) return card._frontReady;
    const img = card.querySelector('.card-front img');
    card.classList.add('front-loading');
    card._frontReady = new Promise((resolve) => {
      img.addEventListener('load', () => resolve(true), { once: true });
      img.addEventListener('error', () => {
        card.classList.add('front-error');
        resolve(false);
      }, { once: true });
      img.src = img.dataset.src;
    }).then((ok) => {
      card.classList.remove('front-loading');
      return ok;
    });
    return card._frontReady;
  }

  async function flip(card) {
    // Turning back to the (already loaded) back never needs to wait.
    if (!card.classList.contains('flipped')) {
      await Promise.race([
        ensureFront(card),
        new Promise((r) => setTimeout(r, FLIP_WAIT_MS)),
      ]);
    }
    card.classList.toggle('flipped');
  }

  /* ---------- groups ---------- */

  function buildGroup(group) {
    const grid = el('div', {
      className: group.landscape ? 'map-card-container' : 'card-container',
    });
    grid.style.setProperty('--back', cssUrl(group.back));   // one back for the group
    const frag = document.createDocumentFragment();
    for (const entry of group.cards) frag.append(createCard(group, entry));
    grid.append(frag);

    return el('section', { className: 'gallery-group', id: group.key }, [
      el('header', { className: 'gallery-group-header' }, [
        el('h2', { textContent: group.label }),
        el('span', { className: 'gallery-count', textContent: `${group.cards.length} cards` }),
      ]),
      grid,
    ]);
  }

  function buildNav(groups) {
    return el('nav', { className: 'gallery-nav', 'aria-label': 'Card groups' },
      groups.map((g) => el('a', {
        href: `#${g.key}`,
        textContent: g.label.replace(/ \(.*\)$/, ''),
      })));
  }

  async function init() {
    const root = document.getElementById('gallery');
    let groups;
    try {
      const res = await fetch(MANIFEST_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      groups = (await res.json()).groups;
    } catch (err) {
      root.replaceChildren(el('p', {
        className: 'gallery-error',
        textContent: `Could not load ${MANIFEST_URL} (${err.message}). ` +
          'If you opened this file straight from disk, serve the folder over http instead.',
      }));
      return;
    }

    const list = el('div', { className: 'gallery-list' });
    const sentinel = el('div', { className: 'gallery-sentinel' });
    root.replaceChildren(buildNav(groups), list, sentinel);

    let rendered = 0;                                   // groups added so far
    const renderNext = () => {
      if (rendered >= groups.length) return false;
      list.append(buildGroup(groups[rendered++]));
      return true;
    };
    const renderUpTo = (index) => {
      while (rendered <= index && renderNext());
    };

    // Add the next group whenever the end of the page comes close.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      if (renderNext() && rendered < groups.length) {
        observer.unobserve(sentinel);                   // re-check with the new height
        observer.observe(sentinel);
      } else if (rendered >= groups.length) {
        observer.disconnect();
        sentinel.remove();
      }
    }, { rootMargin: LOOKAHEAD });
    renderNext();                                       // first group straight away
    observer.observe(sentinel);

    // Jumping to a group that isn't on the page yet: add everything before it.
    const goTo = (key) => {
      const index = groups.findIndex((g) => g.key === key);
      if (index < 0) return;
      renderUpTo(index);
      document.getElementById(key).scrollIntoView();
    };
    root.querySelector('.gallery-nav').addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      e.preventDefault();
      history.replaceState(null, '', link.getAttribute('href'));
      goTo(link.getAttribute('href').slice(1));
    });
    if (location.hash) goTo(location.hash.slice(1));

    // One set of listeners for every card (event delegation).
    let lastHover = null;
    const warm = (e) => {
      const card = e.target.closest && e.target.closest('.card');
      if (card && card !== lastHover) {
        lastHover = card;
        ensureFront(card);
      }
    };
    list.addEventListener('pointerover', warm);
    list.addEventListener('touchstart', warm, { passive: true });
    list.addEventListener('focusin', warm);
    list.addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (card) flip(card);
    });
    list.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest && e.target.closest('.card');
      if (card) {
        e.preventDefault();
        flip(card);
      }
    });
  }

  init();
})();
