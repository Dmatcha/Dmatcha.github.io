/*
 * Japanese for P986/player.html. Loaded in its <head> right after ../lang.js.
 * Only what is DISPLAYED changes: saved data, Firebase sync and card names stay English.
 * Card data (spells, items, map cards, blessings, curses, buddies) is not translated yet.
 */
(() => {
  'use strict';
  if (document.documentElement.lang !== 'ja') return;

  /* ---------- exact strings ---------- */
  const UI = {
    'Player': 'プレイヤー', 'PLAYER': 'プレイヤー', 'RESET': 'リセット',

    // bars, attributes, bottom bar
    'Life': 'ライフ', 'Mana': 'マナ', 'Stamina': 'スタミナ', 'Energy': 'エネルギー', 'Empower': 'エンパワー', 'Coalesce': 'コアレス',
    'Endurance': '体力', 'Potency': '魔力', 'Mastery': '熟練', 'Strength': '筋力', 'Skill': '技量', 'Luck': '運',
    'Level:': 'レベル：', 'Tinge:': '魔彩：', 'Arcane:': '秘術：',
    'Decrease': '減らす', 'Increase': '増やす',
    'Press and hold to activate': '長押しで発動',
    'Press and hold to activate luck': '長押しで運を発動',
    'Press and hold to level up': '長押しで能力を上げる',

    // session
    'Join Session': 'セッション参加', 'JOIN': '参加', 'CONNECTED': '接続済み',
    'Enter the 4-character code from your Host': '語り手の4文字コードを入力',
    'Please enter your player name first.': '先にプレイヤー名を入力してください。',
    'Please choose your Soulbound Artefact first.': '先に魂結の遺物を選んでください。',
    'Please choose your Iris first.': '先に瞳を選んでください。',
    'Please enter a valid 4-character code.': '正しい4文字コードを入力してください。',
    'Looking for session...': 'セッションを検索中…',
    'Session not found. Check the code and try again.': 'セッションが見つかりません。コードを確認してください。',
    'This session has expired.': 'このセッションは期限切れです。',
    'Waiting for host to accept...': '語り手の承認待ち…',
    'Connection error. Please try again.': '接続エラー。もう一度お試しください。',
    'Session ended by host.': '語り手がセッションを終了しました。',
    '⚿ Session locked': '⚿ 参加受付終了',

    // turn actions
    'ACT': '行動', 'REVEAL': '公開', 'REVEAL!': '公開！', 'END TURN': 'ターン終了',
    'SENDING…': '送信中…', 'TRY AGAIN': '再試行', 'LOCKED': '確定済み', 'Choose a card': 'カードを選ぼう',
    'Press and hold for 0.9 seconds to end your turn': '0.9秒の長押しでターン終了',
    'Status Effects': '状態効果', 'Last turn!': '最後のターン！',

    // coinpurse
    'Coinpurse': 'コイン袋', 'Toggle Coinpurse': 'コイン袋を開閉', 'Balance': '残高',
    'Gold': '金貨', 'Silver': '銀貨', 'Alloy': '合金貨', 'Old Coin': '古銭', 'Rare Coin': '希少コイン',
    'Radiant hue masks its electrical abilities. Highly coveted.': '輝く色合いは、秘めた雷の力を隠している。誰もが欲しがる逸品。',
    'Purified metals, silver in name only.': '精錬された金属。銀とは名ばかり。',
    'Useless scrap used as legal tender.': '通貨として使われる、役立たずの屑鉄。',
    'Some still value this relic of the old world, before the fall of that empire...': 'かの帝国が滅びる前の、旧世界の遺物。今なお価値を見出す者がいる…',
    'Possession and exchange is forbidden outside its kingdom of origin.': '発行した王国の外では、所持も取引も禁じられている。',
    'Spend Coins': 'コインを使う',

    // character
    'Toggle Character Options': 'キャラクター設定を開閉',
    "Player's Constellation": 'プレイヤーの星座',
    'Innate': '生来', 'Proficiency': '得意', 'Interest': '興味', 'Fear': '恐れ', 'Hate': '憎しみ', 'Love': '愛', 'Source': '源',
    'Studious': '勤勉', 'Insight': '洞察', 'Wayfinding': '道標', 'Revelry': '祝宴',
    'Magicks': '魔法', 'Weapons': '武器', 'Archery': '弓術', 'Hands': '素手',
    'Animalist': '動物', 'Naturalist': '自然', 'Chemist': '化学', 'Avarist': '富',
    'Beasts': '獣', 'Insects': '虫', 'Abominations': '異形', 'Spirits': '霊',
    'Authority': '権力', 'Aggression': '暴力', 'Sickness': '病', 'Religion': '宗教',
    'People': '人', 'Places': '場所', 'Things': '物', 'Ideas': '思想',
    'Ambition': '野心', 'Trust': '信頼', 'Passion': '情熱', 'Chaos': '混沌',
    'Lock Choices?': 'この内容で確定？', 'The Madness...': '狂気が囁く…',
    'Blessings': '祝福', 'Curses': '呪い', 'Draw a Blessing': '祝福を引く', '+ Draw Blessing': '＋ 祝福を引く',
    'Draw a Curse': '呪いを引く', '+ Draw Curse': '＋ 呪いを引く',
    'Sacrifice': '捧げる', 'Sacrifice this blessing': 'この祝福を捧げる',
    'CONSTELLATION': '星座', 'GUIDING STAR': '導きの星', 'OMEN': '予兆', '[Awaiting descriptor]': '［解説は準備中］',

    // constellation titles
    'Constellation of the Twilight Ivy': '黄昏の蔦座',
    '[Curving across the cosmos, it is said this cluster of stars is responsible for the birth of many worlds. Act as if you have chosen both Animalist and Naturalist: become an expert at foraging and succeed camp challenges, recover more at camps; you may start with a buddy creature, if its life were to be reduced to zero, instead set its life to 1 and stun it for the remainder of the cycle, other animals and beasts are friendlier toward you.]':
      '［宇宙に弧を描くこの星の群れは、数多の世界を生んだと伝えられる。「動物」と「自然」の両方を選んだものとして扱う：採集の達人となり、野営の挑戦に成功し、野営でより多く回復する。相棒を1体連れて開始してもよい。そのライフが0になる場合は、代わりに1にし、サイクル終了まで気絶させる。ほかの動物や獣は、あなたに友好的になる。］',
    'Star in the Faraway Fog': '遥かな霧の星',
    '[Like a lighthouse, the light of this star is visible always, however faint. You fear abominations and spirits equally, having a severe aversion to the occult. Should you overcome this fear, gain a moment of favour and occasionally act as if you have Blessing of the Nightmare Slayer (you may target abominations, horrors, ghosts, spirits, and other occult-related foes).]':
      '［灯台のように、この星の光はかすかでも常に見えている。あなたは異形と霊を等しく恐れ、怪異を激しく忌み嫌う。この恐れを克服したなら、ひとときの加護を得て、時に Blessing of the Nightmare Slayer を持つものとして振る舞える（異形、恐怖の化身、幽霊、霊など、怪異に連なる敵を対象にできる）。］',
    'Constellation of the Diamond Locket': '金剛石のロケット座',
    "[By way of clasping a device similar to this constellation\\'s appearance, it is said one may be transformed. Sadly such things disappeared long ago, along with their wielders. Few Anim remain with memory of its history.]":
      '［この星座の形に似た装具を握りしめれば、姿を変えられるという。悲しいかな、そうした品は使い手とともに遠い昔に失われた。その歴史を覚えているアニムは、もうわずかしかいない。］',
    'Guiding Star of the Tower': '塔の導き星',
    "[A righteous air surrounds the few who can pick out this star among all others, even fewer can describe in detail the robe that follows this stalwart comet. Often mistaken for belonging to a royal court, you\\'re most likely to feel at home among the academies.]":
      '［数多の星からこの星を見分けられる者は少なく、清廉な気をまとっている。この毅然たる彗星が引く衣を詳しく語れる者は、さらに少ない。宮廷の者と間違われがちだが、あなたが最も落ち着けるのは、きっと学び舎だろう。］',
    'Deep Dark Mark': '深き闇の刻印',
    "[Seen behind the eyes, in dreams, and in the darkest part of night skies. A quiet, numbing sensation accompanies this manifestation of dooms. Yet, in blackest inks all colours are welcome, united as one. The shape is described as being similar to that of the Hunter\\'s Mark. If you look to your shadow, you may find what you seek.]":
      '［瞼の裏に、夢の中に、そして夜空の最も暗き場所に現れる。この破滅の顕現は、静かな痺れを伴う。されど漆黒の墨の中では、あらゆる色が迎え入れられ、ひとつになる。その形は「狩人の刻印」に似るという。己の影を覗けば、求めるものが見つかるかもしれない。］',

    // relationships and buddy
    'Toggle Relationships': '人間関係を開閉', 'Relationships': '人間関係', 'Beastfriend': '獣の友',
    'Add Character': '人物を追加', 'Character Name': '人物名', 'Save name': '名前を保存',
    'No Relationship': '関係なし', 'Familiar': '顔見知り', 'Friendly': '好意的', 'Friends': '友達',
    'Accomplice': '共犯者', 'Companion': '仲間', 'Partner': 'パートナー', 'Lover': '恋人', 'Best Friend': '親友',
    'Delete this character?': 'この人物を削除しますか？',
    'Please enter a player name first!': '先にプレイヤー名を入力してください！',
    'Please enter a character name first!': '先に人物名を入力してください！',
    'Please enter a name before selecting an image.': '画像を選ぶ前に名前を入力してください。',
    'This is an official character. Their portrait cannot be changed.': '公式の人物です。肖像は変更できません。',
    'Please select an image file.': '画像ファイルを選んでください。',
    'Image file size must be less than 5MB.': '画像は5MB未満にしてください。',
    'Maximum of 3 characters allowed': '追加できる人物は3人までです',
    '+ Add Buddy': '＋ 相棒を追加', 'Choose a Buddy!': '相棒を選ぼう！', 'Cancel': 'キャンセル', 'Release companion': '相棒を手放す',

    // inventory
    'Toggle Inventory': '持ち物を開閉', 'Inventory': '持ち物', 'Add Item': 'アイテムを追加',
    'Item': 'アイテム', 'Iris': '瞳', 'Soulbound Artefact': '魂結の遺物',
    'Consume': '消費', 'Use': '使う', 'Consume this item': 'このアイテムを消費',
    'Items:': '持ち物：', 'Fill Item Slots First': '先に空き枠を埋めよう', 'Capacity Full': '容量いっぱい',
    'Hard Limit': '上限', '+ Add Item Slot': '＋ 枠を追加', 'Hard limit of 20 slots reached': '枠は20が上限です',
    'Hard limit of 20 inventory slots reached!': '持ち物の枠は20が上限です！',
    'Zoomed view': '拡大表示', 'Tap to close': 'タップで閉じる',

    // mind and spells
    'Toggle Mind/Spells': '精神と呪文を開閉', 'Mind & Spells': '精神と呪文', 'Mind': '精神', 'Minds': '精神',
    'Learn New Spell': '新しい呪文を覚える', 'Spells:': '呪文：', 'Spells': '呪文', '~ Actions': '～ アクション',
    'NEW SPELL': '新しい呪文', 'NEW LEGENDARY SPELL': '新しい伝説呪文',
    'ENTER ANY NON-LEGENDARY SPELL': '伝説以外の呪文を入力',
    'Regular Spell': '通常呪文', 'Legendary Spell': '伝説呪文', 'Spell (via The Wand)': '呪文（The Wand 経由）',
    'Basic Action': '基本アクション', 'Cast': '詠唱', 'Focus': '集中', '✓ Cast!': '✓ 詠唱！', 'Used!': '使用済み！',
    'Your mind cannot open without a Soulbound Artefact and Iris. Add them in your Inventory first.':
      '魂結の遺物と瞳がなければ、精神は開かれません。先に持ち物に追加してください。',
    'The Wand can only hold non-legendary spells!': 'The Wand に込められるのは伝説以外の呪文だけです！',
    'Please improve Mastery or Potency to expand spell slots!': '呪文の枠を増やすには、熟練か魔力を上げてください！',
    'No spells available to learn!': '覚えられる呪文がありません！',
    'Not enough Stamina!': 'スタミナが足りません！',
    'Not enough Hearts of the required types!': '必要な種類のハートが足りません！',
    'Not enough resources to use this action!': 'このアクションを使うリソースが足りません！',
    'Not enough resources to cast this spell!': 'この呪文を詠唱するリソースが足りません！',
    'Not enough resources for the non-Madness costs of this spell!': '狂気以外のコストが足りません！',
    'You must be in a session for the Host to resolve Madness costs.\nJoin a session first.':
      '狂気のコストは語り手が処理します。\n先にセッションに参加してください。',
    'X must be at least 1.': 'X は1以上にしてください。',

    // memo book
    "Scathe's Memo Book": 'Scathe の手記', 'Write what is, was, or will be true.': '今の、かつての、これからの真実を記せ。',
    'Write your entry here...': 'ここに記す…', 'Close — Remove Madness': '閉じる ― 狂気を払う', 'Write': '記す',

    'Are you sure you want to RESET ALL DATA?': 'すべてのデータをリセットします。よろしいですか？'
  };

  /* ---------- strings with names or numbers in them ---------- */
  const t = s => UI[s] || s;
  const COINS = s => s.replace(/(\d+) (Gold|Silver|Alloy|Old Coin|Rare Coin)/g, (_, n, c) => t(c) + n + '枚').replace(/, /g, '、');
  const PATTERNS = [
    [/^~20 Alloy = 1 Silver\s+·\s+12 Silver = 1 Gold$/, () => '合金貨 約20 ＝ 銀貨1　·　銀貨12 ＝ 金貨1'],
    [/^Spent: (.*)$/, m => '支払い：' + COINS(m[1])],
    [/^(.*)'s Constellation$/, m => t(m[1]) + 'の星座'],
    [/^(.*)'s Traits$/, m => t(m[1]) + 'の特性'],
    [/^(.*)'s Bonds$/, m => t(m[1]) + 'の絆'],
    [/^Connected as (.*)!$/, m => m[1] + 'として接続しました！'],
    [/^Reconnected to session (.*)$/, m => 'セッション ' + m[1] + ' に再接続しました'],
    [/^Card (.) selected!$/, m => 'カード' + m[1] + 'を選びました！'],
    [/^Tap to close\s+·\s+(.*)$/, m => 'タップで閉じる  ·  ' + t(m[1])],
    [/^Focusing… (\d+)s$/, m => '集中中… ' + m[1] + '秒'],
    [/^(\d+) turns remaining$/, m => '残り' + m[1] + 'ターン'],
    [/^\+(\d+) cost$/, m => 'コスト＋' + m[1]],
    [/^Pay: (.*)$/, m => '支払い：' + m[1]],
    [/^(\w+) icon$/, m => t(m[1]) + 'のアイコン'],
    [/^Release (.*)\?$/, m => m[1] + ' を手放しますか？'],
    [/^Consume "(.*)"\?$/, m => '「' + m[1] + '」を消費しますか？'],
    [/^Discard "(.*)"\? This action cannot be undone\.$/, m => '「' + m[1] + '」を捨てますか？元に戻せません。'],
    [/^Sacrifice "(.*)"\? This blessing will be lost until you die\.$/, m => '「' + m[1] + '」を捧げますか？死ぬまで失われます。'],
    [/^No more (blessings|curses) available!$/, m => (m[1] === 'blessings' ? '祝福' : '呪い') + 'はもうありません！'],
    [/^"(.*)" can't be carried in your item inventory\.$/, m => '「' + m[1] + '」は持ち物に入れられません。'],
    [/^You already have "(.*)" in your inventory\. Non-consumable items must be unique\.$/, m => '「' + m[1] + '」はすでに持っています。消耗品以外は1つまでです。'],
    [/^Fill all (\d+) slots? before adding more$/, m => '追加する前に' + m[1] + '枠すべてを埋めてください'],
    [/^Maximum capacity reached \((\d+) slots\)\. Level up Endurance to carry more\.$/, m => '容量の上限（' + m[1] + '枠）です。体力を上げると増やせます。'],
    [/^Add new item slot \((\d+)\/(\d+) items, (\d+) slots\)$/, m => '枠を追加（アイテム ' + m[1] + '/' + m[2] + '、' + m[3] + '枠）'],
    [/^Please complete all (\d+) existing slots? before adding more items!$/, m => '追加する前に、今ある' + m[1] + '枠をすべて埋めてください！'],
    [/^Inventory capacity reached! You can carry a maximum of (\d+) items\. Level up Endurance to increase capacity\.$/, m => '持ち物がいっぱいです！持てるのは' + m[1] + '個まで。体力を上げると増やせます。'],
    [/^Use "(.*)"\?$/, m => '「' + m[1] + '」を使いますか？'],
    [/^Forget (.*)\?$/, m => m[1] + ' を忘れますか？'],
    [/^Cast "(.*)"\?\nThis costs (.*) — the Host will verify and deduct it\.$/, m => '「' + m[1] + '」を詠唱しますか？\nコスト：' + m[2] + '（語り手が確認して差し引きます）'],
    [/^Cast "(.*)"\?$/, m => '「' + m[1] + '」を詠唱しますか？'],
    [/^No response from Host for "(.*)"\.\nThe Host may not be connected\.$/, m => '「' + m[1] + '」に語り手の応答がありません。\n接続されていない可能性があります。'],
    [/^Cannot cast "(.*)" — insufficient Madness!\n\(Host reports: (.*) Madness available, need (.*)\)$/, m => '「' + m[1] + '」は詠唱できません。狂気が足りません！\n（所持 ' + m[2] + '、必要 ' + m[3] + '）'],
    [/^Invalid resource\. Choose: .*$/, () => '無効なリソースです。Life、Stamina、Mana、Energy、Empower、Coalesce から選んでください。'],
    [/^How much (.*) to spend for X\?$/, m => 'X に使う ' + m[1] + ' の量は？'],
    [/^This legendary slot can only learn spells from (.*)'s pool:\n([\s\S]*)$/, m => 'この伝説枠で覚えられるのは ' + m[1] + ' の呪文だけです：\n' + m[2]],
    [/^You already know all available spells!\n\nSpells known: (\d+)\nRaise Level, Potency, or Mastery to unlock more\.$/, m => '覚えられる呪文はすべて習得済みです！\n\n習得数：' + m[1] + '\nレベル、魔力、熟練を上げると増えます。'],
    [/^No spells available at your current Spell Level \((\d+)\)\.([\s\S]*)$/, m => '現在の呪文レベル（' + m[1] + '）で覚えられる呪文はありません。']
  ];

  function translate(s) {
    if (typeof s !== 'string') return s;
    const core = s.trim();
    if (!core) return s;
    let out = Object.prototype.hasOwnProperty.call(UI, core) ? UI[core] : null;
    if (out === null) {
      for (const [re, fn] of PATTERNS) {
        const m = core.match(re);
        if (m) { out = fn(m); break; }
      }
    }
    return out === null ? s : s.replace(core, () => out);
  }

  /* ---------- character sketch (same order and voice as the English) ---------- */
  const TRAITS = {
    studious: n => `${n}は勤勉な学徒。新しい呪文を選ぶ際、呪文は常に公開される。野営ではエネルギーを追加で1回復する。`,
    insight: n => `${n}は鋭い洞察の持ち主で、謎を解く道筋を見抜ける。野営では一部のクエストを進められる。`,
    wayfinding: n => `${n}は不思議なほど方角に聡く、伏せられたマップカードを1日1回、1枚公開できる。野営では、休む前に町や村へ少し立ち寄れる。`,
    revelry: n => `${n}は祝いの席と人生の愉しみに喜びを見出す。祝いの嗜好品から恩恵を得られ、すべての人間関係はハート2から始まる。野営では、休む前に嵐鴉の酒場へ少し立ち寄れる。`,
    magicks: n => `魔法に通じた${n}は、呪文を選ぶ際、特定の副分類のカードを出すよう求められる。`,
    weapons: n => `武器の修練を積んだ${n}は、攻撃が当たれば1サイクルに1回、会心の一撃を放てる。`,
    archery: n => `熟達の射手${n}は、決して的を外さない。外れた場合も、威力を落としたダメージを与える。`,
    hands: n => `${n}の器用なもの、それは…手！ 戦闘用の装備がない時、${n}は手先の早業と接近格闘をこなし、武器を使わない近接攻撃に反撃できる。素手の近接攻撃はすべて「速攻」を得る。`,
    animalist: n => `動物と心を通わせる${n}は、歩く獣図鑑。相棒を連れて開始する。この相棒のライフが0になる場合は、代わりに1にし、サイクル終了まで気絶させる。`,
    naturalist: n => `自然に身を捧げる${n}は、野営で採集し、能力値をさらに回復できる。野営の挑戦にはすべて成功する。`,
    chemist: n => `自称化学者の${n}は、飲んだものの悪影響を時に免れる。交渉役の時は、飲み物を勧めて相手の興味や忍耐を高められる。`,
    avarist: n => `強欲に駆られる${n}は富の最大化を求め、時に商人と取引をまとめる。名声や悪名の変化が${n}によるものなら、コインを1枚得る。`,
    beasts: n => `${n}は獣や猛々しい生き物を前にすると、恐れおののく。（恐怖とパニックを得る。）`,
    insects: n => `虫への恐れに囚われた${n}は、這い回るものを目にするとパニックに陥る。（パニックを得る。）`,
    abominations: n => `${n}は怪物、異形、この世の不自然な怪異を目にすると嫌悪に震える。（自分のターン開始時にスタミナを失う。）`,
    spirits: n => `${n}は幽霊、霊、亡霊、その他の怪奇を前にすると、恐れおののく。（恐怖とパニックを得る。）`,
    authority: n => `${n}は権力を忌み嫌い、あらゆる支配の仕組みに抗わずにいられない。（該当する場面では、激昂や狂気を抑えるため抵抗判定を行う。）`,
    aggression: n => `${n}はいかなる暴力にも耐えられず、激怒するか、完全に心を閉ざす。（該当する場面では、激昂や狂気を抑えるため抵抗判定を行う。）`,
    sickness: n => `${n}は病と疫を激しく忌み、どんな状況でも徹底して清潔を保つ。（該当する場面では、自分のターン開始時にスタミナを失う。）`,
    religion: n => `${n}は宗教を忌み嫌い、宗教にまつわるものに出会うと、何かせずにいられない。（該当する場面では、激昂を抑えるため、狂気を得るかスタミナを失う。）`,
    people: n => `${n}の一番好きな居場所は、見知った優しい顔に囲まれるところ。`,
    places: n => `情景に深く心を動かされる${n}は、旅した地の記憶を鮮やかに呼び起こす。帰郷を恋い、まだ見ぬ景色に焦がれる。`,
    things: n => `秘めた小物、聖なる書。探し求める答えは、そのどれかにあると${n}は知っている。`,
    ideas: n => `思想は眠り、育ち、花開き、我々の誰よりも長く生きる。${n}の自我も正義も夢も、豊かな内なる世界に支えられている。`,
    ambition: n => `力は明確な理想から生まれる。成就は必然、${n}の手の中にある。`,
    trust: n => `ある者はそれを信仰と呼ぶが、${n}はこう言い切る。証こそが確信を築く、と。`,
    passion: n => `熱に浮かされようと、燻ろうと、覚えのある想いが${n}の鼓動を燃やす。`,
    chaos: n => `荒々しく、されど決して揺るがない。潮も風も比べものにならない。身を委ねるか、踏みとどまるか。${n}は素人でも達人でもない。`
  };

  window.PLAYER_JA = {
    description: (name, order, chosen) =>
      order.map(row => TRAITS[chosen[row]]).filter(Boolean)
        .map(f => f(name === 'Player' ? 'プレイヤー' : name)).join('')
  };

  /* ---------- apply to the page, now and whenever it changes ---------- */
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = 'script,style,textarea';

  function textNode(n) {
    if (!n.parentElement || n.parentElement.closest(SKIP)) return;
    const v = translate(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  function attrs(e) {
    for (const a of ATTRS) {
      if (!e.hasAttribute(a)) continue;
      const old = e.getAttribute(a), v = translate(old);
      if (v !== old) e.setAttribute(a, v);
    }
  }
  function walk(root) {
    if (root.nodeType === Node.TEXT_NODE) return textNode(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.matches('script,style')) return;
    attrs(root);
    for (const child of root.childNodes) walk(child);
  }

  new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'childList') r.addedNodes.forEach(walk);
      else if (r.type === 'characterData') textNode(r.target);
      else attrs(r.target);
    }
  }).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS
  });

  document.addEventListener('DOMContentLoaded', () => { walk(document.documentElement); document.title = 'プレイヤー'; });

  for (const name of ['alert', 'confirm', 'prompt']) {
    const native = window[name].bind(window);
    window[name] = (msg, ...rest) => native(translate(msg), ...rest);
  }

  const style = document.createElement('style');
  style.textContent = `
    :lang(ja) body{font-family:"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic UI",Meiryo,sans-serif}
    :lang(ja) .traits-description,:lang(ja) .coin-sublabel{line-height:1.7;line-break:strict}`;
  document.head.append(style);
})();
