export type ProjectId = 'office' | 'intimacy' | 'date';
export type BottleSize = '50 ML' | '100 ML';

export interface OlfactoryNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Fragrance {
  id: string;
  projectId: ProjectId;
  projectNumber: string;
  projectTitle: string;
  interpretationNumber: string;
  name: string;
  tagline: string;
  description: string;
  perfumer: string;
  perfumerRole: string;
  concentration: string;
  price50ml: number;
  price100ml: number;
  liquidColor: string;
  liquidDeepColor: string;
  liquidHighlight: string;
  liquidOpacity: number;
  labelTone: 'ivory' | 'obsidian';
  bottleImage?: string;
  notes: OlfactoryNotes;
  intensity: number; // 1-5
  longevity: string;
  sillage: string;
  editorialQuote: string;
}

export interface ProjectChapter {
  id: ProjectId;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  cardImage: string;
  cardImageAlt: string;
  backdropImage: string;
  backdropImageAlt: string;
  featuredFragranceId: string;
}

export interface PerfumerProfile {
  id: string;
  index: string;
  name: string;
  city: string;
  lens: string;
  caption: string;
  statement: string;
  signatureFragrances: string[];
  image: string;
  widthWeight: number;
}

export interface JournalEntry {
  id: string;
  issue: string;
  date: string;
  readTime: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  body: string[];
}

export const IMAGES = {
  // Exact visual plates from user's BEURO reference screenshots
  heroPerfumers: '/assets/beuro/hero_perfumers.jpg',
  heroPerfumer1: '/assets/beuro/hero_perfumer_1.jpg',
  heroPerfumer2: '/assets/beuro/hero_perfumer_2.jpg',
  heroPerfumer3: '/assets/beuro/hero_perfumer_3.jpg',
  cardOffice: '/assets/beuro/card_office.jpg',
  cardIntimacy: '/assets/beuro/card_intimacy.jpg',
  cardDate: '/assets/beuro/card_date.jpg',
  officeStageFull: '/assets/beuro/office_stage_full.jpg',
  officeCitrusHero: '/assets/beuro/office_citrus_hero.jpg',
  bottleCitrus: '/assets/beuro/bottle_citrus.png',
  bottleCleanShave: '/assets/beuro/bottle_clean_shave.png',
  bottleParallel: '/assets/beuro/bottle_parallel.png',
  intimacyCouple: '/assets/beuro/intimacy_couple_clean.jpg',
  intimacyBottlesStone: '/assets/beuro/intimacy_bottles_stone.jpg',
  bottleHardcore: '/assets/beuro/bottle_hardcore.jpg',
  bottleSilkKiss: '/assets/beuro/bottle_silk_kiss.jpg',
  bottleSexInSnow: '/assets/beuro/bottle_sex_in_snow.jpg',
  visionWall: '/assets/beuro/vision_wall.jpg',
} as const;

export const PERFUMERS: PerfumerProfile[] = [
  {
    id: 'kevin-mathys',
    index: 'EMOTION',
    name: 'Kevin Mathys',
    city: 'Paris / Zurich',
    lens: 'Emotion',
    caption: 'INTERPRETATION THROUGH EMOTION.',
    statement:
      'An occasion is never neutral. I start with pulse and tension—sharp citrus, charred woods, and raw resins that register immediately.',
    signatureFragrances: ['Citrus on Fire', 'Hardcore', 'Velvet Alibi'],
    image: IMAGES.heroPerfumer1,
    widthWeight: 440,
  },
  {
    id: 'clara-morel',
    index: 'MEMORY',
    name: 'Clara Morel',
    city: 'Grasse / Milan',
    lens: 'Memory',
    caption: 'INTERPRETATION THROUGH MEMORY.',
    statement:
      'Scent holds the quiet details people forget to name: pressed cotton, cool skin in dim light, and the stillness after conversation.',
    signatureFragrances: ['Clean Shave', 'Silk Kiss', 'Nocturne Ink'],
    image: IMAGES.heroPerfumer2,
    widthWeight: 324,
  },
  {
    id: 'kenji-sato',
    index: 'PERSPECTIVE',
    name: 'Kenji Sato',
    city: 'Tokyo / Antwerp',
    lens: 'Perspective',
    caption: 'INTERPRETATION THROUGH PERSPECTIVE.',
    statement:
      'Every room contains an alternate version of the person standing inside it. I compose contrast—cold air, dry lavender, and mineral shadow.',
    signatureFragrances: ['Parallel Universe', 'Sex in the Snow', 'First Light'],
    image: IMAGES.heroPerfumer3,
    widthWeight: 436,
  },
];

