/*
 * P986 card database + fuzzy name lookup.
 * Works in the browser (window.P986CardDB) and in Node (module.exports).
 *
 *   const db = await P986CardDB.load('cards/cards.json');
 *   db.search('hitomy')            -> [{card, score}, ...] best first
 *   db.best('swiftwalk')           -> {card, score, ambiguous, alternatives} | null
 *   db.get('npc-hitomi')           -> card
 *
 * A card has: id, group, number (the XX of fronts/XX.webp), image, back (paths
 * relative to P986/), name, type, subtype, typeLine, cost[], costText (spells),
 * power / life (FOE, MOB, BUDDY; a number, or "X"), rules, flavor.
 * Text keeps {icon} tokens such as {u}; translation tools should leave anything
 * in {braces} untouched.
 *
 *   db.imageURL(card) / db.backURL(card)   absolute URLs, usable from any page
 *   db.lookup('hitomy')                    best match + URLs, ready to display
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.P986CardDB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const _scriptBase = (typeof document !== 'undefined' && document.currentScript)
    ? document.currentScript.src : null;

  const ROMAN = { i: '1', ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10' };

  function normalize(s) {
    return String(s || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((t) => ROMAN[t] || t)
      .join(' ');
  }

  // Damerau-Levenshtein (optimal string alignment) similarity, 0..1
  function similarity(a, b) {
    if (a === b) return 1;
    if (!a || !b) return 0;
    const m = a.length, n = b.length;
    let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, prev2[j - 2] + 1);
        }
        cur[j] = v;
      }
      prev2 = prev; prev = cur;
    }
    return 1 - prev[n] / Math.max(m, n);
  }

  function scoreName(q, name) {
    if (q === name) return 1;
    let best = similarity(q, name);
    if (name.startsWith(q)) best = Math.max(best, 0.9 + 0.1 * (q.length / name.length));
    else if (name.includes(q) && q.length >= 3) best = Math.max(best, 0.75 + 0.1 * (q.length / name.length));
    // every query token matches some name token (prefix or near-typo)
    const qt = q.split(' '), nt = name.split(' ');
    let sum = 0;
    for (const t of qt) {
      let b = 0;
      for (const u of nt) {
        b = Math.max(b, u.startsWith(t) ? 0.92 : similarity(t, u));
      }
      sum += b;
    }
    const tokenScore = (sum / qt.length) * (0.85 + 0.15 * Math.min(1, qt.length / nt.length));
    return Math.max(best, tokenScore * 0.97);
  }

  class CardDB {
    constructor(cards, base = '') {
      this.base = base;                       // URL that card.image / card.back are relative to
      this.cards = cards;
      this.byId = new Map(cards.map((c) => [c.id, c]));
      // placeholders (e.g. MissingNo) are never offered
      this.index = cards.filter((c) => !c.placeholder).map((c) => ({ card: c, key: normalize(c.name) }));
    }

    get(id) { return this.byId.get(id) || null; }

    imageURL(card) { return card && card.image ? this._abs(card.image) : null; }
    backURL(card) { return card && card.back ? this._abs(card.back) : null; }
    _abs(path) { return this.base ? new URL(path, this.base).href : path; }

    /** best() plus the image URLs: what a "card name" field needs. */
    lookup(query, opts = {}) {
      const r = this.best(query, opts);
      if (!r) return null;
      return { ...r, imageUrl: this.imageURL(r.card), backUrl: this.backURL(r.card) };
    }

    search(query, { limit = 8, group = null, minScore = 0.55 } = {}) {
      const q = normalize(query);
      if (!q) return [];
      const out = [];
      for (const e of this.index) {
        if (group && e.card.group !== group) continue;
        const score = scoreName(q, e.key);
        if (score >= minScore) out.push({ card: e.card, score });
      }
      out.sort((a, b) => b.score - a.score || a.card.name.localeCompare(b.card.name) || a.card.id.localeCompare(b.card.id));
      return out.slice(0, limit);
    }

    /** Best match; ambiguous=true when other cards share the exact same name/score. */
    best(query, opts = {}) {
      const res = this.search(query, { ...opts, limit: 12 });
      if (!res.length) return null;
      const top = res[0];
      const ties = res.filter((r) => Math.abs(r.score - top.score) < 1e-9);
      return {
        card: top.card,
        score: top.score,
        ambiguous: ties.length > 1,
        alternatives: ties.slice(1).map((r) => r.card),
      };
    }
  }

  // url: where cards.json lives; default P986/cards/cards.json whatever page this is
  async function load(url) {
    if (!url) {
      const here = typeof document !== 'undefined' && document.currentScript && document.currentScript.src;
      url = new URL('cards/cards.json', (_scriptBase || here || document.baseURI));
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not load ${url}: HTTP ${res.status}`);
    const base = new URL('../', new URL(url, document.baseURI)).href;   // P986/
    return new CardDB((await res.json()).cards, base);
  }

  return { CardDB, load, normalize, similarity };
});
