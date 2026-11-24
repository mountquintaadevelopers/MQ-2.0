/**
 * Landmark pages (/farmland-near/<slug>) for the four areas the site focuses on: Sarjapur Road, Whitefield,
 * Electronic City and Attibele. Every landmark is a place in the research (source.json: the Sarjapur map's
 * tech parks, schools, hospitals and spots; the sub-localities' landmarks), and where it is comes from
 * that research's own note.
 *
 *   slug       the page address
 *   name       how the page names it ("Farmland near <name>")
 *   titleName  a shorter name for the search title, where the full one is long
 *   kind       office | school | hospital | mall | station | temple | spot | landmark (picks the opening line)
 *   at         the page of the place it sits in (a locality, an area, Sarjapur Road or the ORR tech parks) - its
 *              drive, and what's around it, come from there
 *   where      where it is, as a phrase: "in Doddakannelli, on Sarjapur Road"
 *   raw        the research's own name for it, so it isn't listed around itself and its mentions link here
 *
 * Left out: places that already have a page (ITPL, EPIP Zone, Infosys, Biocon, Velankani, the industrial
 * areas, Hosur SIPCOT) and lakes named after their locality (Bellandur, Varthur, Kaikondrahalli).
 */
export const LANDMARKS = [
  /* ── Sarjapur Road and the Outer Ring Road: offices ── */
  { slug: 'wipro-corporate-office', name: 'Wipro Corporate Office', kind: 'office', at: 'doddakannelli', where: 'in Doddakannelli, on Sarjapur Road', raw: 'Wipro Corporate Office + SEZ campus' },
  { slug: 'rga-tech-park', name: 'RGA Tech Park', kind: 'office', at: 'carmelaram', where: 'in Carmelaram, on Sarjapur Road', raw: 'RGA Tech Park' },
  { slug: 'embassy-tech-village', name: 'Embassy Tech Village', kind: 'office', at: 'outer-ring-road-tech-parks', where: 'on the Outer Ring Road at Devarabisanahalli', raw: 'Embassy Tech Village' },
  { slug: 'rmz-ecoworld', name: 'RMZ Ecoworld', kind: 'office', at: 'outer-ring-road-tech-parks', where: 'on the Outer Ring Road at Devarabisanahalli', raw: 'RMZ Ecoworld' },
  { slug: 'rmz-ecospace', name: 'RMZ Ecospace', kind: 'office', at: 'bellandur', where: 'on the Outer Ring Road at Bellandur', raw: 'RMZ Ecospace' },
  {
    slug: 'prestige-tech-park',
    name: 'Prestige Tech Park and Cessna Business Park',
    titleName: 'Prestige Tech Park',
    kind: 'office',
    at: 'outer-ring-road-tech-parks',
    where: 'on the Outer Ring Road at Kadubeesanahalli',
    raw: 'Cessna Business Park / Prestige Tech Park',
  },
  { slug: 'intel-india-campus', name: 'the Intel India campus', titleName: 'Intel India Campus', kind: 'office', at: 'outer-ring-road-tech-parks', where: 'on the Outer Ring Road at Devarabisanahalli, near Ecoworld', raw: 'Intel India campus' },
  { slug: 'vrindavan-tech-village', name: 'Vrindavan Tech Village', kind: 'office', at: 'outer-ring-road-tech-parks', where: 'on the Outer Ring Road at Devarabisanahalli', raw: 'Vrindavan Tech Village' },
  { slug: 'embassy-techsquare', name: 'Embassy TechSquare', kind: 'office', at: 'outer-ring-road-tech-parks', where: 'on the Outer Ring Road at Kadubeesanahalli', raw: 'Embassy TechSquare' },
  { slug: 'pritech-park-sez', name: 'Pritech Park SEZ', kind: 'office', at: 'bellandur', where: 'on the Outer Ring Road at Bellandur', raw: 'Pritech Park SEZ' },
  { slug: 'global-technology-park', name: 'Global Technology Park', kind: 'office', at: 'bellandur', where: 'on the Outer Ring Road at Bellandur', raw: 'Global Technology Park' },
  { slug: 'sattva-softzone', name: 'Salarpuria Sattva Softzone', titleName: 'Sattva Softzone', kind: 'office', at: 'bellandur', where: 'on the Outer Ring Road at Bellandur', raw: 'Salarpuria Sattva Softzone' },

  /* ── Sarjapur Road: schools and hospitals ── */
  { slug: 'indus-international-school', name: 'Indus International School', kind: 'school', at: 'billapura', where: 'in Billapura, near Sarjapur town', raw: 'Indus International School' },
  {
    slug: 'the-international-school-bangalore',
    name: 'The International School Bangalore (TISB)',
    titleName: 'TISB',
    kind: 'school',
    at: 'dommasandra',
    where: 'in NAFL Valley on Whitefield-Sarjapur Road, near Dommasandra',
    raw: 'The International School Bangalore (TISB)',
  },
  { slug: 'dps-east', name: 'Delhi Public School (DPS) East', titleName: 'DPS East', kind: 'school', at: 'sulikunte', where: 'in Sulikunte, on the Dommasandra side', raw: 'Delhi Public School (DPS) East' },
  { slug: 'inventure-academy', name: 'Inventure Academy', kind: 'school', at: 'sarjapur-road', where: 'on Whitefield-Sarjapur Road', raw: 'Inventure Academy' },
  { slug: 'greenwood-high', name: 'Greenwood High International School', titleName: 'Greenwood High', kind: 'school', at: 'chikkanayakanahalli', where: 'on Sarjapur Main Road, on the Chikkanayakanahalli side', raw: 'Greenwood High International School' },
  { slug: 'oakridge-international-school', name: 'Oakridge International School', titleName: 'Oakridge International School', kind: 'school', at: 'sarjapur-road', where: 'off Sarjapur Road', raw: 'Oakridge International School' },
  { slug: 'gear-innovative-international-school', name: 'GEAR Innovative International School', titleName: 'GEAR International School', kind: 'school', at: 'doddakannelli', where: 'in Doddakannelli', raw: 'GEAR Innovative International School' },
  { slug: 'manipal-hospital-sarjapur-road', name: 'Manipal Hospital Sarjapur Road', kind: 'hospital', at: 'haralur', where: 'on the Haralur and Doddakannelli side of Sarjapur Road', raw: 'Manipal Hospital Sarjapur Road' },
  { slug: 'motherhood-hospital-sarjapur-road', name: 'Motherhood Hospital Sarjapur Road', titleName: 'Motherhood Hospital Sarjapur', kind: 'hospital', at: 'sarjapur-road', where: 'on Sarjapur Road', raw: 'Motherhood Hospital Sarjapur Road' },

  /* ── Sarjapur Road: shops, stations and spots ── */
  { slug: 'decathlon-sarjapur-road', name: 'Decathlon Sarjapur Road', kind: 'mall', at: 'kodathi', where: 'on Sarjapur Road, on the Kodathi and Chikkakannalli side', raw: 'Decathlon Sarjapur Road' },
  { slug: 'carmelaram-railway-station', name: 'Carmelaram Railway Station', titleName: 'Carmelaram Station', kind: 'station', at: 'carmelaram', where: 'in Carmelaram', raw: 'Carmelaram Railway Station' },
  { slug: 'play-arena-sarjapur-road', name: 'Play Arena Sarjapur Road', kind: 'spot', at: 'kasavanahalli', where: 'on the Kasavanahalli side of Sarjapur Road', raw: 'Play Arena Sarjapur Road' },
  {
    slug: 'chikka-tirupathi',
    name: 'Chikka Tirupathi temple',
    titleName: 'Chikka Tirupathi',
    kind: 'temple',
    at: 'sarjapur-road',
    where: 'south-east of Sarjapur town - the Sri Prasanna Venkataramana Swamy temple, a weekend pilgrimage spot',
    raw: 'Chikka Tirupathi (Sri Prasanna Venkataramana Swamy temple)',
  },

  /* ── Whitefield ── */
  { slug: 'phoenix-marketcity', name: 'Phoenix Marketcity', kind: 'mall', at: 'mahadevapura-and-kr-puram', where: 'on Whitefield Road in Mahadevapura', raw: 'Phoenix Marketcity' },
  { slug: 'bagmane-world-technology-center', name: 'Bagmane World Technology Center', titleName: 'Bagmane Tech Center', kind: 'office', at: 'mahadevapura-and-kr-puram', where: 'on the Outer Ring Road at Mahadevapura', raw: 'Bagmane World Technology Center' },
  { slug: 'brigade-tech-gardens', name: 'Brigade Tech Gardens', kind: 'office', at: 'marathahalli-and-brookefield', where: 'in Brookefield, by Kundalahalli', raw: 'Brigade Tech Gardens' },
  { slug: 'forum-shantiniketan', name: 'Forum Shantiniketan', kind: 'mall', at: 'whitefield', where: 'in Whitefield', raw: 'Forum Shantiniketan' },
  { slug: 'whitefield-metro-station', name: 'Whitefield (Kadugodi) metro station', titleName: 'Whitefield Metro Station', kind: 'station', at: 'kadugodi', where: 'at Kadugodi - the metro terminal for Whitefield', raw: 'Whitefield (Kadugodi) metro terminal' },
  { slug: 'sathya-sai-hospital-whitefield', name: 'Sathya Sai Hospital, Whitefield', titleName: 'Sathya Sai Hospital Whitefield', kind: 'hospital', at: 'kadugodi', where: 'by Kadugodi, in Whitefield', raw: 'Sathya Sai hospital' },
  { slug: 'brookefield-mall', name: 'Brookefield Mall', kind: 'mall', at: 'marathahalli-and-brookefield', where: 'in Brookefield', raw: 'Brookefield mall' },
  { slug: 'kr-puram-railway-station', name: 'KR Puram Railway Station', titleName: 'KR Puram Station', kind: 'station', at: 'mahadevapura-and-kr-puram', where: 'in KR Puram', raw: 'KR Puram station' },

  /* ── Electronic City ── */
  { slug: 'wipro-electronic-city', name: 'Wipro Electronic City', kind: 'office', at: 'electronic-city-phase-1', where: 'in Electronic City Phase 1', raw: 'Wipro Electronic City campus' },
  { slug: 'tcs-electronic-city', name: 'TCS Electronic City', kind: 'office', at: 'electronic-city', where: 'in Electronic City', raw: 'TCS Electronic City' },
  { slug: 'hcltech-electronic-city', name: 'HCLTech Electronic City', kind: 'office', at: 'electronic-city', where: 'in Electronic City', raw: 'HCLTech Electronic City' },
  { slug: 'siemens-electronic-city', name: 'Siemens Electronic City', kind: 'office', at: 'electronic-city-phase-1', where: 'in Electronic City Phase 1', raw: 'Siemens Electronic City' },
  { slug: 'tech-mahindra-electronic-city', name: 'Tech Mahindra Electronic City', titleName: 'Tech Mahindra E-City', kind: 'office', at: 'electronic-city-phase-1', where: 'in Electronic City Phase 1', raw: 'Tech Mahindra Electronic City' },
  { slug: 'narayana-health-city', name: 'Narayana Health City', kind: 'hospital', at: 'hebbagodi-and-bommasandra', where: 'in Bommasandra, on Hosur Road', raw: 'Narayana Health City' },

  /* ── Attibele ── */
  { slug: 'attibele-toll-plaza', name: 'the Attibele toll plaza', titleName: 'Attibele Toll Plaza', kind: 'landmark', at: 'attibele', where: 'on Hosur Road (NH-44) at the Karnataka and Tamil Nadu border', raw: 'Attibele toll' },
  { slug: 'muthyala-maduvu', name: 'Muthyala Maduvu waterfall', titleName: 'Muthyala Maduvu', kind: 'spot', at: 'anekal', where: 'near Anekal - also known as Pearl Valley', raw: 'Muthyala Maduvu (Pearl Valley) waterfall' },
]
