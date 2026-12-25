/**
 * Hand-written copy for the pSEO pages (build.js). Facts in {braces} are filled from the JSON and
 * config.js at build time, so the numbers can't drift from the rest of the site:
 *   {rate} ₹530 (config.js → pricing) · {min}/{max} plot sizes · {from}/{upto} smallest/largest plot price · {total} plots ·
 *   {acres} · {under50} plots under ₹50 lakh · {advance} · {hosur} {krishnagiri} {shoolagiri} drive times ·
 *   {plotRange} plot prices around Bangalore (area profiles) · area pages: {flatArea} {areaPlot}
 *
 * INTENT_COPY - one entry per meta title in the JSON, keyed by its target keyword (lower case).
 *   sections: the blocks the page shows (build.js → SECTIONS), in order; faqs: ids from build.js → FAQ.
 *   A new keyword in the JSON without an entry here still gets a page, from its intent's defaults.
 * AREA_COPY - the four Bangalore areas: the research's buyer profile, message angle and main
 *   objection turned into public copy (the research wording itself is never printed).
 */

/** Search pages added from the keyword research (Google's search suggestions + Search Console, Dec 2026) - the same
 *  shape as the JSON's meta-title rows; {rate} in a title is filled in. Their copy is in INTENT_COPY below. */
export const EXTRA_META_TITLES = [
  { intent: 'Property investment', meta_title: 'Managed Farmland Near Bangalore | {rate}/sq ft | Mount Quintaa', target_keyword: 'managed farmland near bangalore' },
  { intent: 'Property investment', meta_title: 'Managed Farmland Near Hosur | {rate}/sq ft | Mount Quintaa', target_keyword: 'managed farmland near hosur' },
  { intent: 'Property investment', meta_title: 'Best Managed Farmland Near Bangalore: What to Check', target_keyword: 'best managed farmland near bangalore' },
  { intent: 'Property investment', meta_title: 'Farm Land for Sale in Tamil Nadu, near Hosur | {rate}/sq ft', target_keyword: 'farm land for sale in tamil nadu' },
  { intent: 'Weekend homes', meta_title: 'Gated Farmland Near Bangalore | {rate}/sq ft | Mount Quintaa', target_keyword: 'gated farmland near bangalore' },
  { intent: 'Weekend homes', meta_title: 'Villa Plots Near Hosur | {rate}/sq ft | Mount Quintaa', target_keyword: 'villa plots near hosur' },
]

/** The drive from each town around the estate to the gate, as the owner timed it on Google Maps (Saturday morning) -
 *  keyed by the town page's slug, e.g. { bagalur: '40 min', berigai: '20 min', kuppam: '35 min' }. A town without
 *  one says where the estate is from Krishnagiri, Shoolagiri and Hosur instead (never a guessed time). */
export const TOWN_DRIVE = {
  krishnagiri: '25 min', // owner-confirmed, 2 Dec 2026
  // the site's own nearby list (config.js nearby → travel)
  'krishnagiri-dam': '45 min',
  rayakottai: '60 min', // Rayakottai Fort
}

/** Meta titles from the JSON that state something the site's own facts don't support. */
export const TITLE_FIXES = {
  // "1 Hr Drive": the estate is {hosur} from Hosur and further from Bangalore - not an hour
  'weekend farmhouse plots near bangalore': 'Weekend Farmhouse Plots Near Bangalore | Mount Quintaa',
  // the sheet's title was the page's headline word for word (site audits flag a title that repeats the H1)
  'farm villa plots near bangalore': 'Farm Villa Plots Near Bangalore | Gated Community',
  // the pages that took in the merged ones (pseo/merged.js): titled with the exact words people search
  // (Search Console, Dec 2026 - "managed farmland near bangalore", "farm plots near bangalore", "farm house plots in bangalore")
  'best managed farmland near bangalore': 'Best Managed Farmland Near Bangalore | {rate}/sq ft',
  'agricultural land for sale near bangalore': 'Farmland & Farm Plots for Sale Near Bangalore | {rate}/sq ft',
  'farmhouse plots for sale near bangalore': 'Farm House Plots for Sale Near Bangalore | {rate}/sq ft',
  'weekend home plots near bangalore': 'Weekend Home Plots Near Bangalore | {rate}/sq ft',
  'farmhouse for airbnb near bangalore': 'Farmhouse for Airbnb Near Bangalore | Rental Villa Plots',
}

