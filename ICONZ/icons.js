/* icons.js - turns {t}, {q}, {mana} ... in page text into inline icons.
   Put this file in the site root (next to site-meta.js) and add to any page, just before </body>:
       <script src="../icons.js"></script>        (use "icons.js" for a page in the root)
   Then write tokens in normal text:   Exhaust {t} this card.   Pay {mana}{mana}.
*/
(() => {
  // Folder with the icon images, relative to THIS file (icons.js). Keep icons.js in the site root.
  // (If you keep icons.js inside ICONZ itself, set this to '' instead.)
  const ICON_DIR = './';

  // token -> image file name (inside ICON_DIR). Tokens are not case-sensitive.
  // Edit freely; several tokens may share one file (aliases).
  const ICONS = {
    // card basics
    t: 'v-exh.png',          q: 'v-unex.png',          // exhaust / ready
    exhaust: 'exhaust.png', ready: 'ready.png',        // alternative art for the same ideas
    // resources
    m: 'mana1.png',
    mana: 'mana4.png',
    energy: 'energy1.png',
    e: 'energy1.png',
    life: 'life1.png',
    stamina: 'stamina1.png',
    skill: 'skl.png',
    strength: 'str.png',
    empower: 'empower1.png',
    madness: 'madness.png',
    mad2: 'B-inline2.svg',
    potency: 'potency7.png',
    mastery: 'mastery4.png',
    cash: 'cash.svg',
    coin: 'crown-coin.svg',
    moonworm: 'moonworm.png',
    wormridden: 'worm1.png',
    crys: 'crys.svg',
    endurance: 'heart-shield.png',
    // spell schools (s-*) and their inverted versions (-inv)
    arcane: 's-arc.webp',   'arc-inv': 's-arc-inv.png',
    death: 's-death.png', 'death-inv': 's-death-inv.png',
    earth: 's-earth.png', 'earth-inv': 's-earth-inv.png',
    fire: 's-fire.png',   'fire-inv': 's-fire-inv.png',
    mad: 's-mad.webp',    'mad-inv': 's-mad-inv.png',
    sun: 's-sun.png',     'sun-inv': 's-sun-inv.png',
    water: 's-water.png', 'water-inv': 's-water-inv.png',
    worm: 's-worm.webp',  'worm-inv': 's-worm-inv.png',
    // spell types (t-*)
    mag: 't-mag.webp',
    phys: 't-phys.webp',
    wait: 't-wait.webp',
    wild: 't-wild.webp',
    // misc
    channel: 'slow4.png',
    light: 'light.webp',
    horror: 'horror.webp',
    duration: 'duration.svg',
    swap: 'swap.svg',
    slow: 'slow1.png',
    dice: 'D20.png',
    // in-text effects
    armour: 'armour.svg',
    shield: 'mshield.svg',
    authority: 'authority1.svg',
    innate: 'innate5.svg',
    flag: 'flying-flag.svg',
    c: 'v-C.png',
    // TCG
    y: 'TCG/1-yellow.png',
    g: 'TCG/2-green.png',
    b: 'TCG/3-water.png',
    i: 'TCG/4-indigo.png',
    v: 'TCG/5-violet.png',
    k: 'TCG/6-black.png',
    r: 'TCG/7-red.png',
    wheel: 'TCG/OYGBIVKR_2x.webp',
    bmad: 'TCG/badge-madness.png',
    n1: '1.png',
    n2: '2.png',
    n3: '3.png',
    n4: '4.png',
    n5: '5.png',
    n6: '6.png',
    nx: 'v-X.png',
  };

  const base = new URL(ICON_DIR, document.currentScript ? document.currentScript.src : location.href).href;

  const css = document.createElement('style');
  css.textContent = `
    img.ic { height: 1.25em; width: auto; vertical-align: -0.22em; margin: 0 .08em; display: inline-block; }
    .ic-lg img.ic { height: 1.6em; }          /* wrap a block in class="ic-lg" for bigger icons */
  `;
  document.head.appendChild(css);

  const TOKEN = /\{([A-Za-z0-9_-]+)\}/g;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT']);

  function makeIcon(name) {
    const img = document.createElement('img');
    img.className = 'ic';
    img.src = base + ICONS[name];
    img.alt = '{' + name + '}';          // if the image is missing the token text shows instead
    img.title = name;
    img.decoding = 'async';
    return img;
  }

  function render(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue.includes('{')) return NodeFilter.FILTER_REJECT;
        for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode)
          if (p.nodeType === 1 && SKIP.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    for (const node of nodes) {
      const text = node.nodeValue;
      const frag = document.createDocumentFragment();
      let last = 0, hit = false, m;
      TOKEN.lastIndex = 0;
      while ((m = TOKEN.exec(text))) {
        const key = m[1].toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(ICONS, key)) continue;   // unknown {thing}: leave as text
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        frag.appendChild(makeIcon(key));
        last = m.index + m[0].length; hit = true;
      }
      if (!hit) continue;
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
  }

  window.renderIcons = render;   // call renderIcons(someElement) after you add text dynamically
  // Expose the table so other pages (e.g. P986/player.html) can build their own icon maps
  // from the same source instead of keeping a second, drifting copy.
  window.ICONS = ICONS;
  window.ICON_BASE = base;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => render());
  else render();
})();
