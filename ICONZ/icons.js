/* icons.js - turns {t}, {q}, {mana} ... in page text into inline icons.
   Put this file in the site root (next to site-meta.js) and add to any page, just before </body>:
       <script src="../icons.js"></script>        (use "icons.js" for a page in the root)
   Then write tokens in normal text:   Exhaust {t} this card.   Pay {mana}{mana}.
*/
(() => {
  // Folder with the icon images, relative to THIS file (icons.js).
  const ICON_DIR = 'P986/icons/';

  // token -> image file name (inside ICON_DIR). Edit freely; add as many as you like.
  // Several tokens may share one file (aliases).
  const ICONS = {
    t:        'exhaust.png',   // exhaust / tap
    q:        'ready.png',     // ready / untap
    mana:     'mana1.png',
    m:        'mana1.png',      // alias
    energy:   'energy1.png',
    e:        'energy1.png',
    empower:  'empower.svg',
    life:     'life.svg',
    stamina:  'stamina.svg',
    madness:  'madness.svg',
    soul:     'soul.svg',
    coin:     'coin.svg',
    potency:  'potency.svg',
    mastery:  'mastery.svg',
    tinge:    'tinge.svg',
    arcane:   'arcane.svg'
  };

  const base = new URL(ICON_DIR, document.currentScript ? document.currentScript.src : location.href).href;

  const css = document.createElement('style');
  css.textContent = `
    img.ic { height: 1.15em; width: auto; vertical-align: -0.22em; margin: 0 .08em; display: inline-block; }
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => render());
  else render();
})();