/* one question on a place page in the words people search (Search Console and the keyword plan, Dec 2026), added
   after its drive question by pseo/build.js. {name} is the place, {drive} the page's own drive line, the rest the
   site's facts (the same {total}, {rate}… as everywhere). */
const nearQ = { q: 'Is there farmland for sale near {name}?', a: 'Mount Quintaa’s {total} managed farm plots are {drive}, near Veppanapalli in Krishnagiri district - about 10,000 sq ft each at {rate} per sq ft, in a gated estate the team looks after between your visits.' }
export const PLACE_FAQS = {
  hosur: [
    {
      q: 'Are there farm plots for sale in Hosur?',
      a: 'Mount Quintaa’s {total} managed farm plots are not in Hosur town itself - they are {hosur} from Hosur via Bagalur and Berigai, near Veppanapalli in Krishnagiri district. Each is about 10,000 sq ft at {rate} per sq ft, in a gated estate with one entrance, internal roads, water and power, and the estate team looks after your plot between visits.',
    },
  ],
  krishnagiri: [
    {
      q: 'Is there agricultural land for sale in Krishnagiri district?',
      a: 'Mount Quintaa is in Krishnagiri district, near Veppanapalli, {krishnagiri} from Krishnagiri town: {total} managed farm plots of about 10,000 sq ft at {rate} per sq ft. Land in Tamil Nadu is open to buyers from Karnataka and other states.',
    },
  ],
  veppanapalli: [
    {
      q: 'Is there farmland for sale near Veppanapalli?',
      a: 'Mount Quintaa is at Nirmalvadi, near Veppanapalli: {total} managed farm plots of about 10,000 sq ft beside a forest belt, at {rate} per sq ft, in a gated estate across {acres} acres.',
    },
  ],
  'krishnagiri-dam': [
    {
      q: 'Is there farm land for sale near Krishnagiri Dam?',
      a: 'Mount Quintaa’s managed farm plots are about 45 min from Krishnagiri Dam, near Veppanapalli: {total} plots of about 10,000 sq ft at {rate} per sq ft, beside a forest belt.',
    },
  ],
  'hosur-rayakottai-road': [
    {
      q: 'Is there farm land for sale on Rayakottai Road?',
      a: 'Not on the road itself - Mount Quintaa is near Veppanapalli, {krishnagiri} from Krishnagiri town and about 60 min from Rayakottai: {total} managed farm plots of about 10,000 sq ft at {rate} per sq ft.',
    },
  ],
  'sarjapur-road': [
    {
      q: 'Is there managed farmland near Sarjapur Road?',
      a: 'Mount Quintaa is managed farmland Sarjapur Road families can reach in a weekend drive - via Attibele and NH-44 to Shoolagiri, then on to the estate near Veppanapalli. Plots are about 10,000 sq ft at {rate} per sq ft, and the estate team looks after yours between visits.',
    },
  ],
  'electronic-city': [nearQ],
  whitefield: [nearQ],
  attibele: [nearQ],
  anekal: [nearQ],
  chandapura: [nearQ],
}

/* a town page's Google title in place of "Farm Land for Sale near X" - Hosur took in the three Hosur search pages
   (pseo/merged.js), so it names what people type: "farm plots in hosur", "farm land for sale in hosur" */
export const PLACE_TITLES = {
  hosur: 'Farm Plots & Farm Land for Sale near Hosur | {rate}/sq ft',
}

