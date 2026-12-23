/*
 * Language switcher. Load in <head>:  <script src="lang.js"></script>   (../lang.js from /ja/)
 * To add a translated page: create ja/<same path>, then list it in PAGES below.
 */
(() => {
  'use strict';

  const PAGES = ['index.html', 'projecty.html', 'dreamer.html',
    'dreamer/the-day.html', 'dreamer/the-night.html', 'dreamer/the-scenes.html', 'dreamer/the-rules.html'];
  // One file for both languages: the page reads <html lang> and swaps its own text. Button bottom-left.
  const IN_PLACE = ['dreamer/worldmap.html'];
  const KEY = 'deansand-lang';

  // Flags are inline SVG because Windows does not draw flag emoji.
  const LANGS = {
    en: { code: 'EN', name: 'English', dir: '', flag:
      '<svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#012169" d="M0 0h60v40H0z"/>' +
      '<path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/>' +
      '<path stroke="#C8102E" stroke-width="3" d="M0 0l60 40M60 0L0 40"/>' +
      '<path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/>' +
      '<path stroke="#C8102E" stroke-width="8" d="M30 0v40M0 20h60"/></svg>' },
    ja: { code: 'JP', name: '日本語', dir: 'ja/', flag:
      '<svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#fff" d="M0 0h60v40H0z"/>' +
      '<circle cx="30" cy="20" r="12" fill="#BC002D"/></svg>' }
  };

  const root = new URL('.', document.currentScript.src);       // site root = folder holding lang.js
  let path = location.pathname.slice(root.pathname.length);
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (!path.endsWith('.html')) path += '.html';                 // hosts that drop ".html"
  const inPlace = IN_PLACE.includes(path);
  let current = path.startsWith('ja/') ? 'ja' : 'en';
  const page = path.startsWith('ja/') ? path.slice(3) : path;
  if (!inPlace && !PAGES.includes(page)) return;

  const save = (l) => { try { localStorage.setItem(KEY, l); } catch (e) {} };
  const load = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const urlFor = (l) => {
    if (!inPlace) return new URL(LANGS[l].dir + page, root).href;
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    return u.href;
  };

  // ?lang=en / ?lang=ja sets the choice explicitly
  const params = new URLSearchParams(location.search);
  const asked = params.get('lang');
  if (LANGS[asked]) {
    save(asked);
    params.delete('lang');
    const q = params.toString();
    try { history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) {}
  }

  if (inPlace) {
    current = LANGS[asked] ? asked : (LANGS[load()] ? load() : 'en');
    document.documentElement.lang = current;
  } else {
    // Visiting a /ja/ page counts as choosing Japanese. An English page sends Japanese
    // readers to the twin, except when they arrived with the Back button.
    if (current === 'ja') {
      save('ja');
    } else if (load() === 'ja' && asked !== 'en') {
      const nav = performance.getEntriesByType('navigation')[0];
      if (!nav || nav.type !== 'back_forward') {
        location.replace(urlFor('ja') + location.hash);
        return;
      }
    }
  }

  function build() {
    const style = document.createElement('style');
    style.textContent = `
      .lang{position:fixed;z-index:2147483000;
        right:calc(12px + env(safe-area-inset-right,0px));
        bottom:calc(12px + env(safe-area-inset-bottom,0px));
        display:flex;flex-direction:column;align-items:flex-end;gap:8px;
        font:bold 14px/1 system-ui,sans-serif}
      .lang svg{width:30px;height:20px;display:block;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
      .lang button,.lang a{display:flex;align-items:center;justify-content:center;gap:8px;
        min-height:44px;padding:0 10px;background:#fff;color:#000;border:2px solid #333;
        border-radius:8px;cursor:pointer;text-decoration:none;font:inherit;
        box-shadow:0 4px 12px rgba(0,0,0,.3)}
      .lang-tray{display:flex;flex-direction:column;gap:6px}
      .lang-tray[hidden]{display:none}
      .lang a[aria-current]{background:#000;color:#fff}
      .lang :focus-visible{outline:3px solid #f2c14e;outline-offset:2px}`;
    document.head.append(style);

    const box = document.createElement('div');
    box.className = 'lang';
    if (inPlace) Object.assign(box.style, { right: 'auto', left: 'calc(12px + env(safe-area-inset-left,0px))', alignItems: 'flex-start' });

    const tray = document.createElement('div');
    tray.className = 'lang-tray';
    tray.id = 'lang-tray';
    tray.hidden = true;

    for (const [l, info] of Object.entries(LANGS)) {
      const a = document.createElement('a');
      a.href = urlFor(l);
      a.lang = a.hreflang = l;
      a.title = info.name;
      a.innerHTML = info.flag + '<span>' + info.code + '</span>';
      if (l === current) a.setAttribute('aria-current', 'true');
      a.addEventListener('click', () => { save(l); if (inPlace) a.href = urlFor(l); });   // keeps the #place
      tray.append(a);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = LANGS[current].flag;
    btn.setAttribute('aria-label', 'Language / 言語');
    btn.setAttribute('aria-controls', 'lang-tray');
    const open = (yes) => { tray.hidden = !yes; btn.setAttribute('aria-expanded', String(yes)); };
    open(false);
    btn.addEventListener('click', () => open(tray.hidden));
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) open(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !tray.hidden) { open(false); btn.focus(); }
    });

    box.append(tray, btn);
    document.body.append(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
