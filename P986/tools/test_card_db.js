// node P986/tools/test_card_db.js
const fs = require('fs');
const path = require('path');
const { CardDB } = require('../card-db.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../cards/cards.json'), 'utf8'));
const db = new CardDB(data.cards);
let fail = 0;
const check = (label, ok, extra = '') => {
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label} ${extra}`);
};

check('417 cards (416 + 2nd blank buddy)', data.cards.length === 417, data.cards.length);
check('ids unique', new Set(data.cards.map((c) => c.id)).size === 417);
check('front paths follow cards/<FOLDER>/fronts/XX.webp', data.cards.every((c) => /^cards\/[A-Z]+\/fronts\/\d{2,3}\.webp$/.test(c.image) && c.image.includes('/' + c.number + '.webp')));
const byName = (n) => data.cards.find((c) => c.name === n);
check('buddy power/life', byName('Fiery Zapfiend').power === 2 && byName('Fiery Zapfiend').life === 3);
check('X life kept', byName('Bandits \u2014 Dastardly Duo').life === 'X');
check('spell cost', byName('Sprint, Dash, Run').costText === '{u}');
check('lookup gives image + back', (() => { const r = db.lookup('hitomy'); return r && r.card.name === 'Hitomi' && r.card.image && r.card.back; })());

const top = (q, o) => { const b = db.best(q, o); return b && b.card.id; };
check('exact', top('Hitomi') === 'npc-hitomi');
check('lowercase', top('hitomi') === 'npc-hitomi');
check('typo', top('hitomy') === 'npc-hitomi');
check('prefix', top('swiftw') === db.best('swiftwalk').card.id);
check('swiftwalk', /swiftwalk/i.test(db.best('swiftwalk').card.name));
const mix = db.best('mixology');
check('mixology ambiguous', mix.ambiguous && mix.alternatives.length === 1);
check('knights 2', /knights ii/i.test(db.best('knights 2').card.name));
check('library x4', db.best('library', { group: 'scenes' }).alternatives.length === 3);
check('placeholder hidden', !db.search('-').length && !db.search('missingno').some((r) => r.card.placeholder));
check('empty query', db.search('   ').length === 0);
check('nonsense', db.search('zzzzqqqq').length === 0);
process.exit(fail ? 1 : 0);