export const PROJECTS: ProjectChapter[] = [
  {
    id: 'office',
    number: 'PROJECT',
    title: 'OFFICE',
    subtitle: 'PROFESSION. PRESSURE. POSSIBILITIES.',
    summary:
      'Three interpretations of the same occasion. Because no two minds experience an office the same way.',
    cardImage: IMAGES.cardOffice,
    cardImageAlt: 'OFFICE — monochrome backlit office skyline with walking silhouettes and matte black BEURO bottle',
    backdropImage: IMAGES.officeStageFull,
    backdropImageAlt: 'OFFICE — misty grayscale city skyline with three stone pedestals and BEURO bottles',
    featuredFragranceId: 'citrus-on-fire',
  },
  {
    id: 'intimacy',
    number: 'PROJECT',
    title: 'INTIMACY',
    subtitle: 'CLOSER. DEEPER. DIFFERENTLY YOURS.',
    summary:
      'Three interpretations of the same occasion. Because intimacy means something different to everyone.',
    cardImage: IMAGES.cardIntimacy,
    cardImageAlt: 'INTIMACY — blurred silhouette of an intimate couple with matte black BEURO bottle',
    backdropImage: IMAGES.intimacyCouple,
    backdropImageAlt: 'Blurred monochrome silhouette of an intimate couple',
    featuredFragranceId: 'hardcore',
  },
  {
    id: 'date',
    number: 'PROJECT',
    title: 'DATE',
    subtitle: 'CONVERSATIONS. CONNECTIONS. COUNTLESS VERSIONS.',
    summary:
      'Three interpretations of the same occasion. Because no two evenings unfold along the same script.',
    cardImage: IMAGES.cardDate,
    cardImageAlt: 'DATE — silhouetted couple across a lamp-lit table with wine glasses and matte black BEURO bottle',
    backdropImage: IMAGES.cardDate,
    backdropImageAlt: 'Silhouetted couple across a lamp-lit table',
    featuredFragranceId: 'nocturne-ink',
  },
];

