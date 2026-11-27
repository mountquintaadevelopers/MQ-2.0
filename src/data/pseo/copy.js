/**
 * Hand-written copy for the pSEO pages (build.js). Facts in {braces} are filled from the JSON and
 * config.js at build time, so the numbers can't drift from the rest of the site:
 *   {rate} ₹530 (config.js → pricing) · {min}/{max} plot sizes · {from}/{upto} smallest/largest plot price · {total} plots ·
 *   {acres} · {under50} plots under ₹50 lakh · {advance} · {hosur} {nh44} {shoolagiri} drive times ·
 *   {plotRange} plot prices around Bangalore (area profiles) · area pages: {flatArea} {areaPlot}
 *
 * INTENT_COPY - one entry per meta title in the JSON, keyed by its target keyword (lower case).
 *   sections: the blocks the page shows (build.js → SECTIONS), in order; faqs: ids from build.js → FAQ.
 *   A new keyword in the JSON without an entry here still gets a page, from its intent's defaults.
 * AREA_COPY - the four Bangalore areas: the research's buyer profile, message angle and main
 *   objection turned into public copy (the research wording itself is never printed).
 */

/** Meta titles from the JSON that state something the site's own facts don't support. */
export const TITLE_FIXES = {
  // "1 Hr Drive": the estate is {hosur} from Hosur and further from Bangalore - not an hour
  'weekend farmhouse plots near bangalore': 'Weekend Farmhouse Plots Near Bangalore | Off NH-44',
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
    description: 'Managed farm plots near Bangalore at {rate}/sq ft pre-launch - about 10,000 sq ft each, off NH-44 near Shoolagiri. {total} plots in Phase 1.',
    intro:
      'A plot of about 10,000 sq ft at Mount Quintaa costs {rate} per sq ft at the pre-launch rate - a fraction of what land sells for around Bangalore’s IT hubs. Phase 1 has {total} managed plots in a gated estate off NH-44, near Shoolagiri.',
    sections: ['priceCompare', 'schedule', 'legal'],
    faqs: ['price', 'book', 'legal', 'available'],
  },
  'farmland investment near bangalore': {
    h1: 'Farmland investment near Bangalore',
    description: 'Plots around Bangalore’s IT hubs sell for {plotRange}/sq ft. Mount Quintaa’s farm plots are {rate}/sq ft, with documents your lawyer checks first.',
    intro:
      'Plots around Electronic City and Attibele now sell for thousands of rupees per sq ft. Mount Quintaa’s farm plots, down NH-44 near Shoolagiri, are {rate} per sq ft - and your lawyer checks every document before you pay anything.',
    sections: ['growth', 'legal', 'schedule'],
    faqs: ['legal', 'charges', 'flexible', 'corpus'],
  },
  'farmland near bangalore under 50 lakhs': {
    h1: 'Farmland near Bangalore under ₹50 lakh',
    description: '{under50} of {total} Mount Quintaa plots cost under ₹50 lakh at {rate}/sq ft - from {from} for {min} sq ft. Block yours with {advance}.',
    intro:
      '{under50} of the {total} Phase 1 plots at Mount Quintaa come in under ₹50 lakh at the pre-launch rate of {rate} per sq ft. The smallest, {min} sq ft, works out to about {from}.',
    sections: ['under50', 'schedule', 'priceCompare'],
    faqs: ['under50', 'charges', 'book', 'flexible'],
  },
  'buy farmland near hosur': {
    h1: 'Buy farmland near Hosur',
    description: 'Farm plots of about 10,000 sq ft at {rate}/sq ft, {hosur} from Hosur in Tamil Nadu’s Hosur growth belt. Gated, managed estate off NH-44.',
    intro:
      'Mount Quintaa is {hosur} from Hosur, just past Shoolagiri - in the same Tamil Nadu growth belt as SIPCOT, TVS Motor, Titan and Tata Electronics. Plots of about 10,000 sq ft cost {rate} per sq ft.',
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
    description: 'Farm plots near Shoolagiri, straight from the developer: about 10,000 sq ft at {rate}/sq ft, {nh44} off NH-44, close to SIPCOT Shoolagiri.',
    intro:
      'Mount Quintaa sells its plots straight from the developer. The estate is near Shoolagiri, close to the SIPCOT Shoolagiri industrial park - with NH-44 {nh44} from the gate.',
    sections: ['location', 'schedule', 'legal'],
    faqs: ['shoolagiri', 'price', 'book', 'visit'],
  },
  'agricultural land for sale near bangalore': {
    h1: 'Agricultural land for sale near Bangalore',
    description: 'Buy farmland in Tamil Nadu from Bangalore: managed plots of about 10,000 sq ft at {rate}/sq ft near Shoolagiri. Open to buyers from Karnataka.',
    intro:
      'Farmland across the border in Tamil Nadu is open to buyers from other states, Karnataka included. Mount Quintaa’s managed plots, about 10,000 sq ft each, sit in a gated estate off NH-44 near Shoolagiri, at {rate} per sq ft.',
    sections: ['legal', 'managed', 'priceCompare'],
    faqs: ['nri', 'legal', 'managed', 'price'],
  },
  'low budget farm land near hosur': {
    h1: 'Low-budget farmland near Hosur',
    description: 'Farmland near Hosur from {from}: {min} sq ft at the pre-launch {rate}/sq ft, blocked with a {advance} advance. Payments spread over 75 days.',
    intro:
      'At {rate} per sq ft, the smallest plot - {min} sq ft - costs about {from}, and a {advance} advance blocks it. The rest is paid in instalments over 75 days, {hosur} from Hosur, off NH-44.',
    sections: ['under50', 'schedule', 'drive'],
    faqs: ['under50', 'book', 'flexible', 'corpus'],
  },

  /* ── Weekend homes ── */
  'weekend home plots near bangalore': {
    h1: 'Weekend home plots near Bangalore',
    description: 'Weekend home plots near Bangalore: about 10,000 sq ft at {rate}/sq ft beside a forest belt, {nh44} off NH-44. Clubhouse, pool and pond on the estate.',
    intro:
      'Build a weekend home on about 10,000 sq ft beside a forest belt, {nh44} off NH-44. Plots cost {rate} per sq ft, and the clubhouse, pool and pond mean the weekends start before your house does.',
    sections: ['drive', 'amenities', 'build'],
    faqs: ['price', 'drive', 'build', 'managed'],
  },
  'weekend farmhouse plots near bangalore': {
    h1: 'Weekend farmhouse plots near Bangalore',
    description: 'Farmhouse plots of about 10,000 sq ft in a gated, managed estate {nh44} off NH-44 near Shoolagiri - looked after all year, ready when you are.',
    intro:
      'A farmhouse plot of about 10,000 sq ft, {nh44} off NH-44 near Shoolagiri. The estate is gated and looked after all year round, so your farmhouse is ready whenever you are.',
    sections: ['weekend', 'managed', 'build'],
    faqs: ['build', 'managed', 'drive', 'visit'],
  },
  'farmhouse plots for sale near bangalore': {
    h1: 'Farmhouse plots for sale near Bangalore',
    description: 'Farmhouse plots in a gated estate: one entrance, internal roads to every plot, water and power. {total} plots of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'A gated estate with a single entrance, internal roads to every plot, water and power - {total} plots in Phase 1, about 10,000 sq ft each, at {rate} per sq ft.',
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
      '{hosur} from Hosur, on past Shoolagiri: a plot of about 10,000 sq ft beside a forest belt, with a clubhouse you can stay at while your home is being built.',
    sections: ['drive', 'weekend', 'build'],
    faqs: ['drive', 'build', 'estate', 'visit'],
  },
  'second home near bangalore': {
    h1: 'Second home plots near Bangalore',
    description: 'Already own a flat? A second home on your own land: about 10,000 sq ft near Shoolagiri and Hosur at {rate}/sq ft, in a managed, gated estate.',
    intro:
      'Already own a flat in the city? A second home here is a different kind of asset - land of your own, about 10,000 sq ft, near Shoolagiri and Hosur, at {rate} per sq ft.',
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
    description: 'A farmhouse near Shoolagiri, {nh44} off NH-44 beside a forest belt - the stay city guests look for. Plots of about 10,000 sq ft at {rate}/sq ft.',
    intro:
      'A farmhouse near Shoolagiri, {nh44} off NH-44, beside a forest belt - the kind of stay city guests look for. Plots are about 10,000 sq ft, at {rate} per sq ft.',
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
