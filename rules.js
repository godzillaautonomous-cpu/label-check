// The watch list and the verdict. Claude (or a barcode lookup) only supplies text; every judgement is made here.
// level: avoid | check.  abroad.kind: banned | limited | warning | myth
(function (root) {
  const B = (kind, text) => ({ kind, text });
  const GROUPS = {
    dyes: 'Artificial colors', gmo: 'GMO ingredients', preserv: 'Risky preservatives', fats: 'Industrial fats',
    sweet: 'Artificial sweeteners and HFCS', flour: 'Flour treatments', forever: 'Forever chemicals (PFAS)',
    emuls: 'Emulsifiers and thickeners', flavor: 'Flavorings', upf: 'Mass-production markers'
  };
  const num = (c, n) => new RegExp(`\\b${c}\\s*(?:dye\\s*)?(?:no\\.?\\s*|#\\s*|number\\s*)?${n}\\b`);
  const RULES = [
    { id: 'red3', g: 'dyes', level: 'avoid', name: 'Red 3 (erythrosine)', re: [num('red', 3), /erythrosine/], e: ['127'],
      why: 'Caused thyroid tumors in rats. The FDA has revoked it for food, with a January 2027 deadline, so old stock may linger.',
      abroad: B('limited', 'EU: allowed only in cocktail, candied and Bigarreaux cherries. Banned in California from January 1, 2027.') },
    { id: 'red40', g: 'dyes', level: 'avoid', name: 'Red 40 (Allura Red)', re: [num('red', 40), /allura red/], e: ['129'],
      why: 'Petroleum-based dye. Linked to hyperactivity in some children.',
      abroad: B('warning', 'EU: allowed, but the pack must warn of a possible effect on children’s activity and attention.') },
    { id: 'yellow5', g: 'dyes', level: 'avoid', name: 'Yellow 5 (tartrazine)', re: [num('yellow', 5), /tartrazine/], e: ['102'],
      why: 'Petroleum-based dye. Linked to hyperactivity in some children and to allergic-type reactions in a few people.',
      abroad: B('warning', 'EU: allowed, but the pack must carry the children’s activity and attention warning.') },
    { id: 'yellow6', g: 'dyes', level: 'avoid', name: 'Yellow 6 (Sunset Yellow)', re: [num('yellow', 6), /sunset yellow/, /yellow\s*(?:no\.?|nos\.?|#)?\s*5\s*(?:lake)?\s*(?:and|&|\/|,)\s*(?:#|no\.?)?\s*6\b/], e: ['110'],
      why: 'Petroleum-based dye. Linked to hyperactivity in some children.',
      abroad: B('warning', 'EU: allowed, but the pack must carry the children’s activity and attention warning.') },
    { id: 'green3', g: 'dyes', level: 'avoid', name: 'Green 3 (Fast Green)', re: [num('green', 3), /fast green/], e: ['143'],
      why: 'Petroleum-based dye, rarely used.', abroad: B('banned', 'EU and UK: not permitted in food.') },
    { id: 'blue', g: 'dyes', level: 'avoid', name: 'Blue 1 or Blue 2', re: [num('blue', 1), num('blue', 2), /brilliant blue/, /indigotine|indigo carmine/], e: ['133', '132'],
      why: 'Petroleum-based dye with no nutritional purpose. Evidence of harm is limited.' },
    { id: 'eudyes', g: 'dyes', level: 'avoid', name: 'Other synthetic dye', re: [/carmoisine|azorubine|ponceau|quinoline yellow|patent blue|brilliant black|citrus red|\borange b\b|amaranth \(?e|green s\b/], e: ['104', '122', '123', '124', '131', '142', '151', '155'],
      why: 'Synthetic dye. Most of these are not approved for food in the US.' },
    { id: 'tio2', g: 'dyes', level: 'avoid', name: 'Titanium dioxide', re: [/titanium dioxide/], e: ['171'],
      why: 'Whitener. European regulators could not rule out damage to DNA from its tiny particles.',
      abroad: B('banned', 'EU: banned in food since 2022. Still allowed in Great Britain and the US.') },
    { id: 'artcolor', g: 'dyes', level: 'avoid', name: 'Unnamed artificial color', re: [/artificial(?:ly)? colou?r/, /artificial flavou?rs?\s*(?:and|&|or)\s*colou?r/, /\bfd\s*&\s*c\b/, /\bd\s*&\s*c\b/, /synthetic colou?r/],
      why: 'The pack says a synthetic color is used.' },
    { id: 'coloradded', g: 'dyes', level: 'check', name: 'Color added, source not stated', re: [/colou?rs? added|added colou?r/], why: 'Could be plant-based or not. Look for the source in brackets.' },
    { id: 'caramel', g: 'dyes', level: 'check', name: 'Caramel color', re: [/caramel colou?r/], e: ['150c', '150d'],
      why: 'Some types contain 4-MEI, a possible carcinogen. US labels don’t have to say which type.' },

    { id: 'bromate', g: 'flour', level: 'avoid', name: 'Potassium bromate', re: [/bromate/], e: ['924'],
      why: 'Dough strengthener and possible human carcinogen.', abroad: B('banned', 'EU, UK, Canada, and reportedly China, India and Brazil. Banned in California from January 1, 2027.') },
    { id: 'ada', g: 'flour', level: 'avoid', name: 'Azodicarbonamide (ADA)', re: [/azodicarbonamide/], e: ['927a', '927'],
      why: 'Dough conditioner that breaks down into semicarbazide when baked.', abroad: B('banned', 'EU: not permitted in food. Reported banned in Australia and New Zealand. Canada and the US allow it.') },
    { id: 'bleach', g: 'flour', level: 'check', name: 'Bleached flour', re: [/(?<!un)\bbleached\b/, /benzoyl peroxide/, /chlorine dioxide/],
      why: 'Chemically whitened. “Unbleached” avoids it.' },

    { id: 'bvo', g: 'fats', level: 'avoid', name: 'Brominated vegetable oil', re: [/brominated/], e: ['443'],
      why: 'Builds up in the body and can affect the thyroid. The FDA revoked it in 2024.', abroad: B('banned', 'EU, California, and now the US.') },
    { id: 'pho', g: 'fats', level: 'avoid', name: 'Partially hydrogenated oil (trans fat)', re: [/partially[\s-]*hydrogenated/, /hydrogenated[^,;()]{0,30}shortening/],
      why: 'Artificial trans fat. Strong evidence that it raises heart disease risk.', abroad: B('banned', 'Canada: banned since 2018. EU: industrial trans fat capped at 2 g per 100 g of fat.') },
    { id: 'hydro', g: 'fats', level: 'check', name: 'Hydrogenated or interesterified oil', re: [/interesterified/, /(?<!partially[\s-]{0,3})(?<!non[\s-]?)\bhydrogenated\b/], why: 'Heavily processed fat. Not the same as trans fat, but a sign of an industrial product.' },
    { id: 'olestra', g: 'fats', level: 'avoid', name: 'Olestra', re: [/\bolestra\b|\bolean\b/], why: 'Fat substitute that blocks absorption of some vitamins.', abroad: B('banned', 'Reported as not approved in Canada or the EU.') },

    { id: 'propylparaben', g: 'preserv', level: 'avoid', name: 'Propylparaben', re: [/propyl\s?paraben|propyl p-?hydroxybenzoate/], e: ['216', '217'],
      why: 'Preservative with hormone-disrupting effects in animal studies.', abroad: B('banned', 'EU: removed from food in 2006. Banned in California from January 1, 2027.') },
    { id: 'bha', g: 'preserv', level: 'avoid', name: 'BHA', re: [/\bbha\b|butylated hydroxyanisole/], e: ['320'],
      why: 'US National Toxicology Program: “reasonably anticipated” to be a human carcinogen. The FDA is reviewing it.', abroad: B('myth', 'Often called “banned in Europe”. It isn’t: the EU allows it with limits.') },
    { id: 'bht', g: 'preserv', level: 'check', name: 'BHT', re: [/\bbht\b|butylated hydroxytoluene/], e: ['321'],
      why: 'Mixed animal evidence. Mostly found in long-life packaged food.', abroad: B('myth', 'Often called “banned in Europe”. It isn’t: the EU allows it with limits.') },
    { id: 'tbhq', g: 'preserv', level: 'check', name: 'TBHQ', re: [/\btbhq\b|tert-?\s?butyl\s?hydroquinone/], e: ['319'],
      why: 'Petroleum-derived. Immune effects seen in lab studies, not settled in people.', abroad: B('myth', 'Often called “banned in Europe”. It isn’t: the EU allows it with limits.') },
    { id: 'nitrite', g: 'preserv', level: 'avoid', name: 'Nitrites or nitrates', re: [/\b(?:sodium|potassium) nitr[ia]te/, /\bcuring salt|pink salt #|prague powder/], e: ['249', '250', '251', '252'],
      why: 'Can form cancer-causing nitrosamines. Processed meat is a proven human carcinogen (IARC group 1).', abroad: B('limited', 'EU: allowed, with limits tightened by a 2023 rule.') },
    { id: 'celery', g: 'preserv', level: 'check', name: 'Celery-based curing', re: [/(?:cultured )?celery (?:powder|juice|extract)/], why: 'In meat, this is a natural source of the same nitrites. “Uncured” can still mean nitrites.' },
    { id: 'benzoate', g: 'preserv', level: 'check', name: 'Benzoates', re: [/(?:sodium|potassium|calcium) benzoate|benzoic acid/], e: ['210', '211', '212', '213'], why: 'Can form small amounts of benzene in drinks that also contain vitamin C.' },
    { id: 'sulfite', g: 'preserv', level: 'check', name: 'Sulfites', re: [/sul(?:f|ph)ite|sul(?:f|ph)ur dioxide/], e: ['220', '221', '222', '223', '224'], why: 'Can trigger reactions, especially with asthma.' },
    { id: 'phosphate', g: 'preserv', level: 'check', name: 'Added phosphates', re: [/(?:sodium|potassium|calcium)[\w\s-]{0,24}phosphate|phosphoric acid/], why: 'High intake is a concern for kidneys and heart. Common in processed meat and cola.' },

    { id: 'hfcs', g: 'sweet', level: 'avoid', name: 'High-fructose corn syrup', re: [/high[\s-]*fructose/, /\bhfcs\b/, /glucose-fructose/], why: 'Industrial sweetener, usually from GMO corn. Excess fructose strains the liver.' },
    { id: 'aspartame', g: 'sweet', level: 'avoid', name: 'Aspartame', re: [/aspartame|nutrasweet|phenylketonurics/], e: ['951', '962'], why: 'IARC lists it as a possible carcinogen, on limited evidence.' },
    { id: 'sweeteners', g: 'sweet', level: 'avoid', name: 'Other artificial sweetener', re: [/sucralose|splenda|acesulfame|\bace[\s-]?k\b|saccharin|neotame|advantame/], e: ['955', '950', '954', '961', '969'], why: 'Synthetic sweetener. WHO advises against using these for weight control.' },
    { id: 'cyclamate', g: 'sweet', level: 'avoid', name: 'Cyclamate', re: [/cyclamate|cyclamic/], e: ['952'], why: 'Artificial sweetener seen in some imported food.', abroad: B('banned', 'Banned in the US since 1969–70, though the EU allows it.') },
    { id: 'erythritol', g: 'sweet', level: 'check', name: 'Erythritol or xylitol', re: [/erythritol|xylitol/], e: ['968', '967'], why: 'Early studies link high blood levels to clotting and heart events. Not settled. Xylitol is deadly to dogs.' },

    { id: 'pfas', g: 'forever', level: 'avoid', name: 'PFAS named on the pack', re: [/\bptfe\b|polytetrafluoro|perfluoro|polyfluoro|\bpfas\b|\bpfoa\b|\bpfos\b|teflon/], why: 'A forever chemical is named. This is rare: PFAS contamination almost never appears on a label.' },

    { id: 'carrageenan', g: 'emuls', level: 'check', name: 'Carrageenan', re: [/carrageenan/], e: ['407'], why: 'Linked to gut inflammation in lab and animal studies.' },
    { id: 'polysorbate', g: 'emuls', level: 'check', name: 'Polysorbates', re: [/polysorbate/], e: ['432', '433', '435'], why: 'Disturbed gut bacteria in animal studies.' },
    { id: 'cmc', g: 'emuls', level: 'check', name: 'Cellulose gum (CMC)', re: [/cellulose gum|carboxymethyl\s?cellulose/], e: ['466'], why: 'Changed gut bacteria in a small human trial.' },

    { id: 'artflavor', g: 'flavor', level: 'avoid', name: 'Artificial flavor', re: [/artificial(?:ly)? flavou?r/, /natural (?:and|&) artificial flavou?r/, /\bvanillin\b/], why: 'Synthetic flavoring. The pack doesn’t have to say what’s in it.' },
    { id: 'natflavor', g: 'flavor', level: 'check', name: 'Natural flavors', re: [/natural(?:ly)?[\w\s]{0,18}flavou?r/], why: 'A catch-all term. The source and any solvents aren’t disclosed.' },
    { id: 'msg', g: 'flavor', level: 'check', name: 'MSG', re: [/monosodium glutamate|\bmsg\b/], e: ['621'], why: 'Evidence of harm at normal amounts is weak. Mostly a sign of processed food.' }
  ];
  // Foods' hidden history: real concerns that no ingredient list can show.
  const UNSEEN = [
    { name: 'Forever chemicals (PFAS)', tip: 'Come from water, soil and packaging. Vary where your food comes from, and use less greaseproof takeout wrap.' },
    { name: 'Pesticide residue', tip: 'USDA Organic is the best sign on a pack.' },
    { name: 'Heavy metals', tip: 'Worst in rice, cocoa, some spices and large fish such as tuna.' },
    { name: 'BPA and similar can linings', tip: 'Glass or cartons avoid most of it.' },
    { name: 'GMO animal feed', tip: 'Meat, milk and eggs don’t have to say. Organic or Non-GMO Project seals cover feed.' }
  ];
  const UNSEEN_ABROAD = [
    { name: 'rBST (milk hormone)', text: 'Banned in the EU and never approved in Canada, over animal health. Look for organic milk.' },
    { name: 'Growth hormones in beef', text: 'The EU bans their use and the import of treated beef. Look for organic beef.' },
    { name: 'Ractopamine in pork and beef', text: 'The EU bans its use and imports. Look for organic, or “no ractopamine”.' },
    { name: 'Chlorine-washed chicken', text: 'Not accepted in the EU or UK. Look for “air-chilled”.' }
  ];
  const GMO = [
    ['corn', /\bcorn\w*|\bmaize\b|\bmasa\b|\bhominy\b|\bpolenta\b|\bgrits\b|\bdextrose\b|\bmaltodextrin\b|\bglucose syrup\b|\bmodified (?:food )?starch\b/],
    ['soy', /\bsoy\w*|\btofu\b|\bedamame\b|\btempeh\b|\bmiso\b|textured vegetable protein/],
    ['canola', /\bcanola\b|\brapeseed\b/], ['cottonseed', /\bcottonseed\b/],
    ['sugar beet', /\b(?:beet sugar|sugar beets?)\b|\bsugar\b/], ['papaya', /\bpapaya\b/],
    ['summer squash', /\bzucchini\b|\b(?:summer|yellow) squash\b/], ['mixed vegetable oil', /\bvegetable (?:oil|shortening)\b|\bmargarine\b/]
  ];
  const NOT_BEET = /\b(?:cane|coconut|date|maple|palm|turbinado|demerara|muscovado|panela|snap|alcohols?)\b|no (?:added )?sugar|less sugar|sugar[- ]free/;
  const NOT_CORN = /^\s*corn(?:ed|ish|ichons?|flower)\b/;
  const UPF = [/maltodextrin/, /modified [\w\s]{0,14}starch/, /hydroly[sz]ed/, /protein (?:isolate|concentrate)/, /mono-?\s?(?:and|&)\s?diglycerides|monoglycerides|\bdatem\b|stearoyl lactylate/, /\bcorn syrup\b|glucose syrup/, /invert (?:sugar|syrup)/, /yeast extract|autoly[sz]ed yeast/, /\bdextrose\b/, /disodium (?:inosinate|guanylate)/, /polydextrose/];

  // "No artificial colors" is a claim, not an ingredient. Only known claim wording is removed, so "Red No. 40" stays.
  const W = '(?:or|and|added|artificial|synthetic|flavou?rs?|colou?rs?|colou?ring|preservatives?|sweeteners?|nitrates?|nitrites?|ingredients|dyes?|msg|gmos?|hfcs|hormones?|bht|bha|high[ -]fructose|corn syrup|partially|hydrogenated|oils?|bioengineered|genetically|engineered|modified)';
  const START = '(?:artificial|synthetic|nitrates?|nitrites?|preservatives|high[ -]fructose|hfcs|msg|bht|bha|gmos?|bioengineered|genetically|partially|aspartame|added (?:msg|nitr|colou?r|preserv|hormone)\\w*)';
  const CLAIM = new RegExp(`\\b(?:no|not|without|never|contains no|free (?:of|from))[ \\t]+(?:any[ \\t]+)?${START}\\b(?:[ \\t]+${W}\\b)*`, 'g');
  const FREE = /\b(?:bht|bha|msg|gmo|nitrate|nitrite|aspartame|carrageenan|bromate|pfas|sulfite)[- ]free\b|\bnon[- ]hydrogenated\b|\bunbromated\b/g;
  const A = '(?:milk|wheat|soy(?:beans?)?|eggs?|peanuts?|tree nuts?|almonds?|cashews?|pecans?|walnuts?|coconut|sesame|fish|shellfish|and|ingredients)';
  const ALLERGEN = new RegExp(`\\b(?:may )?contains?:?\\s+${A}(?:[\\s,&]+${A})*(?=\\s*(?:[.;]|$))`, 'g');

  const clean = s => String(s || '').toLowerCase().normalize('NFKC').replace(/[‘’]/g, "'").replace(/[‐-―]/g, '-').replace(/-[ \t]*\n[ \t]*(?=[a-z])/g, '')
    .replace(CLAIM, ' ').replace(FREE, ' ').replace(/\s+/g, ' ').trim();

  // input: {text, complete, seals:{organic,nonGmo,bioengineered}, nova}; off: {groupId:true}
  function assess(input, off = {}) {
    const t = clean(input.text), s = input.seals || {}, out = [], on = g => !off[g];
    for (const r of RULES) {
      if (!on(r.g)) continue;
      let hit;
      for (const re of r.re) { const m = t.match(re); if (m) { hit = m[0].trim(); break; } }
      if (!hit) for (const e of r.e || []) { const m = t.match(new RegExp(`\\b(?:e|ins)[\\s-]?${e}(?:\\s?\\([ivx]+\\)|i{1,3})?(?![\\w])`)); if (m) { hit = m[0]; break; } }
      if (hit) out.push({ id: r.id, name: r.name, level: r.level, group: r.g, why: r.why, abroad: r.abroad, hit });
    }
    const ids = new Set(out.map(f => f.id));
    const drop = id => { const i = out.findIndex(f => f.id === id); if (i >= 0) out.splice(i, 1); };
    if (ids.has('artflavor')) drop('natflavor');
    if (ids.has('artcolor') && ['red3', 'red40', 'yellow5', 'yellow6', 'green3', 'blue'].some(i => ids.has(i))) drop('artcolor');
    if (on('gmo')) {
      const be = s.bioengineered || /bioengineered|genetically (?:modified|engineered)|derived from bioengineering/.test(t);
      if (be) out.push({ id: 'be', name: 'Declared bioengineered (GMO)', level: 'avoid', group: 'gmo', why: 'The pack itself says it contains GMO ingredients.' });
      else if (!s.organic && !s.nonGmo) {
        const crops = new Map();
        for (const tok of t.replace(ALLERGEN, ' ').split(/[,;:()\[\]{}.*]/)) {
          if (/\borganic\b|\bnon[- ]?gmo\b/.test(tok)) continue;
          for (const [crop, re] of GMO) {
            if (crop === 'sugar beet' && NOT_BEET.test(tok)) continue;
            if (crop === 'corn' && NOT_CORN.test(tok)) continue;
            const m = tok.match(re); if (m && !crops.has(crop)) crops.set(crop, m[0]);
          }
        }
        if (crops.size) out.push({ id: 'gmorisk', name: 'Likely GMO: ' + [...crops.keys()].join(', '), level: 'check', group: 'gmo', hit: [...crops.values()].join(', '),
          why: 'These are usually grown from GMO seed in the US, and no organic or Non-GMO Project seal was seen. Refined oils and sugars have often been sold without a GMO disclosure.' });
      }
    }
    if (on('upf')) {
      const m = UPF.map(re => (t.match(re) || [])[0]).filter(Boolean);
      if (m.length || input.nova === 4) out.push({ id: 'upf', name: 'Mass-produced, ultra-processed', level: 'check', group: 'upf', hit: m.join(', '),
        why: input.nova === 4 ? 'Open Food Facts rates this NOVA 4, its most processed class.' : 'Contains ingredients you wouldn’t cook with at home.' });
    }
    out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'avoid' ? -1 : 1));
    const readable = t.replace(/[^a-z]/g, '').length >= 3;
    const verdict = out.some(f => f.level === 'avoid') ? 'avoid' : !readable || input.complete === false ? 'unknown' : out.length ? 'check' : 'clear';
    return { verdict, findings: out, skipped: Object.keys(GROUPS).filter(g => off[g]) };
  }

  // Open Food Facts product -> input. Our rules read English, so text in another language never counts as complete.
  function fromOFF(p) {
    const labels = p.labels_tags || [], en = p.ingredients_text_en || (p.lang === 'en' ? p.ingredients_text : '');
    const has = re => labels.some(l => re.test(l));
    return {
      name: [p.brands && String(p.brands).split(',')[0], p.product_name].filter(Boolean).join(' ') || 'Unnamed product',
      text: [en || p.ingredients_text || '', ...(p.additives_tags || []).map(a => a.replace(/^en:/, '').toUpperCase())].filter(Boolean).join(', '),
      complete: !!en, nova: Number(p.nova_group) || null,
      seals: { organic: has(/^en:(usda-organic|eu-organic|organic|canada-organic)$/), nonGmo: has(/^en:non-gmo-project$/), bioengineered: has(/bioengineered|contains-gmos/) }
    };
  }
  const api = { RULES, GROUPS, UNSEEN, UNSEEN_ABROAD, assess, fromOFF };
  if (typeof module !== 'undefined') module.exports = api; else root.LabelRules = api;
})(this);