export const FRAGRANCES: Fragrance[] = [
  // OFFICE
  {
    id: 'citrus-on-fire',
    projectId: 'office',
    projectNumber: 'PROJECT',
    projectTitle: 'OFFICE',
    interpretationNumber: 'EMOTION',
    name: 'CITRUS ON FIRE',
    tagline: 'BRIGHT INTENTIONS. BOLDER MOVES.',
    description:
      'Sun-scorched Calabrian blood orange ignited by cracked black pepper and charred Haitian vetiver. Built for decisive rooms and sharp beginnings.',
    perfumer: 'Kevin Mathys',
    perfumerRole: 'Emotion',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 155,
    price100ml: 215,
    liquidColor: '#DF782C',
    liquidDeepColor: '#A1460E',
    liquidHighlight: '#F7B073',
    liquidOpacity: 0.88,
    labelTone: 'obsidian',
    bottleImage: IMAGES.bottleCitrus,
    notes: {
      top: ['Calabrian Blood Orange', 'Bitter Petitgrain', 'Pink Peppercorn'],
      heart: ['Smoked Neroli', 'Cardamom Pod', 'Dry Ginger'],
      base: ['Charred Vetiver', 'Atlas Cedarwood', 'Mineral Amber'],
    },
    intensity: 4,
    longevity: '10–12 Hours',
    sillage: 'Architectural & Crisp',
    editorialQuote: 'Some occasions demand a different interpretation.',
  },
  {
    id: 'clean-shave',
    projectId: 'office',
    projectNumber: 'PROJECT',
    projectTitle: 'OFFICE',
    interpretationNumber: 'MEMORY',
    name: 'CLEAN SHAVE',
    tagline: 'DISCIPLINE IN EVERY DETAIL.',
    description:
      'Chilled metallic aldehydes, crushed juniper berry, and pressed white iris. A razor-clean composition evoking starched cotton and calm precision.',
    perfumer: 'Clara Morel',
    perfumerRole: 'Memory',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 155,
    price100ml: 215,
    liquidColor: '#B8CDD9',
    liquidDeepColor: '#829DAD',
    liquidHighlight: '#E7F1F6',
    liquidOpacity: 0.7,
    labelTone: 'ivory',
    bottleImage: IMAGES.bottleCleanShave,
    notes: {
      top: ['Cold Aldehydes', 'Crushed Juniper', 'Bergamot Zest'],
      heart: ['Florentine Iris', 'White Tea Leaf', 'Silver Sage'],
      base: ['Clean Skin Musk', 'Blonde Oakmoss', 'Brushed Steel Accord'],
    },
    intensity: 3,
    longevity: '8–10 Hours',
    sillage: 'Tailored & Close',
    editorialQuote: 'Every edge pressed, nothing superfluous—quiet authority held close to the cuff.',
  },
  {
    id: 'parallel-universe',
    projectId: 'office',
    projectNumber: 'PROJECT',
    projectTitle: 'OFFICE',
    interpretationNumber: 'PERSPECTIVE',
    name: 'PARALLEL UNIVERSE',
    tagline: 'THE OTHER YOU AT WORK.',
    description:
      'High-altitude dry lavender suspended over wet architectural concrete, violet leaf, and luminous Iso E Super. Cerebral, elusive, quietly subversive.',
    perfumer: 'Kenji Sato',
    perfumerRole: 'Perspective',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 165,
    price100ml: 225,
    liquidColor: '#B4A1C6',
    liquidDeepColor: '#7A678E',
    liquidHighlight: '#DCD0E8',
    liquidOpacity: 0.78,
    labelTone: 'ivory',
    bottleImage: IMAGES.bottleParallel,
    notes: {
      top: ['Wild Highland Lavender', 'Violet Leaf', 'Cold Ozone'],
      heart: ['Wet Concrete Accord', 'Black Fig', 'Orris Root'],
      base: ['Iso E Super', 'White Hinoki', 'Smoked Musk'],
    },
    intensity: 3,
    longevity: '10–12 Hours',
    sillage: 'Luminous Aura',
    editorialQuote: 'For the mind operating two rooms ahead of the agenda.',
  },

  // INTIMACY
  {
    id: 'hardcore',
    projectId: 'intimacy',
    projectNumber: 'PROJECT',
    projectTitle: 'INTIMACY',
    interpretationNumber: 'EMOTION',
    name: 'HARDCORE',
    tagline: 'RAW DESIRE. NO FILTERS. JUST YOU.',
    description:
      'Dark crimson cherry skin, black leather, roasted saffron, and labdanum resin. Unapologetic, slow-burning magnetism rendered in deep ruby liquid.',
    perfumer: 'Kevin Mathys',
    perfumerRole: 'Emotion',
    concentration: '100ml e 3.4 FL.OZ · Extrait de Parfum',
    price50ml: 170,
    price100ml: 230,
    liquidColor: '#7A1119',
    liquidDeepColor: '#3B0509',
    liquidHighlight: '#B8333D',
    liquidOpacity: 0.94,
    labelTone: 'obsidian',
    bottleImage: IMAGES.bottleHardcore,
    notes: {
      top: ['Black Cherry Skin', 'Saffron Thread', 'Crushed Clove'],
      heart: ['Smoked Rose', 'Dark Suede', 'Incense Resin'],
      base: ['Cistus Labdanum', 'Black Oud', 'Warm Ambergris'],
    },
    intensity: 5,
    longevity: '14+ Hours',
    sillage: 'Magnetic & Deep',
    editorialQuote: 'Raw desire. No filters. Just you.',
  },
  {
    id: 'silk-kiss',
    projectId: 'intimacy',
    projectNumber: 'PROJECT',
    projectTitle: 'INTIMACY',
    interpretationNumber: 'MEMORY',
    name: 'SILK KISS',
    tagline: 'SOFTER TOUCHES. DEEPER CONNECTIONS. A DIFFERENT KIND OF INTIMACY.',
    description:
      'Ambrette seed, blush peony, cashmere wood, and salted vanilla bean. Delicate as raw silk drifting across collarbones in dim dusk.',
    perfumer: 'Clara Morel',
    perfumerRole: 'Memory',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 160,
    price100ml: 220,
    liquidColor: '#C57F86',
    liquidDeepColor: '#8B4D54',
    liquidHighlight: '#E7B6BC',
    liquidOpacity: 0.8,
    labelTone: 'ivory',
    bottleImage: IMAGES.bottleSilkKiss,
    notes: {
      top: ['White Pear Mist', 'Pink Pepper', 'Ambrette Seed'],
      heart: ['Damask Rose Petal', 'Blush Peony', 'Silk Accord'],
      base: ['Cashmere Wood', 'Salted Vanilla', 'Skin Musk'],
    },
    intensity: 3,
    longevity: '9–11 Hours',
    sillage: 'Intimate Whisper',
    editorialQuote: 'Softer touches. Deeper connections. A different kind of intimacy.',
  },
  {
    id: 'sex-in-the-snow',
    projectId: 'intimacy',
    projectNumber: 'PROJECT',
    projectTitle: 'INTIMACY',
    interpretationNumber: 'PERSPECTIVE',
    name: 'SEX IN THE SNOW',
    tagline: 'WARM BODIES. COLD WORLDS. AN UNEXPECTED CONTRAST.',
    description:
      'Crystalline white musk, glacial mint vapor, frosted angelica, and glowing cedar ember. Extreme thermal contrast bottled in pure transparent glass.',
    perfumer: 'Kenji Sato',
    perfumerRole: 'Perspective',
    concentration: '100ml e 3.4 FL.OZ · Extrait de Parfum',
    price50ml: 170,
    price100ml: 230,
    liquidColor: '#ECEFEF',
    liquidDeepColor: '#C6CCCC',
    liquidHighlight: '#FFFFFF',
    liquidOpacity: 0.42,
    labelTone: 'ivory',
    bottleImage: IMAGES.bottleSexInSnow,
    notes: {
      top: ['Glacial Air Accord', 'Frosted Angelica', 'White Cardamom'],
      heart: ['Snowy Iris', 'Steamed Cedar', 'Crystal Musk'],
      base: ['Warm Skin Accord', 'Ambroxan', 'White Sandalwood'],
    },
    intensity: 4,
    longevity: '11–13 Hours',
    sillage: 'Crisp & Hypnotic',
    editorialQuote: 'Warm bodies. Cold worlds. An unexpected contrast.',
  },

  // DATE
  {
    id: 'velvet-alibi',
    projectId: 'date',
    projectNumber: 'PROJECT',
    projectTitle: 'DATE',
    interpretationNumber: 'EMOTION',
    name: 'VELVET ALIBI',
    tagline: 'LINGERING GLANCES ACROSS DIM STONE.',
    description:
      'Aged cognac barrel, roasted fig, cardamom smoke, and dark sandalwood. Warm, poised, and designed for unhurried conversation.',
    perfumer: 'Kevin Mathys',
    perfumerRole: 'Emotion',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 160,
    price100ml: 220,
    liquidColor: '#B86E3B',
    liquidDeepColor: '#753D16',
    liquidHighlight: '#E3A474',
    liquidOpacity: 0.84,
    labelTone: 'ivory',
    notes: {
      top: ['Bitter Mandarin', 'Cognac Accord', 'Black Cardamom'],
      heart: ['Roasted Fig', 'Turkish Tobacco Leaf', 'Cacao Husk'],
      base: ['Mysore Sandalwood', 'Tonka Bean', 'Dark Benzoin'],
    },
    intensity: 4,
    longevity: '10–12 Hours',
    sillage: 'Velvet Trail',
    editorialQuote: 'The corner table where two hours vanish without notice.',
  },
  {
    id: 'nocturne-ink',
    projectId: 'date',
    projectNumber: 'PROJECT',
    projectTitle: 'DATE',
    interpretationNumber: 'MEMORY',
    name: 'NOCTURNE INK',
    tagline: 'UNSPOKEN SUBTEXT AFTER THE SECOND GLASS.',
    description:
      'Dusty mauve plum, black tea, calligraphic ink accord, and dry patchouli heart. Moody, intellectual, and impossibly refined.',
    perfumer: 'Clara Morel',
    perfumerRole: 'Memory',
    concentration: '100ml e 3.4 FL.OZ · Extrait de Parfum',
    price50ml: 175,
    price100ml: 235,
    liquidColor: '#7C606B',
    liquidDeepColor: '#4A363E',
    liquidHighlight: '#B0929E',
    liquidOpacity: 0.85,
    labelTone: 'ivory',
    notes: {
      top: ['Damson Plum', 'Earl Grey Bergamot', 'Black Pepper'],
      heart: ['Sumi Ink Accord', 'Violet Petal', 'Smoked Black Tea'],
      base: ['Heart of Patchouli', 'Guaiac Wood', 'Soft Cashmeran'],
    },
    intensity: 4,
    longevity: '12 Hours',
    sillage: 'Enigmatic',
    editorialQuote: 'An evening rendered in BEURO’s signature dusty mauve shadow.',
  },
  {
    id: 'first-light',
    projectId: 'date',
    projectNumber: 'PROJECT',
    projectTitle: 'DATE',
    interpretationNumber: 'PERSPECTIVE',
    name: 'FIRST LIGHT',
    tagline: 'THE QUIET WALK HOME BEFORE DAWN.',
    description:
      'Chilled champagne lees, rain-washed pavement, white neroli, and pale hinoki. Effortless optimism caught between night and morning.',
    perfumer: 'Kenji Sato',
    perfumerRole: 'Perspective',
    concentration: '100ml e 3.4 FL.OZ · Eau de Parfum',
    price50ml: 155,
    price100ml: 215,
    liquidColor: '#E5DCC5',
    liquidDeepColor: '#B8AC91',
    liquidHighlight: '#FAF7EE',
    liquidOpacity: 0.54,
    labelTone: 'ivory',
    notes: {
      top: ['Champagne Accord', 'Yuzu Peel', 'Rain Petrichor'],
      heart: ['White Neroli', 'Jasmine Tea', 'Linen Musk'],
      base: ['Japanese Hinoki', 'White Cedar', 'Sheer Amber'],
    },
    intensity: 3,
    longevity: '8–10 Hours',
    sillage: 'Luminous & Airy',
    editorialQuote: 'Empty streets, coat collars turned up, and the promise of a second meeting.',
  },
];

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'against-the-signature-scent',
    issue: 'ESSAY',
    date: 'NOVEMBER 2026',
    readTime: '4 MIN READ',
    category: 'MANIFESTO',
    title: 'Against the Myth of a Single Signature Scent',
    excerpt:
      'Why the bureau commissions three perfumers in isolation for every occasion—and refuses to declare one definitive winner.',
    author: 'Editorial Desk, Paris',
    body: [
      'What if there was no such thing as the perfect fragrance for an occasion? That is where BEURO begins. Today, when a fragrance brand talks about an occasion — office, date night, wedding, vacation — it usually gives you one answer: this is the fragrance for that moment.',
      'For every occasion project, our three master perfumers receive the same single-word prompt and work without speaking to one another. No moodboards are shared across studio doors; no raw materials are restricted. What arrives back at the bureau months later is a study in creative divergence.',
      'Our Office collection yielded Citrus on Fire by Kevin Mathys, Clean Shave, and Parallel Universe. All three answer the same room; none of them repeat one another.',
    ],
  },
  {
    id: 'architecture-of-glass-and-stone',
    issue: 'ARCHIVE',
    date: 'SEPTEMBER 2026',
    readTime: '3 MIN READ',
    category: 'OBJECT DESIGN',
    title: 'Cylindrical Glass, Matte Black Cap: Designing a Silent Vessel',
    excerpt:
      'How an architectural flacon steps back so liquid colour, shadow, and refraction carry the emotional temperature of the scent.',
    author: 'Studio Industrial Archive',
    body: [
      'When three different compositions share a single occasion, the bottle must become a disciplined gallery frame rather than a distraction. Our custom cylindrical glass flacon is cast with a weighted optical base that catches overhead light and projects a quiet tint onto concrete stone.',
      'We removed gilded ornaments, paper borders, and lacquered boxes. Only the matte Bureau Black cylindrical cap, direct silk-screened typography, and the unretouched hue of the fragrance liquid remain.',
    ],
  },
  {
    id: 'thermal-contrast-in-perfumery',
    issue: 'STUDY',
    date: 'JULY 2026',
    readTime: '5 MIN READ',
    category: 'INGREDIENTS',
    title: 'Warm Bodies, Cold Worlds: Notes on Olfactory Temperature',
    excerpt:
      'Kenji Sato discusses how glacial aldehydes, violet leaf, and skin musks recreate physical temperature inside an invisible medium.',
    author: 'Kenji Sato',
    body: [
      'Temperature is the least discussed dimension in modern fragrance. Yet the first instinct a wearer feels upon spraying a composition is thermal: does it chill the collar or radiate heat?',
      'In Sex in the Snow, frosted angelica and crisp ozone open like stepping onto a midnight balcony in January, before yielding to a slow pulse of ambroxan and warm sandalwood. Contrast is what makes an interpretation linger in memory.',
    ],
  },
];

export function getFragranceById(id: string): Fragrance | undefined {
  return FRAGRANCES.find((f) => f.id === id);
}

export function getFragrancesByProject(projectId: ProjectId): Fragrance[] {
  return FRAGRANCES.filter((f) => f.projectId === projectId);
}