export const INTENT_DEFAULTS = {
  'Property investment': { sections: ['priceCompare', 'schedule', 'legal'], faqs: ['price', 'book', 'legal', 'visit'] },
  'Weekend homes': { sections: ['drive', 'amenities', 'build'], faqs: ['drive', 'build', 'managed', 'visit'] },
  'Villa rental / Airbnb': { sections: ['rental', 'amenities', 'weekend'], faqs: ['rental', 'build', 'managed', 'visit'] },
}

export const INTENT_COPY = {
  /* ── Property investment ── */
  'farm plots near bangalore for investment': {
    h1: 'Farm plots near Bangalore for investment',
    description: 'Managed farm plots near Bangalore at {rate}/sq ft pre-launch - about 10,000 sq ft each, near Veppanapalli, Krishnagiri district. {total} plots in Phase 1.',
    intro:
      'Pre-launch farm plots near Bangalore: a plot of about 10,000 sq ft at Mount Quintaa costs {rate} per sq ft at the pre-launch rate - a fraction of what land sells for around Bangalore’s IT hubs. Phase 1 has {total} managed plots in a gated estate near Veppanapalli, Krishnagiri district.',
    sections: ['priceCompare', 'schedule', 'legal'],
    faqs: ['price', 'book', 'legal', 'available'],
  },
  'farmland investment near bangalore': {
    h1: 'Farmland investment near Bangalore',
    description: 'Plots around Bangalore’s IT hubs sell for {plotRange}/sq ft. Mount Quintaa’s farm plots are {rate}/sq ft, with every document checked by your lawyer.',
    intro:
      'Plots around Electronic City and Attibele now sell for thousands of rupees per sq ft. Mount Quintaa’s farm plots, near Veppanapalli in Krishnagiri district, are {rate} per sq ft - and your lawyer checks every document within 15 days of booking, before any further payment.',
    sections: ['growth', 'legal', 'schedule'],
    faqs: ['legal', 'charges', 'flexible', 'corpus'],
  },
  'farmland near bangalore under 50 lakhs': {
    h1: 'Farmland near Bangalore under ₹50 lakh',
    description: '{under50} of {total} Mount Quintaa plots cost under ₹50 lakh at {rate}/sq ft - from {from} for {min} sq ft. Block yours with {advance}.',
    intro:
      'Affordable managed farmland near Bangalore: {under50} of the {total} Phase 1 plots at Mount Quintaa come in under ₹50 lakh at the pre-launch rate of {rate} per sq ft. The smallest, {min} sq ft, works out to about {from}.',
    sections: ['under50', 'schedule', 'priceCompare'],
    faqs: ['under50', 'charges', 'book', 'flexible'],
  },
  'buy farmland near hosur': {
    h1: 'Buy farmland near Hosur',
    description: 'Farm plots of about 10,000 sq ft at {rate}/sq ft, {hosur} from Hosur in Tamil Nadu’s Hosur growth belt. Gated, managed estate near Veppanapalli.',
    intro:
      'Mount Quintaa is {hosur} from Hosur, near Veppanapalli - in the same Tamil Nadu growth belt as SIPCOT, TVS Motor, Titan and Tata Electronics. Plots of about 10,000 sq ft cost {rate} per sq ft.',
    sections: ['employers', 'drive', 'schedule'],
    faqs: ['book', 'legal', 'nri', 'visit'],
  },
  'pre-launch farm plots near bangalore': {
    h1: 'Pre-launch farm plots near Bangalore',
    description: 'Phase 1 of Mount Quintaa at the pre-launch rate of {rate}/sq ft - only {total} plots across {acres} acres. First choice of facing and premium spots.',
    intro:
      'Phase 1 is open at the pre-launch rate of {rate} per sq ft - only {total} plots across {acres} acres. Early buyers choose their facing and the premium spots first, before the next price revision.',
    sections: ['offer', 'availability', 'schedule'],
    faqs: ['price', 'available', 'book', 'legal'],
  },
  'farm plots for sale shoolagiri': {
    h1: 'Farm plots for sale near Shoolagiri',
    description: 'Farm plots near Shoolagiri, straight from the developer: about 10,000 sq ft at {rate}/sq ft, {shoolagiri} from Shoolagiri and SIPCOT Shoolagiri.',
    intro:
      'Mount Quintaa sells its plots straight from the developer. The estate is near Veppanapalli, {shoolagiri} from Shoolagiri town and the SIPCOT Shoolagiri industrial park.',
    sections: ['location', 'schedule', 'legal'],
    faqs: ['shoolagiri', 'price', 'book', 'visit'],
  },
  'agricultural land for sale near bangalore': {
    h1: 'Agricultural land for sale near Bangalore',
    description: 'Buy farmland in Tamil Nadu from Bangalore: managed plots of about 10,000 sq ft at {rate}/sq ft near Veppanapalli. Open to buyers from Karnataka.',
    intro:
      'Farmland across the border in Tamil Nadu is open to buyers from other states, Karnataka included. Mount Quintaa is a gated agri estate a weekend drive from Bangalore: managed 10,000 sq ft farm plots near Veppanapalli, Krishnagiri district, at {rate} per sq ft.',
    sections: ['legal', 'managed', 'priceCompare'],
    faqs: ['nri', 'legal', 'managed', 'price'],
  },
  'low budget farm land near hosur': {
    h1: 'Low-budget farmland near Hosur',
    description: 'Farmland near Hosur from {from}: {min} sq ft at the pre-launch {rate}/sq ft, blocked with a {advance} advance. Payments spread over 75 days.',
    intro:
      'At {rate} per sq ft, the smallest plot - {min} sq ft - costs about {from}, and a {advance} advance blocks it. The rest is paid in instalments over 75 days, {hosur} from Hosur.',
    sections: ['under50', 'schedule', 'drive'],
    faqs: ['under50', 'book', 'flexible', 'corpus'],
  },

  /* ── Weekend homes ── */
  'weekend home plots near bangalore': {
    h1: 'Weekend home plots near Bangalore',
    description: 'Weekend home plots near Bangalore and their price: about 10,000 sq ft at {rate}/sq ft, from {from}. Forest belt, clubhouse, pool and pond.',
    intro:
      'Build a weekend home on about 10,000 sq ft beside a forest belt, {krishnagiri} from Krishnagiri. Plots cost {rate} per sq ft - from {from} to {upto} a plot - and the clubhouse, pool and pond mean the weekends start before your house does.',
    sections: ['drive', 'amenities', 'build'],
    faqs: ['price', 'drive', 'build', 'managed'],
  },
  'weekend farmhouse plots near bangalore': {
    h1: 'Weekend farmhouse plots near Bangalore',
    description: 'Farmhouse plots of about 10,000 sq ft in a gated, managed estate near Veppanapalli, {krishnagiri} from Krishnagiri - looked after all year, ready when you are.',
    intro:
      'A farmhouse plot of about 10,000 sq ft, near Veppanapalli in Krishnagiri district. The estate is gated and looked after all year round, so your farmhouse is ready whenever you are.',
    sections: ['weekend', 'managed', 'build'],
    faqs: ['build', 'managed', 'drive', 'visit'],
  },
  'farmhouse plots for sale near bangalore': {
    h1: 'Farmhouse plots for sale near Bangalore',
    description: 'Gated farmhouse plots near Bangalore: one entrance, internal roads, water and power. Buy a farm house plot of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'Buy a farm house plot in a gated estate with a single entrance, internal roads to every plot, water and power - {total} plots in Phase 1, about 10,000 sq ft each, at {rate} per sq ft.',
    sections: ['managed', 'amenities', 'schedule'],
    faqs: ['price', 'gated', 'book', 'legal'],
  },
  'farm villa plots near bangalore': {
    h1: 'Farm villa plots in a gated community near Bangalore',
    description: '{total} villa plots across {acres} acres with a 5,425 sq ft clubhouse, pool, natural pond, turf and kids’ play area. From {rate}/sq ft.',
    intro:
      'Mount Quintaa is a gated community of {total} villa plots across {acres} acres, with a 5,425 sq ft clubhouse you can stay at, a pool, a natural pond with kayaking, a turf and a kids’ play area.',
    sections: ['amenities', 'plan', 'build'],
    faqs: ['estate', 'build', 'premium', 'price'],
  },
  'weekend home near hosur': {
    h1: 'Build your weekend home near Hosur',
    description: 'A weekend home plot {hosur} from Hosur: about 10,000 sq ft at {rate}/sq ft beside a forest belt, with a clubhouse to stay at while you build.',
    intro:
      '{hosur} from Hosur, near Veppanapalli: a plot of about 10,000 sq ft beside a forest belt, with a clubhouse you can stay at while your home is being built.',
    sections: ['drive', 'weekend', 'build'],
    faqs: ['drive', 'build', 'estate', 'visit'],
  },
  'second home near bangalore': {
    h1: 'Second home plots near Bangalore',
    description: 'Already own a flat? A second home on your own land: about 10,000 sq ft near Veppanapalli, Krishnagiri, at {rate}/sq ft, in a managed, gated estate.',
    intro:
      'Already own a flat in the city? A second home here is a different kind of asset - land of your own, about 10,000 sq ft, near Veppanapalli in Krishnagiri district, at {rate} per sq ft.',
    sections: ['priceCompare', 'build', 'managed'],
    faqs: ['managed', 'rental', 'nri', 'price'],
  },
  'holiday home plots near bangalore': {
    h1: 'Holiday home plots near Bangalore',
    description: 'Holiday home plots with dams, forts and hill views within an hour - and a pool, pond and clubhouse inside the gate. About 10,000 sq ft at {rate}/sq ft.',
    intro:
      'Dams, forts and hill views within an hour of the gate - and a pool, a pond and a clubhouse inside it. Plots of about 10,000 sq ft cost {rate} per sq ft.',
    sections: ['weekend', 'amenities', 'rental'],
    faqs: ['rental', 'estate', 'build', 'drive'],
  },

  /* ── Villa rental / Airbnb ── */
  'villa plots for rental income': {
    h1: 'Villa plots for rental income',
    description: 'Build a villa and let MQ Hospitality list and run it - the rental income shared under a written agreement. Plots of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'Build a villa and let MQ Hospitality list and run it when you’re not there. The rental income is shared under a written agreement, and you block your own dates anytime.',
    sections: ['rental', 'amenities', 'schedule'],
    faqs: ['rental', 'build', 'managed', 'price'],
  },
  'airbnb villa near bangalore': {
    h1: 'Build an Airbnb villa near Bangalore',
    description: 'Guests come for the dams, forts and hills nearby and stay for the pool, pond and clubhouse. Build a villa near Bangalore; MQ Hospitality can run it.',
    intro:
      'Guests come for the dams, forts and hills nearby, and stay for the pool, pond and clubhouse inside the estate. Build your villa on about 10,000 sq ft, and MQ Hospitality can list and run it for you.',
    sections: ['weekend', 'amenities', 'rental'],
    faqs: ['rental', 'build', 'drive', 'price'],
  },
  'farmhouse for airbnb near bangalore': {
    h1: 'Farmhouse plots for Airbnb near Bangalore',
    description: 'A farmhouse near Veppanapalli, beside a forest belt and {krishnagiri} from Krishnagiri - the stay city guests look for. Plots of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'A farmhouse near Veppanapalli, beside a forest belt - the kind of farm stay city guests look for on Airbnb. Plots are about 10,000 sq ft, at {rate} per sq ft, and once your villa is built it can earn rental income when you are not there.',
    sections: ['location', 'rental', 'managed'],
    faqs: ['rental', 'managed', 'shoolagiri', 'book'],
  },
  'farm stay plots near bangalore': {
    h1: 'Farm stay plots near Bangalore',
    description: 'Own the land, build a farm stay and decide how much to rent it out - the rental setup through MQ Hospitality is optional. About 10,000 sq ft per plot.',
    intro:
      'Own the land, build a farm stay and decide how much of the year you rent it out. The rental setup through MQ Hospitality is optional - keep the place just for your family if you like.',
    sections: ['rental', 'managed', 'amenities'],
    faqs: ['rental', 'managed', 'build', 'estate'],
  },
  'holiday villa plots hosur': {
    h1: 'Holiday villa plots near Hosur',
    description: 'Holiday villa plots {hosur} from Hosur with rental management: MQ Hospitality can list and run your villa and share the income. From {rate}/sq ft.',
    intro:
      '{hosur} from Hosur, with rental management on hand: MQ Hospitality can list and run your holiday villa and share the income, while the estate itself is looked after all year round.',
    sections: ['rental', 'drive', 'employers'],
    faqs: ['rental', 'managed', 'drive', 'book'],
  },
  'homestay business plots near bangalore': {
    h1: 'Homestay business plots near Bangalore',
    description: 'Start a homestay on your own land: about 10,000 sq ft in a gated estate with a clubhouse, pool and pond, and weekend spots 20 min away.',
    intro:
      'Start a homestay on your own land: about 10,000 sq ft in a gated estate with a clubhouse, pool and pond for your guests - and weekend spots like the Chinnar Reservoir close by.',
    sections: ['weekend', 'amenities', 'rental'],
    faqs: ['rental', 'build', 'estate', 'legal'],
  },
  /* ── added from the keyword research (EXTRA_META_TITLES above) ── */
  'managed farmland near bangalore': {
    h1: 'Managed farmland near Bangalore',
    description: 'Managed farmland near Bangalore: {total} plots of about 10,000 sq ft at {rate}/sq ft in a gated estate near Veppanapalli, looked after all year.',
    intro:
      'Managed farmland means the land is yours and the estate team looks after everything around it - gated security, internal roads, water, power and upkeep, all year. Mount Quintaa has {total} such plots of about 10,000 sq ft near Veppanapalli, at {rate} per sq ft.',
    faqs: ['whatManaged', 'managed', 'goodInvestment', 'price'],
  },
  'managed farmland near hosur': {
    h1: 'Managed farmland near Hosur',
    description: 'Managed farmland {hosur} from Hosur, via Bagalur and Berigai: {total} gated plots of about 10,000 sq ft at {rate}/sq ft near Veppanapalli.',
    intro:
      'Mount Quintaa is {hosur} from Hosur, via Bagalur and Berigai: {total} managed farm plots of about 10,000 sq ft in a gated estate near Veppanapalli, at {rate} per sq ft. The estate team handles security, roads, water and upkeep between your visits.',
    faqs: ['whatManaged', 'managed', 'drive', 'visit'],
  },
  'best managed farmland near bangalore': {
    h1: 'Choosing the best managed farmland near Bangalore',
    description: 'How to choose managed farmland near Bangalore: documents your lawyer checks first, what "managed" covers, the weekend drive and what is already built.',
    intro:
      'The best managed farmland is the one you can check: documents your lawyer sees before you commit, a clear list of what "managed" covers, a drive you will really make on weekends, and work already on the ground. Here is how Mount Quintaa answers each - {total} managed plots at {rate} per sq ft near Veppanapalli, with a 5,425 sq ft clubhouse, a pool and a pond on the estate.',
    faqs: ['checkProject', 'legal', 'builtSoFar', 'whatManaged'],
  },
  'farm land for sale in tamil nadu': {
    h1: 'Farm land for sale in Tamil Nadu, near Hosur',
    description: 'Farm land for sale in Krishnagiri district, Tamil Nadu: {total} managed plots of about 10,000 sq ft at {rate}/sq ft near Veppanapalli. Open to Karnataka buyers.',
    intro:
      'Mount Quintaa is in Krishnagiri district, Tamil Nadu - near Veppanapalli, {krishnagiri} from Krishnagiri town and {hosur} from Hosur. Its {total} managed plots of about 10,000 sq ft cost {rate} per sq ft, and buyers from Karnataka and other states can buy here.',
    faqs: ['nri', 'landDocs', 'legal', 'price'],
  },
  'gated farmland near bangalore': {
    h1: 'Gated farmland near Bangalore',
    description: 'Gated farmland: one entrance, internal roads to every plot, water and power, with a clubhouse, pool and pond. {total} plots of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'A single gated entrance, internal roads to every plot, water and power, and the estate looked after all year - with a clubhouse you can stay at, a pool and a pond inside the gate. {total} plots of about 10,000 sq ft near Veppanapalli, at {rate} per sq ft.',
    faqs: ['gated', 'managed', 'estate', 'price'],
  },
  'villa plots near hosur': {
    h1: 'Villa plots near Hosur',
    description: 'Villa plots of about 10,000 sq ft in a gated estate {hosur} from Hosur, near Veppanapalli - with a clubhouse, pool and pond. {rate}/sq ft pre-launch.',
    intro:
      'Build your own villa on about 10,000 sq ft, {hosur} from Hosur via Bagalur and Berigai - in a gated estate near Veppanapalli with a clubhouse, a pool and a pond. Plots cost {rate} per sq ft, and MQ Hospitality can rent your villa out when you are not there.',
    faqs: ['build', 'gated', 'price', 'rental'],
  },

  'rental villa plots near bangalore': {
    h1: 'Rental villa plots near Bangalore',
    description: 'Villa plots near Bangalore with rental management by MQ Hospitality - income shared under a written agreement. {total} plots at {rate}/sq ft.',
    intro:
      'Once your villa is built, MQ Hospitality can list it, run it and share the rental income with you under a written agreement - and you still block your own dates anytime.',
    sections: ['rental', 'schedule', 'build'],
    faqs: ['rental', 'managed', 'book', 'price'],
  },
}

