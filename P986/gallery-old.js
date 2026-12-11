
/*
 * P986 Card Gallery
 *
 * Images are discovered directly from the GitHub repository tree.
 * No manifest, generated database, or card metadata is required.
 *
 * Folder structure:
 * cards/GROUP/fronts/00.webp
 * cards/GROUP/backs/back.webp
 * cards/GROUP/backs/00_back.webp
 */

(() => {
  'use strict';

  const CONFIG = {
    repository: 'Dmatcha/Dmatcha.github.io',
    branch: 'main',
    root: 'P986/cards',

    // Display order and labels only. Images are discovered automatically.
    groups: [
      { folder: 'NPC', label: 'NPCs' },
      { folder: 'FOE', label: 'FOEs' },
      { folder: 'EYE', label: 'Eyes' },
      { folder: 'EX', label: 'EX (Blessings, Curses, Keywords)' },
 { folder: 'SOUL', label: 'Souls' },
 { folder: 'ITEM', label: 'Items' },
 { folder: 'SPELL', label: 'Spells' },
 { folder: 'SCENE', label: 'Scenes (Map cards)', landscape: true },
 { folder: 'MOB', label: 'Mobs' },
 { folder: 'BUDDY', label: 'Buddies' },
    ],
  };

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

  function repositoryImageURL(path) {
    // GitHub API paths begin with P986/, but the gallery itself
    // is already inside P986/.
    const relativePath = path.replace(/^P986\//, '');
    return new URL(relativePath, document.baseURI).href;
  }

  function repositoryImageURL(path) {
    // GitHub API paths begin with P986/, but gallery.html is already inside P986/.
    const relativePath = path.replace(/^P986\//, '');
    return new URL(relativePath, document.baseURI).href;
  }

  const imageURL = path =>
  `url("${repositoryImageURL(path)}")`;

  function filename(path) {
    return path.split('/').pop();
  }

  function naturalSort(a, b) {
    return a.localeCompare(b, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  }

  /* --------------------------------------------------
   *     DISCOVER IMAGES
   *  -------------------------------------------------- */

  async function discoverGroups() {
    const apiURL =
    `https://api.github.com/repos/${CONFIG.repository}` +
    `/git/trees/${CONFIG.branch}?recursive=1`;

    const response = await fetch(apiURL, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      throw new Error(
        `GitHub API returned HTTP ${response.status}.`
      );
    }

    const data = await response.json();

    if (data.truncated) {
      throw new Error(
        'GitHub returned an incomplete file listing.'
      );
    }

    const files = new Set(
      data.tree
      .filter(item => item.type === 'blob')
      .map(item => item.path)
    );

    const discovered = [];

    for (const config of CONFIG.groups) {
      const base = `${CONFIG.root}/${config.folder}`;
      const frontsPath = `${base}/fronts`;
      const backsPath = `${base}/backs`;

      // Only accept WebP images directly inside /fronts.
      const fronts = [...files]
      .filter(path =>
      path.startsWith(`${frontsPath}/`) &&
      path.endsWith('.webp') &&
      !path.slice(frontsPath.length + 1).includes('/')
      )
      .sort((a, b) =>
      naturalSort(filename(a), filename(b))
      );

      // Ignore empty or missing groups.
      if (fronts.length === 0) continue;

      const genericBack = `${backsPath}/back.webp`;

      const cards = fronts.map(front => {
        const stem = filename(front).replace(/\.webp$/i, '');
        const specialBack = `${backsPath}/${stem}_back.webp`;

        return {
          id: `${config.folder.toLowerCase()}-${stem}`,
                               name: stem,
                               front,
                               back: files.has(specialBack)
                               ? specialBack
                               : files.has(genericBack)
                               ? genericBack
                               : null,
        };
      });

      discovered.push({
        key: config.folder.toLowerCase(),
                      label: config.label,
                      landscape: !!config.landscape,
                      back: files.has(genericBack) ? genericBack : null,
                      cards,
      });
    }

    return discovered;
  }

  /* --------------------------------------------------
   *     CARD CREATION
   *  -------------------------------------------------- */

  function createCard(group, entry) {
    const frontImg = el('img', {
      alt: entry.name,
      decoding: 'async',
    });

    frontImg.dataset.src = repositoryImageURL(entry.front);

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
        card._frontLoaded = true;
        resolve(true);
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

  async function flip(card) {
    if (!card.classList.contains('flipped')) {
      await Promise.race([
        ensureFront(card),
                         new Promise(resolve =>
                         setTimeout(resolve)
                         ),
      ]);
    }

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
      const groups = await discoverGroups();

      if (!groups.length) {
        throw new Error('No card images were discovered.');
      }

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

      const renderNext = () => {
        if (rendered >= groups.length) return false;

        list.append(buildGroup(groups[rendered++]));
        return true;
      };

      const renderUpTo = index => {
        while (rendered <= index && renderNext());
      };

        // Incremental group rendering.
        const observer = new IntersectionObserver(entries => {
          if (!entries.some(entry => entry.isIntersecting)) {
            return;
          }

          if (renderNext() && rendered < groups.length) {
            observer.unobserve(sentinel);
            observer.observe(sentinel);
          } else if (rendered >= groups.length) {
            observer.disconnect();
            sentinel.remove();
          }
        }, {
          rootMargin: LOOKAHEAD,
        });

        renderNext();
        observer.observe(sentinel);

        // Navigation, including groups not yet rendered.
        const goTo = key => {
          const index = groups.findIndex(group =>
          group.key === key
          );

          if (index < 0) return;

          renderUpTo(index);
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
