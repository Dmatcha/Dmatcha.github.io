/*
 * Site badge, shared by every page.
 *  - Every page except the front page: faded "Last Updated: YYYY-MM-DD" in the
 *    top-right corner (not clickable, not selectable).
 *  - index.html: a very small GitHub icon in the top-right corner, shown only
 *    when the site is served from GitHub Pages (hostname listed below).
 * The dates come from last-updated.json, which the GitHub Action
 * (.github/workflows/stamp-last-updated.yml) rewrites on every push.
 */
(() => {
  'use strict';

  const GITHUB_HOSTS = ['github.io'];     // add e.g. 'deansand.net' if that domain is served by GitHub Pages
  const REPO_URL = 'https://github.com/Dmatcha/Dmatcha.github.io';

  const self = document.currentScript;
  const root = new URL('.', self ? self.src : document.baseURI);   // folder holding site-meta.js = site root
  const pagePath = decodeURIComponent(location.pathname).slice(root.pathname.length);
  const key = (pagePath === '' || pagePath.endsWith('/')) ? pagePath + 'index.html' : pagePath;
  const isIndex = key === 'index.html' || key === 'ja/index.html';
  const isJa = document.documentElement.lang === 'ja';
  const onGithub = GITHUB_HOSTS.some((h) => location.hostname === h || location.hostname.endsWith('.' + h));

  const style = document.createElement('style');
  style.textContent = `
    .site-meta{position:fixed;top:8px;right:12px;z-index:2147483000;
      font:11px/1 system-ui,sans-serif;color:#fff;opacity:.4;letter-spacing:.03em;
      user-select:none;-webkit-user-select:none;pointer-events:none;
      text-shadow:0 0 3px rgba(0,0,0,.7)}
    .site-meta.gh{pointer-events:auto;opacity:.5}
    .site-meta.gh:hover{opacity:.9}
    .site-meta svg{width:14px;height:14px;fill:currentColor;display:block}`;
  document.head.append(style);

  function badge() {
    const box = document.createElement('div');
    box.className = 'site-meta';
    box.setAttribute('aria-hidden', 'true');
    document.body.append(box);
    return box;
  }

  fetch(new URL('last-updated.json', root), { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((dates) => {
      const date = dates[key];
      if (isIndex) {
        if (!onGithub) return;
        const box = badge();
        box.classList.add('gh');
        box.removeAttribute('aria-hidden');
        const a = document.createElement('a');
        a.href = REPO_URL;
        a.target = '_blank';
        a.rel = 'noopener';
        a.style.color = 'inherit';
        a.title = date ? `Hosted on GitHub Pages - last updated ${date}` : 'Hosted on GitHub Pages';
        a.setAttribute('aria-label', 'GitHub repository');
        a.innerHTML = '<svg viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
        box.append(a);
      } else if (date) {
        badge().textContent = isJa ? `最終更新：${date}` : `Last Updated: ${date}`;
      }
    });
})();