/** The four Bangalore areas - keyed by the area id build.js gives each row of the area profiles. */
export const AREA_COPY = {
  whitefield: {
    intro:
      'From ITPL and Whitefield, Mount Quintaa is a Saturday-morning drive south to Shoolagiri and on past it - and quicker once the STRR opens. In return: about 10,000 sq ft of your own land, beside a forest belt.',
    why: 'Many Whitefield families already own their flat and are weighing a second asset - one they can also spend their weekends on. Here, a whole plot costs about what {flatArea} sq ft of a Whitefield flat does.',
    faqs: ['farFromWhitefield', 'nri'],
  },
  'electronic-city': {
    intro:
      'Electronic City is the closest large IT hub to Mount Quintaa - straight down the elevated expressway and NH-44 to Shoolagiri, then on to the estate. Plots start at {from}, less than a 1,000 sq ft resale flat in E-City costs.',
    why: 'The numbers do the talking: {rate} per sq ft for land here, against {areaPlot} for plots around Electronic City - and Electronic City is the shortest of the Bangalore IT-hub drives.',
    faqs: ['builtSoFar', 'charges', 'loan'],
  },
  attibele: {
    intro:
      'Cross the border at Attibele and you’re on NH-44 in Tamil Nadu’s Hosur growth belt - the quickest of the Bangalore drives to Shoolagiri, then on to the estate. Land around Attibele sells for thousands per sq ft; here it’s {rate}.',
    why: 'Attibele already knows land - local landowners, managers from the Attibele, Bommasandra and Hosur industrial areas, and IT buyers moving out from E-City and Sarjapur. The difference is the price: {rate} per sq ft against {areaPlot} for plots around Attibele.',
    faqs: ['whyTamilNadu', 'titles'],
  },
  hebbal: {
    intro:
      'From Hebbal and Manyata, Mount Quintaa is a longer drive than the farmland up north - but a calmer weekend than the Nandi Hills traffic, and quicker once the STRR opens via Hoskote.',
    why: 'North Bangalore’s weekends usually head to Nandi Hills and Devanahalli. Mount Quintaa is the quieter alternative: a managed estate with a clubhouse, pool and pond, at {rate} per sq ft.',
    faqs: ['whySouth', 'drive'],
  },
}
