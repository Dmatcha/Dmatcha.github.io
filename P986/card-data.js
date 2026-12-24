/*
 * P986 card data for player.html.
 * Builds the shapes player.html uses (spellDB, inventoryDB, blessingsDB,
 * cursesDB, BUDDIES, PLAYER_MAP_CARDS_DB, NPC_CARD_FRONTS) from cards.json.
 *
 *   const data = await P986CardData.load();   // picks EN or JA by <html lang>
 *   data.spellDB, data.inventoryDB, ...
 *
 * Card NAMES always stay English: they are the keys used by saved state and
 * Firebase sync. In Japanese mode the Japanese file's nameEn is used as the
 * key and name, and only the text fields (rules, flavor, type lines) change.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.P986CardData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // costText token -> spell cost type used by player.html (COST_ICONS keys).
  // Tokens not listed here ({o}, {x}, {1}) are not part of the payable cost,
  // exactly as in the current embedded data.
  const COST_TOKEN_TYPES = {
    stamina: 'stamina', m: 'mana', life: 'life', empower: 'empower',
    e: 'energy', madness: 'madness', crys: 'coalesce'
  };

  const SCENE_FOLDERS = [
    { folder: 'A', from: 0, to: 9 },
    { folder: 'B', from: 10, to: 39 },
    { folder: 'C', from: 40, to: 63 }
  ];

  function costFromText(costText) {
    const tokens = (costText || '').match(/\{[^}]+\}/g) || [];
    const order = [];
    const totals = {};
    for (const token of tokens) {
      const key = token.slice(1, -1).toLowerCase();
      const type = COST_TOKEN_TYPES[key];
      if (!type) continue;
      if (!(type in totals)) { totals[type] = 0; order.push(type); }
      totals[type] += 1;
    }
    return order.map(type => ({ type, amount: totals[type] }));
  }

  function sceneFolder(number) {
    const n = parseInt(number, 10);
    const hit = SCENE_FOLDERS.find(f => n >= f.from && n <= f.to);
    return hit ? hit.folder : 'A';
  }

  function byName(card) { return card.nameEn || card.name; }

  function build(db, extras) {
    extras = extras || {};
    const cards = db.cards || db;
    const out = {
      spellDB: {}, inventoryDB: { artefacts: {}, irises: {}, items: {} },
      blessingsDB: {}, cursesDB: {}, BUDDIES: [],
      PLAYER_MAP_CARDS_DB: [], NPC_CARD_FRONTS: {}
    };
    const byGroup = {};
    for (const card of cards) (byGroup[card.group] = byGroup[card.group] || []).push(card);

    for (const card of byGroup.spells || []) {
      const name = byName(card);
      const extra = (extras.spells || {})[name] || {};
      out.spellDB[name] = {
        name,
        primaryType: card.type,
        secondaryType: card.subtype,
        cost: costFromText(card.costText),
        description: card.rules + (card.flavor ? '\n<em>' + card.flavor + '</em>' : ''),
        image: card.image,
        difficultyLevel: extra.difficultyLevel || 0
      };
    }
    for (const [name, entry] of Object.entries(extras.extraSpells || {})) {
      if (!out.spellDB[name]) out.spellDB[name] = entry;
    }

    for (const card of byGroup.items || []) {
      const name = byName(card);
      if (out.inventoryDB.items[name]) continue;          // duplicate card names collapse
      out.inventoryDB.items[name] = {
        type: card.typeLine,
        description: card.rules + (card.flavor ? '\n\n' + card.flavor : ''),
        image: card.image
      };
    }
    for (const card of byGroup.souls || []) {
      out.inventoryDB.artefacts[byName(card)] = {
        type: card.typeLine, description: card.rules, image: card.image
      };
    }
    for (const card of byGroup.eyes || []) {
      out.inventoryDB.irises[byName(card)] = {
        type: card.typeLine, description: card.rules, image: card.image
      };
    }

    for (const card of byGroup.ex || []) {
      const name = byName(card);
      const extra = (extras.ex || {})[name] || {};
      const entry = {
        type: card.typeLine, rules: card.rules, flavor: card.flavor,
        sacrifice: extra.sacrifice || 0, active: extra.active || 'Passive',
        image: card.image
      };
      if (card.subtype === 'Curse') out.cursesDB[name] = entry;
      else out.blessingsDB[name] = entry;
    }

    // Buddies are matched by card id (buddys-<slug>), not by name: cards.json has
    // two cards named "Baby Rappy" (buddys-baby-rappy and buddys-big-rappy).
    const buddyCards = {};
    for (const card of byGroup.buddys || []) buddyCards[card.id] = card;
    for (const ref of extras.buddys || []) {
      const card = buddyCards[ref.id] || buddyCards['buddys-' + String(ref.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')];
      if (!card) continue;
      out.BUDDIES.push({
        type: card.typeLine,
        name: ref.name,
        image: ref.image,
        effect: String(card.rules || '').replace(/\n/g, '<br>')
      });
    }

    for (const card of byGroup.scenes || []) {
      const panels = card.rulesPanels || [];
      const folder = sceneFolder(card.number);
      out.PLAYER_MAP_CARDS_DB.push({
        folder,
        webp: '/maps/' + folder + '/' + card.number + '.webp',
        typeSubtype: card.typeLine,
        name: byName(card),
        descLeft: panels[0] || '',
        descMiddle: panels[1] || '',
        descRight: panels[2] || '',
        bumper: card.intro || '',
        flavour: card.flavor || ''
      });
    }

    // NPC portraits: copied verbatim from the extras file. player.html uses longer
    // names than cards.json for six foes ("Kleo Petra" vs "Kleo"), and those keys
    // are what saved data and Firebase sync already contain.
    for (const [name, image] of Object.entries(extras.npcFronts || {})) {
      out.NPC_CARD_FRONTS[name] = image;
    }
    return out;
  }

  function dbUrl() {
    const ja = typeof document !== 'undefined' &&
      document.documentElement.lang === 'ja';
    return ja ? '/ja/P986/cards/cards.json' : '/P986/cards/cards.json';
  }

  async function load(opts) {
    opts = opts || {};
    const url = opts.url || dbUrl();
    const extrasUrl = opts.extrasUrl || 'cards/player-extras.json';
    const [db, extras] = await Promise.all([
      fetch(url).then(r => { if (!r.ok) throw new Error(url + ' -> ' + r.status); return r.json(); }),
      fetch(extrasUrl).then(r => { if (!r.ok) throw new Error(extrasUrl + ' -> ' + r.status); return r.json(); })
    ]);
    return build(db, extras);
  }

  function loadSync(opts) {
    opts = opts || {};
    const url = opts.url || dbUrl();
    const extrasUrl = opts.extrasUrl || 'cards/player-extras.json';
    const get = (u) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', u, false);           // synchronous: the page needs the data before it renders
      xhr.send(null);
      if (xhr.status < 200 || xhr.status >= 300) throw new Error(u + ' -> ' + xhr.status);
      return JSON.parse(xhr.responseText);
    };
    return build(get(url), get(extrasUrl));
  }

  return { build, load, loadSync, costFromText, dbUrl };
});
