
/*
 * P986 Card Gallery
 *
 * Nothing to build, generate or list. The gallery looks at the folders the page
 * is actually served from:
 *
 *   cards/GROUP/fronts/00.webp, 01.webp ...   every number that exists is a card
 *   cards/GROUP/backs/back.webp               generic back for the group
 *   cards/GROUP/backs/00_back.webp            optional special back for card 00
 *
 * Delete, add or rename files and reload. Gaps in the numbering are fine.
 * A group is only inspected when it is about to be shown.
 */

(() => {
  'use strict';

  const CONFIG = {
    // Display order and labels only. The images are found by looking.
    groups: [
      { folder: 'NPC', label: 'NPCs' },
      { folder: 'FOE', label: 'FOEs' },
      { folder: 'EYE', label: 'Eyes' },
      { folder: 'EX', label: 'EX (Blessings, Curses, Keywords)' },
 { folder: 'SOUL', label: 'Souls' },
 { folder: 'ITEM', label: 'Items' },
 { folder: 'MOB', label: 'Mobs' },
 { folder: 'BUDDY', label: 'Buddies' },
 { folder: 'SPELL', label: 'Spells' },
 { folder: 'SCENE', label: 'Scenes (Map cards)', landscape: true },
    ],
  };

  const BATCH = 20;           // numbers checked at once; a whole empty batch ends a group
  const MAX_CARDS = 1000;

  const LOOKAHEAD = '1500px 0px';
  const FRONT_LOOKAHEAD = '1200px 0px';
  let frontObserver = null;

  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);

    for (const [key, value] of Object.entries(props)) {
      if (key in node) node[key] = value;
      else node.setAttribute(key, value);
    }

    node.append(...[].concat(children));
    return node;
  };

  const imageURL = href => `url("${new URL(href, document.baseURI).href}")`;

  /* --------------------------------------------------
   *     DISCOVER IMAGES (by asking the server)
   *  -------------------------------------------------- */

  // Does this file exist? Over http(s) a tiny HEAD request answers it. A page
  // opened straight from disk (file://) cannot fetch(), so there the image
  // itself is tried instead - slower, but it is only your own disk.
  const probeImage = url => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });

  const exists = async url => {
    if (location.protocol === 'file:') return probeImage(url);
    try {
      return (await fetch(url, { method: 'HEAD' })).ok;
    } catch (_) {
      return false;
    }
  };

  const pad = (n, width) => String(n).padStart(width, '0');
  const frontPath = (folder, n, w) => `cards/${folder}/fronts/${pad(n, w)}.webp`;
  const backPath = (folder, n, w) => `cards/${folder}/backs/${pad(n, w)}_back.webp`;

  async function discoverGroup(config) {
    const folder = config.folder;

    // Which numbers exist? Look in batches; stop after an entirely empty batch.
    const scan = async width => {
      const found = [];
      for (let start = 0; start < MAX_CARDS; start += BATCH) {
        const nums = Array.from({ length: BATCH }, (_, i) => start + i);
        const hits = await Promise.all(
          nums.map(n => exists(frontPath(folder, n, width)))
        );
        const here = nums.filter((_, i) => hits[i]);
        if (!here.length) break;                 // a whole batch of nothing: the group is over
        found.push(...here);
      }
      return found;
    };

    let width = 2;
    let numbers = await scan(2);
    if (!numbers.length) {                      // e.g. 000.webp ... 108.webp
      width = 3;
      numbers = await scan(3);
    }
    if (!numbers.length) return null;

    // Special backs, then the group's generic back.
    const specials = await Promise.all(
      numbers.map(n => exists(backPath(folder, n, width)))
    );
    const genericBack = `cards/${folder}/backs/back.webp`;
    const hasGeneric = await exists(genericBack);

    return {
      key: folder.toLowerCase(),
 label: config.label,
 landscape: !!config.landscape,
 back: hasGeneric ? genericBack : null,
 cards: numbers.map((n, i) => ({
   id: `${folder.toLowerCase()}-${pad(n, width)}`,
                               name: pad(n, width),
                               front: frontPath(folder, n, width),
                               back: specials[i] ? backPath(folder, n, width) : null,
 })),
    };
  }

  /* --------------------------------------------------
   *     CARD CREATION
   *  -------------------------------------------------- */

  function createCard(group, entry) {
    const frontImg = el('img', {
      alt: entry.name,
      decoding: 'async',
    });

    frontImg.dataset.src = entry.front;

    const card = el('div', {
      className: group.landscape
      ? 'card map-card'
      : 'card',
      tabIndex: 0,
      role: 'button',
      'aria-label': `Card ${entry.name}. Activate to flip.`,
    }, [
      el('div', { className: 'card-inner' }, [
        el('div', { className: 'card-back' }),
         el('div', { className: 'card-front' }, [frontImg]),
      ]),
    ]);

    // Individual back takes priority over the generic group back.
    if (entry.back) {
      card.style.setProperty('--back', imageURL(entry.back));
    }
    if (frontObserver) {
      frontObserver.observe(card);
    }
    return card;
  }

  function ensureFront(card, priority = 'low') {
    const img = card.querySelector('.card-front img');

    if (card._frontReady) {
      // A user interaction can raise the priority of an in-progress request.
      if (priority === 'high' && !card._frontLoaded) {
        img.fetchPriority = 'high';
      }
      return card._frontReady;
    }

    card.classList.add('front-loading');
    img.fetchPriority = priority;

    card._frontReady = new Promise(resolve => {
      img.addEventListener('load', () => {
        // "loaded" is not "ready to paint": decode the bitmap now, so the flip
        // never shows an empty face while the browser decodes it mid-turn.
        const done = () => {
          card._frontLoaded = true;
          card.classList.add('front-ready');   // fades the picture in over the tint
          resolve(true);
        };
        if (img.decode) img.decode().then(done, done);
        else done();
      }, { once: true });

        img.addEventListener('error', () => {
          card.classList.add('front-error');
          resolve(false);
        }, { once: true });

        img.src = img.dataset.src;
    }).then(ok => {
      card.classList.remove('front-loading');
      return ok;
    });

    return card._frontReady;
  }

  // No waiting: the card turns immediately. If the front is not here yet it
  // keeps loading (at high priority) and fades in on top of a plain tint.
  function flip(card) {
    ensureFront(card, 'high');
    card.classList.toggle('flipped');
  }

  /* --------------------------------------------------
   *     GROUP CREATION
   *  -------------------------------------------------- */

  function buildGroup(group) {
    const grid = el('div', {
      className: group.landscape
      ? 'map-card-container'
      : 'card-container',
    });

    // Shared fallback back for the whole group.
    if (group.back) {
      grid.style.setProperty('--back', imageURL(group.back));
    }

    const fragment = document.createDocumentFragment();

    for (const entry of group.cards) {
      fragment.append(createCard(group, entry));
    }

    grid.append(fragment);

    return el('section', {
      className: 'gallery-group',
      id: group.key,
    }, [
      el('header', {
        className: 'gallery-group-header',
      }, [
        el('h2', {
          textContent: group.label,
        }),
         el('span', {
           className: 'gallery-count',
           textContent: `${group.cards.length} cards`,
         }),
      ]),
      grid,
    ]);
  }

  function buildNav(groups) {
    return el(
      'nav',
      {
        className: 'gallery-nav',
        'aria-label': 'Card groups',
      },
      groups.map(group =>
      el('a', {
        href: `#${group.key}`,
         textContent: group.label.replace(/ \(.*\)$/, ''),
      })
      )
    );
  }

  /* --------------------------------------------------
   *     INITIALISE GALLERY
   *  -------------------------------------------------- */

  async function init() {
    const root = document.getElementById('gallery');

    try {
      const groups = CONFIG.groups.map(g => ({
        key: g.folder.toLowerCase(),
                                             label: g.label,
      }));

      const list = el('div', {
        className: 'gallery-list',
      });

      const sentinel = el('div', {
        className: 'gallery-sentinel',
      });

      root.replaceChildren(
        buildNav(groups),
                           list,
                           sentinel
      );
      // Preload card fronts shortly before they enter the viewport.
      frontObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          ensureFront(entry.target);
          frontObserver.unobserve(entry.target);
        });
      }, {
        rootMargin: FRONT_LOOKAHEAD,
      });
      let rendered = 0;
      let busy = Promise.resolve();

      // Groups are inspected and added strictly in order, one at a time.
      const renderNext = () => {
        busy = busy.then(async () => {
          if (rendered >= CONFIG.groups.length) return false;
          const config = CONFIG.groups[rendered++];
          const group = await discoverGroup(config);
          if (group) list.append(buildGroup(group));
          else list.append(el('section', { id: config.folder.toLowerCase() }));
          return true;
        });
        return busy;
      };

      const renderUpTo = async index => {
        while (rendered <= index) {
          if (!(await renderNext())) break;
        }
      };

      // Incremental group rendering.
      const observer = new IntersectionObserver(async entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;

        observer.unobserve(sentinel);
        await renderNext();

        if (rendered >= CONFIG.groups.length) {
          observer.disconnect();
          sentinel.remove();
        } else {
          observer.observe(sentinel);
        }
      }, {
        rootMargin: LOOKAHEAD,
      });

      await renderNext();
      observer.observe(sentinel);

      // Navigation, including groups not yet rendered.
      const goTo = async key => {
        const index = groups.findIndex(group =>
        group.key === key
        );

        if (index < 0) return;

        await renderUpTo(index);
        document.getElementById(key).scrollIntoView();
      };

      root.querySelector('.gallery-nav')
      .addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link) return;

        event.preventDefault();

        const hash = link.getAttribute('href');

        history.replaceState(null, '', hash);
        goTo(hash.slice(1));
      });

      if (location.hash) {
        goTo(location.hash.slice(1));
      }

      // Event delegation for all cards.
      let lastHover = null;

      const warm = event => {
        const card = event.target.closest &&
        event.target.closest('.card');

        if (card && card !== lastHover) {
          lastHover = card;
          ensureFront(card, 'high');
        }
      };

      list.addEventListener('pointerover', warm);
      list.addEventListener('touchstart', warm, {
        passive: true,
      });
      list.addEventListener('focusin', warm);

      list.addEventListener('click', event => {
        const card = event.target.closest('.card');
        if (card) flip(card);
      });

        list.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') {
            return;
          }

          const card = event.target.closest &&
          event.target.closest('.card');

          if (card) {
            event.preventDefault();
            flip(card);
          }
        });

    } catch (error) {
      console.error('Gallery loading failed:', error);

      root.replaceChildren(
        el('p', {
          className: 'gallery-error',
          textContent: `Gallery loading failed: ${error.message}`,
        })
      );
    }
  }

  init();
})();
