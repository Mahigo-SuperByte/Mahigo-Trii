import {
  DEFAULT_NUSRAT,
  DEFAULT_RIG,
  DEFAULT_VOICE,
  EARRING_COLORS,
  EYE_COLORS,
  FAVORITE_COLORS,
  GLASSES_COLORS,
  HAIR_COLORS,
  MOUTH_COLORS,
  SKIN_TONES,
  TRII_REGIONS,
} from './trii-presets';
import {
  EarStyleId,
  EarringStyleId,
  EyebrowStyleId,
  EyeStyleId,
  FaceShapeId,
  FacialHairStyleId,
  GlassesStyleId,
  HairStyleId,
  HeadwearStyleId,
  MouthStyleId,
  NoseStyleId,
  OutfitStyleId,
  TriiBoneKey,
  TriiBoneRig,
  TriiCategoryId,
  TriiCharacter,
  TriiGender,
  TriiHistoryState,
  TriiRegionCode,
  TriiSliderSpec,
  TriiVoiceSettings,
} from './trii-types';

export const FACE_SHAPE_OPTIONS: FaceShapeId[] = [
  'oval',
  'round',
  'heart',
  'square',
  'diamond',
  'long',
  'soft',
  'angular',
];

export const HAIR_STYLE_OPTIONS: HairStyleId[] = [
  'side-braid',
  'short-crop',
  'long-waves',
  'bob-cut',
  'twin-pigtails',
  'high-ponytail',
  'curly-afro',
  'spiky-dash',
  'top-bun',
  'side-part',
  'buzz-fade',
  'twin-buns',
];

export const EYEBROW_STYLE_OPTIONS: EyebrowStyleId[] = [
  'none',
  'natural-arch',
  'thick-straight',
  'thin-curved',
  'bushy',
  'angled-fierce',
  'cheerful-raised',
  'soft-rounded',
  'minimal',
  'worried-arch',
  'flat-line',
  'heavy-bushy',
  'diagonal-drop',
];

export const EYE_STYLE_OPTIONS: EyeStyleId[] = [
  'none',
  'sparkly-lashes',
  'classic-oval',
  'cheerful-arc',
  'cool-half',
  'starry-anime',
  'round-curious',
  'gentle-almond',
  'cat-eye',
  'wink-left',
  'chill-sleepy',
  'anime-sparkle',
  'wink-right',
  'sleepy-line',
  'heart-eyes',
  'spiral-dizzy',
  'dots-simple',
];

export const NOSE_STYLE_OPTIONS: NoseStyleId[] = [
  'none',
  'button-hook',
  'small-dot',
  'classic-triangle',
  'rounded-bulb',
  'sharp-bridge',
  'wide-friendly',
  'upturned',
  'minimal-line',
  'pug-button',
  'flat-dot',
];

export const MOUTH_STYLE_OPTIONS: MouthStyleId[] = [
  'none',
  'open-smile',
  'gentle-grin',
  'big-laugh',
  'cat-smile',
  'cool-smirk',
  'surprised-o',
  'sweet-pout',
  'tongue-out',
  'calm-line',
  'cheerful-tooth',
  'smirk-side',
  'gasp-tiny',
  'flat-line',
  'buck-tooth',
  'sad-frown',
  'tiny-o',
];

export const EAR_STYLE_OPTIONS: EarStyleId[] = [
  'classic-round',
  'pointed-elf',
  'compact-tuck',
  'wide-cup',
  'heart-lobe',
  'small-flat',
];

export const FACIAL_HAIR_OPTIONS: FacialHairStyleId[] = [
  'none',
  'neat-mustache',
  'handlebar',
  'goatee',
  'stubble',
  'full-beard',
  'chin-strap',
  'wizard-beard',
];

export const GLASSES_OPTIONS: GlassesStyleId[] = [
  'none',
  'classic-round',
  'bold-square',
  'cat-eye',
  'aviator-shades',
  'sport-visor',
  'half-rim',
  'star-shades',
];

export const OUTFIT_OPTIONS: OutfitStyleId[] = [
  'national-jersey',
  'casual-hoodie',
  'varsity-jacket',
  'classic-tee',
  'formal-blazer',
  'cozy-sweater',
  'shirt-and-skirt',
  'sleeveless-dress',
  'sun-dress',
  'pleated-dress',
  'overalls-skirt',
  'tunic-kurta',
];

export const EARRING_OPTIONS: EarringStyleId[] = [
  'none',
  'gold-studs',
  'silver-hoops',
  'gem-drops',
  'star-studs',
  'double-rings',
];

export const HEADWEAR_OPTIONS: HeadwearStyleId[] = [
  'none',
  'sport-cap',
  'beanie',
  'headband',
  'crown',
];

export type InfiniteNameStyle = 'all' | 'cozy' | 'global' | 'cosmic' | 'royal' | 'arcade';

const NAME_SYLLABLES_START: Record<Exclude<InfiniteNameStyle, 'all'>, string[]> = {
  cozy: ['Mi', 'Lu', 'Mo', 'Pi', 'No', 'Su', 'Ha', 'Ko', 'Chai', 'Bi', 'Yu', 'Po', 'Ta', 'Nu'],
  global: ['Nus', 'Tan', 'Aar', 'Zoy', 'Ken', 'Mat', 'Pri', 'Tari', 'Sor', 'Amir', 'Far', 'Raf', 'Lay', 'Yus'],
  cosmic: ['As', 'Lu', 'Zeph', 'Or', 'Ly', 'Cel', 'Neb', 'Sol', 'Vex', 'Qua', 'Io', 'Kyr', 'Vega', 'Alt'],
  royal: ['Val', 'Ser', 'Aur', 'Cas', 'Theo', 'Ev', 'Cor', 'Jul', 'Max', 'Oct', 'Bel', 'Reg', 'Al', 'Isa'],
  arcade: ['Pix', 'Bit', 'Dash', 'Neo', 'Jet', 'Zed', 'Kip', 'Rex', 'Ace', 'Flip', 'Byte', 'Zap', 'Spark', 'Bop'],
};

const NAME_SYLLABLES_MID = [
  '',
  '',
  'ra',
  'li',
  'na',
  'ko',
  'mi',
  've',
  'ri',
  'ta',
  'zo',
  'ka',
  'sy',
  'lo',
  'en',
  'ha',
  'vir',
];

const NAME_SYLLABLES_END: Record<Exclude<InfiniteNameStyle, 'all'>, string[]> = {
  cozy: ['chi', 'mo', 'ka', 'ri', 'ya', 'po', 'mi', 'chan', 'belle', 'lee', 'na', 'bu', 'tu', 'pie'],
  global: ['rat', 'vir', 'ia', 'ji', 'eo', 'ya', 'iq', 'an', 'a', 'o', 'iel', 'im', 'in', 'za'],
  cosmic: ['ia', 'ion', 'aris', 'yn', 'os', 'ora', 'ix', 'on', 'ael', 'ova', 'is', 'ara', 'ux', 'en'],
  royal: ['ia', 'ius', 'mont', 'elle', 'ric', 'anne', 'ford', 'win', 'line', 'dor', 'ett', 'ina', 'ard', 'rose'],
  arcade: ['ix', 'bot', 'pop', 'zy', 'run', 'ox', 'bit', 'ster', 'ko', 'max', 'joy', 'fly', 'gem', 'ex'],
};

const ALL_NAME_STYLES: Exclude<InfiniteNameStyle, 'all'>[] = [
  'cozy',
  'global',
  'cosmic',
  'royal',
  'arcade',
];

export function generateInfiniteName(
  seed = Date.now(),
  style: InfiniteNameStyle = 'all'
): string {
  const rng = createMulberry32(seed);
  const chosenStyle = style === 'all' ? pick(ALL_NAME_STYLES, rng) : style;
  const s1 = pick(NAME_SYLLABLES_START[chosenStyle], rng);
  const s2 = pick(NAME_SYLLABLES_MID, rng);
  const s3 = pick(NAME_SYLLABLES_END[chosenStyle], rng);
  const raw = `${s1}${s2}${s3}`.replace(/([a-z])\1\1+/gi, '$1$1');
  const title = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  if (rng() > 0.86) {
    const numSuffix = Math.floor(rng() * 89) + 10;
    return `${title}-${numSuffix}`;
  }
  return title.slice(0, 20);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampBoneRig(rig: Partial<TriiBoneRig> | undefined): TriiBoneRig {
  const r = rig ?? {};
  return {
    name: typeof r.name === 'string' && r.name.trim() ? r.name.trim().slice(0, 28) : DEFAULT_RIG.name,
    hipY: clampNumber(r.hipY ?? 0, -26, 20),
    spineTilt: clampNumber(r.spineTilt ?? 0, -25, 25),
    headTilt: clampNumber(r.headTilt ?? 0, -30, 30),
    leftUpperArm: clampNumber(r.leftUpperArm ?? 0, -160, 160),
    leftForearm: clampNumber(r.leftForearm ?? 0, -120, 120),
    rightUpperArm: clampNumber(r.rightUpperArm ?? 0, -160, 160),
    rightForearm: clampNumber(r.rightForearm ?? 0, -120, 120),
    leftThigh: clampNumber(r.leftThigh ?? 0, -60, 45),
    leftShin: clampNumber(r.leftShin ?? 0, -45, 70),
    rightThigh: clampNumber(r.rightThigh ?? 0, -45, 60),
    rightShin: clampNumber(r.rightShin ?? 0, -70, 45),
  };
}

export function normalizeAngleDelta(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

export function applyBoneDragDelta(
  rig: TriiBoneRig,
  bone: TriiBoneKey,
  startValue: number,
  delta: number
): TriiBoneRig {
  const nextVal = Math.round(startValue + delta);
  return clampBoneRig({
    ...rig,
    [bone]: nextVal,
  });
}

export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * list.length);
  return list[Math.min(list.length - 1, Math.max(0, index))];
}

interface RegionCatchphrasePool {
  openings: string[];
  vibes: string[];
  closings: string[];
  punchlines: string[];
}

const REGION_CATCHPHRASE_POOLS: Record<TriiRegionCode, RegionCatchphrasePool> = {
  BD: {
    openings: [
      'Assalamu Alaikum!',
      'Kemon acho shobai!',
      'Nomoshkar!',
      'Shuvo shokal bondhu!',
      'Areh bondhu!',
      'Salam bondhura!',
      'Ki khobor shobar!',
      'Ohe bondhu shono!',
    ],
    vibes: [
      'Dhaka city te jomjomat adda hobe!',
      'Cholo gorom cha ar singara khai!',
      'Monsoon brishti ar shonar roder bhalobasha!',
      "Cox's Bazar er batashe shanti khuje pai!",
      'Cricket ground e chokka mere shuru!',
      'Gramer shobuj math ar nodir mridu hawa!',
      'Fuchka kheye anonde mon bhorabo aj!',
      'Amar shonar bangla theke onek bhalobasha!',
    ],
    closings: [
      'Trii Plaza te rock korbo aj!',
      'Shobai mile anondo kori!',
      'Smile korbe shob shomoy!',
      'Cholo shuru kori notun din!',
      'Always ready for friendly adventure!',
      'Holo to shuru chomotkar adda!',
    ],
    punchlines: [
      'Bhalobasha ar anonde bhoriye debo Trii Plaza!',
      'Dhaka theke shobar jonno onek onek bhalobasha!',
      'Adda, hashi, ar dosti — ei holo jibon!',
    ],
  },
  JP: {
    openings: [
      'Konnichiwa!',
      'Ohayou gozaimasu!',
      'Yahho!',
      'Moshi moshi!',
      'Doumo doumo!',
      'Hajimemashite!',
      'Konnichiwa minna-san!',
    ],
    vibes: [
      'Tokyo no kaze ga totemo kimochi ii!',
      'Matcha latte nonde kyou mo genki!',
      'Shibuya kousaten kara genki o todokemasu!',
      'Sakura no hanabira to issho ni asobou!',
      'Akihabara de energy full charge!',
      'Onsen de nonbiri relax shita kibun!',
      'Kawaii vibes dake de susumou!',
      'Atatakai ramen o tabete egao ippai!',
    ],
    closings: [
      'Kyou mo ichinichi ganbarou!',
      'Trii Plaza de asobimashou!',
      'Yoroshiku onegaishimasu!',
      'Saa, issho ni tanoshimou!',
      'Zettai daijoubu da yo!',
      'Itsudemo egao de ikou!',
    ],
    punchlines: [
      'Mirai e mukatte, egao de zenryoku jump!',
      'Nippon kara no ai to genki o todokeru yo!',
      'Tanoshisa mugendai no Trii Plaza e youkoso!',
    ],
  },
  US: {
    openings: [
      "Hey y'all!",
      "What's good!",
      'Howdy friend!',
      "Yo what's up!",
      'Hello there!',
      "What's kickin'!",
      'Good morning folks!',
      'Hey everyone!',
    ],
    vibes: [
      'Cruising down Route 66 with the top down!',
      'Grabbing hot dogs and iced coffee for the crew!',
      'Big city energy and neon skyline shining bright!',
      'Catching the golden California sunset breeze!',
      'Broadway lights and starry summer night vibes!',
      'BBQ feast sizzling hot off the grill!',
      'Living the good dream with awesome friends!',
      'Coast to coast smiles heading your way!',
    ],
    closings: [
      'Ready to rock Trii Plaza!',
      "Let's get this party started!",
      'Keep shining bright, superstar!',
      'Good times all day long!',
      "Can't wait to hang out and chill!",
      "Let's roll into today's adventure!",
    ],
    punchlines: [
      'Bringing that championship energy straight to the Plaza!',
      'High fives, good music, and zero worries today!',
      'Born to explore and ready to make great memories!',
    ],
  },
  GB: {
    openings: [
      'Cheerio!',
      'Right then, lovely to see you!',
      'Splendid day!',
      'Pip pip!',
      'Alright mate!',
      'Good afternoon!',
      'Top of the morning!',
    ],
    vibes: [
      "Kettle's on and fresh Earl Grey is brewing!",
      'A brisk, proper stroll through Hyde Park!',
      "Big Ben's chiming loud and proud across the river!",
      'Crisp golden fish and chips by the seaside pier!',
      'Dodging gentle London drizzle in absolute style!',
      "Hop on the double-decker bus, we're right on schedule!",
      'Cosy pub warmth and cracking good banter!',
    ],
    closings: [
      'Smashing good times in Trii Plaza!',
      'Fancy a delightful chat over tea?',
      'Keep calm and smile on, old chap!',
      'Proper chuffed to be here with you all!',
      'Brilliant vibes and jolly company ahead!',
    ],
    punchlines: [
      "Nothing a warm cuppa and good friends can't solve!",
      'Splendid cheer from London straight to your doorstep!',
      'A true gentleman and scholar of the Trii Plaza!',
    ],
  },
  BR: {
    openings: [
      'Olá amigos!',
      'E aí, tudo bem!',
      'Fala galera!',
      'Beleza pura!',
      'Oi oi oi!',
      'Salve salve!',
      'Tudo joia!',
    ],
    vibes: [
      'Samba no pé e alegria vibrando no coração!',
      'Pôr do sol em Copacabana tá lindo demais!',
      'Tomando uma tigela de açaí bem gelada!',
      'Ritmo de Carnaval e sorriso de orelha a orelha!',
      'Aquela energia de gol aos 45 do segundo tempo!',
      'Pão de queijo quentinho saindo do forno agora!',
      'Brisa boa da praia e calor gostoso no ar!',
    ],
    closings: [
      'Trii Plaza é pura festa e festa boa!',
      'Vamos dançar e celebrar a vida!',
      'Alegria que contagia o dia inteiro!',
      'Bora ser feliz sem moderação!',
      'Muita energia positiva pra nós todos!',
    ],
    punchlines: [
      'O Brasil é alegria, calor e abraço apertado!',
      'Vem comigo que a festa na Plaza já começou!',
      'Coração verde e amarelo batendo forte aqui!',
    ],
  },
  FR: {
    openings: [
      'Bonjour à tous!',
      "Coucou l'ami!",
      'Salut tout le monde!',
      'Enchanté!',
      'Ah, quelle belle journée!',
      'Bienvenue!',
      'Allô allô!',
    ],
    vibes: [
      'Café au lait crémeux et croissant tout chaud!',
      'Vue magnifique sur la Tour Eiffel qui scintille!',
      'Une balade romantique le long de la Seine!',
      'Douce brise de Provence et parfum de lavande!',
      'Chic parisien et bonne humeur absolue!',
      'Pain au chocolat croustillant pour le goûter!',
      "L'art de vivre à la française au grand soleil!",
    ],
    closings: [
      'Prêt pour faire la fête sur la Plaza!',
      "C'est absolument délicieux et magnifique!",
      'À très bientôt mon très cher ami!',
      'Sourire garanti et élégance pour la journée!',
      'La vie est tellement belle avec vous!',
    ],
    punchlines: [
      "C'est la vie, pleine de charme, de rires et de style!",
      'Un bisou chaleureux de Paris pour la Trii Plaza!',
      'Joie de vivre et gourmandise sans limites!',
    ],
  },
  KR: {
    openings: [
      'Annyeonghaseyo!',
      'Daebak!',
      'Annyeong chingu!',
      'Bangawayo!',
      'Hwaiting!',
      'Eoseo oseyo!',
      'Jal jinaess-eoyo!',
    ],
    vibes: [
      'Seoul night view from Namsan Tower is dazzling!',
      'Tteokbokki and kimbap snack time with besties!',
      'K-Pop beat drumming straight in my heart!',
      'Han River cool evening breeze feels amazing!',
      'Hongdae street dance performance on fire!',
      'Sweet mango bingsu dessert to share together!',
      'Sparkling neon lights and unstoppable happy vibes!',
    ],
    closings: [
      "Trii Plaza hwaiting, let's shine today!",
      "Let's make unforgettable happy moments together!",
      'Always stay joyful, healthy and smiling!',
      "Gachi norja, let's play all day!",
      'Sending sweet finger hearts to everyone!',
    ],
    punchlines: [
      'Sparkle like stars under the Seoul night sky!',
      'Music, delicious food, and friendship forever!',
      'Today is going to be truly daebak!',
    ],
  },
  IN: {
    openings: [
      'Namaste dosto!',
      'Kem cho!',
      'Vanakkam!',
      'Sat Sri Akal!',
      'Namaskara!',
      'Arre wah kya baat hai!',
      'Pranam ji!',
    ],
    vibes: [
      'Adrak masala chai and crispy hot samosas are served!',
      'Diwali lights and colorful rangoli shining everywhere!',
      'Upbeat Bollywood rhythms making everyone dance!',
      'Taj Mahal golden sunrise bringing peaceful love!',
      'Festive colors of joy floating in the fresh air!',
      'Exciting street cricket matches at every corner!',
      'Sweet gulab jamun feast to brighten up the day!',
    ],
    closings: [
      'Trii Plaza mein khoob maza aayega!',
      'Dil se dosti, always together as one!',
      'Khush raho, hamesha muskurate raho!',
      "Let's celebrate life with open arms!",
      'Full energy and blessings to everyone!',
    ],
    punchlines: [
      'India se dher saara pyaar aur masti Plaza ke liye!',
      'Zindagi gulzar hai, let us sing and dance!',
      'Warm smiles, big hearts, and endless celebrations!',
    ],
  },
  CA: {
    openings: [
      'Hey there, eh!',
      'Good day!',
      'Bonjour friend!',
      "How's it going, buddy!",
      'Warm hello from the Great White North!',
      'Hey folks!',
    ],
    vibes: [
      'Crisp golden poutine and warm amber maple syrup!',
      'Rocky Mountain trail high above turquoise lakes!',
      'Hockey night excitement under dazzling northern lights!',
      'Fresh crisp pine forest breeze waking up the spirit!',
      'Timbit treats and double-double coffee in hand!',
      'Cozy flannel jacket and campfire warmth with friends!',
    ],
    closings: [
      'Spreading kindness and good cheer all across Trii Plaza, eh!',
      'Friendly vibes and big warm smiles forever!',
      'Have yourself a fantastic, cozy day, eh!',
      'Always happy to lend a helping hand!',
      'Cheers to our great neighborhood!',
    ],
    punchlines: [
      'True North strong, friendly, and always welcoming!',
      'Kindness is our favorite language in Trii Plaza!',
      'Cold winter winds but the warmest hearts around!',
    ],
  },
  DE: {
    openings: [
      'Hallo zusammen!',
      'Guten Tag!',
      'Servus!',
      'Moin moin!',
      'Grüß Gott!',
      'Willkommen allerseits!',
      'Mahlzeit!',
    ],
    vibes: [
      'Frische knusprige Brezeln und kühle Apfelschorle!',
      'Schwarzwald forest trails with clean fresh pine air!',
      'Precision craftsmanship and hearty cheerful laughter!',
      'Scenic Rhine valley castles glowing under the sun!',
      'Cozy bakery smells with warm Apfelstrudel!',
      'Festive brass bands and joyful festival gathering!',
    ],
    closings: [
      'Trii Plaza macht heute richtig riesigen Spaß!',
      'Lass uns loslegen und gemeinsam feiern!',
      'Einen wunderschönen, sonnigen Tag noch!',
      'Immer mit einem freundlichen Lächeln unterwegs!',
      'Beste Laune und tolle Musik garantiert!',
    ],
    punchlines: [
      'Gute Freunde, gutes Wetter und grenzenloser Spaß!',
      'Mit Herz und Schwung hinein in die Trii Plaza!',
      'Einfach wunderbar, hier mit euch zu sein!',
    ],
  },
  NG: {
    openings: [
      'How far now!',
      'Kedu!',
      'Bawo ni o!',
      'Sannu!',
      'Greetings my people!',
      'E kaaro o!',
      'Wassup my good friend!',
    ],
    vibes: [
      'Hot smoky party Jollof rice is simmering sweet!',
      'Lagos energy popping with full vibrant ginger!',
      'Catchy Afrobeats rhythm moving feet everywhere!',
      'No dulling around here, every single second counts!',
      'Suya spice sizzling hot off the evening grill!',
      'Colorful Ankara fashion turning every head!',
    ],
    closings: [
      'Trii Plaza go sweet die today, trust me!',
      'We dey here for good vibes and pure enjoyment!',
      'Make we groove and dance together!',
      'Keep your head high and shine bright like gold!',
      'Blessings on blessings for all our friends!',
    ],
    punchlines: [
      'Naija spirit no dey carry last, we bring the energy!',
      'Pure joy, sweet laughter, and plenty celebration!',
      'Lagos to Trii Plaza, full vibes confirmed!',
    ],
  },
  AU: {
    openings: [
      "G'day mate!",
      'How ya going!',
      "G'day cobber!",
      'Good on ya!',
      'Hey legend!',
      "G'day everyone!",
      'Howzit going!',
    ],
    vibes: [
      'Snags sizzling nicely on the sunny backyard barbie!',
      'Catching sweet morning waves at Bondi Beach!',
      'Kangaroo hopping across the golden red outback!',
      'Fresh flat white coffee hitting the spot just right!',
      'Sunscreen on, broad-brim hat, ready for the surf!',
      'Great Barrier Reef coral shining under the clear ocean!',
    ],
    closings: [
      'Trii Plaza is an absolute beauty today!',
      "No worries at all, mate, she'll be right!",
      'Ripper day to hang out and have a laugh!',
      'Cheers to great mates and sunny blue skies!',
      "Too easy, let's get straight into the fun!",
    ],
    punchlines: [
      'Fair dinkum, you guys are the best mates around!',
      'Sunshine, surf, and endless good times in the Plaza!',
      'Crikey, what a fantastic day to be alive and smiling!',
    ],
  },
};

export function generateInfiniteCatchphrase(
  regionCode: TriiRegionCode,
  seed = Date.now(),
  characterName?: string
): string {
  const pool = REGION_CATCHPHRASE_POOLS[regionCode] ?? REGION_CATCHPHRASE_POOLS.BD;
  const rng = createMulberry32(seed);

  const open = pick(pool.openings, rng);
  const vibe = pick(pool.vibes, rng);
  const close = pick(pool.closings, rng);
  const punchline = pick(pool.punchlines, rng);

  const pattern = Math.floor(rng() * 5);
  switch (pattern) {
    case 0:
      return `${open} ${vibe} ${close}`;
    case 1:
      return `${open} ${vibe}`;
    case 2:
      return characterName
        ? `${open} I'm ${characterName}, and ${vibe.toLowerCase()} ${close}`
        : `${open} ${vibe} ${close}`;
    case 3:
      return `${open} ${punchline}`;
    case 4:
    default:
      return `${vibe} ${close}`;
  }
}

export function createRandomTrii(seed = Date.now()): TriiCharacter {
  const rng = createMulberry32(seed);
  const genders: TriiGender[] = ['Female', 'Male', 'Non-Binary'];
  const gender = pick(genders, rng);
  const name = generateInfiniteName(seed ^ 0x9e3779b9, 'all');
  const regionCodes = Object.keys(TRII_REGIONS) as TriiRegionCode[];
  const regionCode = pick(regionCodes, rng);
  const hairSwatch = pick(HAIR_COLORS, rng);
  const skinSwatch = pick(SKIN_TONES.slice(0, 7), rng);
  const eyeSwatch = pick(EYE_COLORS, rng);
  const favSwatch = pick(FAVORITE_COLORS, rng);
  const glassesSwatch = pick(GLASSES_COLORS, rng);
  const mouthSwatch = pick(MOUTH_COLORS, rng);
  const earringSwatch = pick(EARRING_COLORS, rng);

  const allowFacialHair = gender !== 'Female' && rng() > 0.55;

  return {
    ...DEFAULT_NUSRAT,
    id: `trii-${Math.floor(rng() * 900000 + 100000)}`,
    name,
    gender,
    creator: 'NanoBinanas',
    regionCode,
    catchphrase: generateInfiniteCatchphrase(regionCode, seed ^ 0x85ebca6b, name),

    faceShape: pick(FACE_SHAPE_OPTIONS, rng),
    faceWidth: Number((0.92 + rng() * 0.16).toFixed(2)),
    faceJaw: Number((0.92 + rng() * 0.16).toFixed(2)),
    skinColor: skinSwatch.hex,
    blushEnabled: rng() > 0.45,
    frecklesEnabled: rng() > 0.72,
    beautyMarkEnabled: rng() > 0.75,
    dimplesEnabled: rng() > 0.7,
    facePaintDataUrl: null,

    hairStyle: pick(HAIR_STYLE_OPTIONS, rng),
    hairColor: hairSwatch.hex,
    hairFlip: rng() > 0.5,
    hairScale: Number((0.95 + rng() * 0.12).toFixed(2)),
    hairY: Math.round((rng() - 0.5) * 6),
    headwear: rng() > 0.72 ? pick(HEADWEAR_OPTIONS.slice(1), rng) : 'none',

    eyebrowStyle: pick(EYEBROW_STYLE_OPTIONS, rng),
    eyebrowColor: hairSwatch.hex,
    eyebrowScale: Number((0.9 + rng() * 0.2).toFixed(2)),
    eyebrowY: Math.round((rng() - 0.5) * 8),
    eyebrowSpacing: Math.round((rng() - 0.5) * 6),
    eyebrowTilt: Math.round((rng() - 0.5) * 14),

    eyeStyle: pick(EYE_STYLE_OPTIONS, rng),
    eyeColor: eyeSwatch.hex,
    eyeScale: Number((0.9 + rng() * 0.22).toFixed(2)),
    eyeY: Math.round((rng() - 0.5) * 8),
    eyeSpacing: Math.round((rng() - 0.5) * 6),
    eyeTilt: Math.round((rng() - 0.5) * 10),

    noseStyle: pick(NOSE_STYLE_OPTIONS, rng),
    noseScale: Number((0.88 + rng() * 0.24).toFixed(2)),
    noseY: Math.round((rng() - 0.5) * 8),

    mouthStyle: pick(MOUTH_STYLE_OPTIONS, rng),
    mouthColor: mouthSwatch.hex,
    mouthScale: Number((0.9 + rng() * 0.22).toFixed(2)),
    mouthWidth: Number((0.92 + rng() * 0.18).toFixed(2)),
    mouthY: Math.round((rng() - 0.5) * 8),

    earStyle: pick(EAR_STYLE_OPTIONS, rng),
    earScale: Number((0.92 + rng() * 0.18).toFixed(2)),
    earY: Math.round((rng() - 0.5) * 6),
    earrings: rng() > 0.55 ? pick(EARRING_OPTIONS.slice(1), rng) : 'none',
    earringsColor: earringSwatch.hex,

    facialHairStyle: allowFacialHair ? pick(FACIAL_HAIR_OPTIONS.slice(1), rng) : 'none',
    facialHairColor: hairSwatch.hex,
    facialHairScale: 1.0,
    facialHairY: 0,

    glassesStyle: rng() > 0.65 ? pick(GLASSES_OPTIONS.slice(1), rng) : 'none',
    glassesColor: glassesSwatch.hex,
    glassesScale: 1.0,
    glassesY: 0,

    outfitStyle: pick(OUTFIT_OPTIONS, rng),
    favoriteColorId: favSwatch.id,
    bodyHeight: Number((0.92 + rng() * 0.18).toFixed(2)),
    bodyBuild: Number((0.92 + rng() * 0.16).toFixed(2)),
    headScale: Number((0.95 + rng() * 0.1).toFixed(2)),
    showShirtFlag: rng() > 0.35,

    voice: createRandomVoice(gender, rng),
    rig: { ...DEFAULT_RIG },
    friendIds: [],
    relationshipStatus: 'single',
    isBaby: false,
    inNicu: false,
  };
}

export function createHistoryState(initial: TriiCharacter): TriiHistoryState {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory(
  history: TriiHistoryState,
  next: TriiCharacter,
  maxPast = 40
): TriiHistoryState {
  if (JSON.stringify(history.present) === JSON.stringify(next)) {
    return history;
  }
  const nextPast = [...history.past, history.present];
  if (nextPast.length > maxPast) {
    nextPast.shift();
  }
  return {
    past: nextPast,
    present: next,
    future: [],
  };
}

export function undoHistory(history: TriiHistoryState): TriiHistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoHistory(history: TriiHistoryState): TriiHistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  };
}

export function upsertPlazaRoster(
  roster: TriiCharacter[],
  character: TriiCharacter
): TriiCharacter[] {
  const idx = roster.findIndex((item) => item.id === character.id);
  const copy = { ...character };
  if (idx === -1) {
    return [copy, ...roster];
  }
  return roster.map((item, i) => (i === idx ? copy : item));
}

export function removeFromPlazaRoster(
  roster: TriiCharacter[],
  id: string
): TriiCharacter[] {
  return roster
    .filter((item) => item.id !== id)
    .map((item) => {
      let mod = item;
      if (mod.friendIds?.includes(id)) {
        mod = { ...mod, friendIds: mod.friendIds.filter((fid) => fid !== id) };
      }
      if (mod.spouseId === id) {
        mod = { ...mod, spouseId: undefined, relationshipStatus: 'single' };
      }
      if (mod.crushId === id) {
        mod = {
          ...mod,
          crushId: undefined,
          relationshipStatus: mod.relationshipStatus === 'dating' ? 'single' : mod.relationshipStatus,
        };
      }
      return mod;
    });
}

export function areMiiFriends(a: TriiCharacter, bId: string): boolean {
  return Array.isArray(a.friendIds) && a.friendIds.includes(bId);
}

export function linkMiiFriends(
  roster: TriiCharacter[],
  idA: string,
  idB: string
): { roster: TriiCharacter[]; newlyFriended: boolean } {
  if (!idA || !idB || idA === idB) {
    return { roster, newlyFriended: false };
  }
  const miiA = roster.find((m) => m.id === idA);
  const miiB = roster.find((m) => m.id === idB);
  if (!miiA || !miiB) {
    return { roster, newlyFriended: false };
  }
  const already = areMiiFriends(miiA, idB) && areMiiFriends(miiB, idA);
  const nextRoster = roster.map((m) => {
    if (m.id === idA) {
      const ids = Array.isArray(m.friendIds) ? m.friendIds : [];
      return ids.includes(idB) ? m : { ...m, friendIds: [...ids, idB] };
    }
    if (m.id === idB) {
      const ids = Array.isArray(m.friendIds) ? m.friendIds : [];
      return ids.includes(idA) ? m : { ...m, friendIds: [...ids, idA] };
    }
    return m;
  });
  return { roster: nextRoster, newlyFriended: !already };
}

export function createRandomVoice(
  gender?: TriiGender,
  rng: () => number = Math.random
): TriiVoiceSettings {
  let pitch = 1.0;
  if (gender === 'Male') {
    pitch = Number((0.68 + rng() * 0.44).toFixed(2)); // 0.68 .. 1.12
  } else if (gender === 'Female') {
    pitch = Number((1.06 + rng() * 0.54).toFixed(2)); // 1.06 .. 1.60
  } else {
    pitch = Number((0.78 + rng() * 0.72).toFixed(2)); // 0.78 .. 1.50
  }
  const speed = Number((0.74 + rng() * 0.66).toFixed(2)); // 0.74 .. 1.40
  const warmth = Number((0.76 + rng() * 0.52).toFixed(2)); // 0.76 .. 1.28
  const vibrato = Number((rng() * 0.82).toFixed(2)); // 0.0 .. 0.82
  return { pitch, speed, warmth, vibrato };
}

export function createBabyMii(
  parentA: TriiCharacter,
  parentB: TriiCharacter,
  customName?: string,
  seed = Date.now()
): TriiCharacter {
  const rng = createMulberry32(seed);
  const babyGenders: TriiGender[] = ['Female', 'Male', 'Non-Binary'];
  const gender = pick(babyGenders, rng);
  const babyName = customName?.trim() || `${parentA.name.slice(0, 3)}${parentB.name.slice(-2)} Jr.`;
  const skinColor = rng() > 0.5 ? parentA.skinColor : parentB.skinColor;
  const hairColor = rng() > 0.5 ? parentA.hairColor : parentB.hairColor;
  const eyeColor = rng() > 0.5 ? parentA.eyeColor : parentB.eyeColor;
  const favColor = rng() > 0.5 ? parentA.favoriteColorId : parentB.favoriteColorId;
  const regionCode = rng() > 0.5 ? parentA.regionCode : parentB.regionCode;

  return {
    ...DEFAULT_NUSRAT,
    id: `trii-baby-${Math.floor(rng() * 900000 + 100000)}`,
    name: babyName,
    gender,
    creator: `${parentA.name} & ${parentB.name}`,
    regionCode,
    catchphrase: 'Goo goo gaga! 🍼👶',

    faceShape: 'round',
    faceWidth: 1.05,
    faceJaw: 0.95,
    skinColor,
    blushEnabled: true,
    frecklesEnabled: rng() > 0.65,
    beautyMarkEnabled: false,
    dimplesEnabled: true,
    facePaintDataUrl: null,

    hairStyle: pick(['short-crop', 'top-bun', 'buzz-fade', 'twin-buns', 'bob-cut'] as const, rng),
    hairColor,
    hairFlip: false,
    hairScale: 0.95,
    hairY: 0,
    headwear: rng() > 0.6 ? 'beanie' : 'none',

    eyebrowStyle: 'soft-rounded',
    eyebrowColor: hairColor,
    eyebrowScale: 0.9,
    eyebrowY: 0,
    eyebrowSpacing: 0,
    eyebrowTilt: 0,

    eyeStyle: pick(['sparkly-lashes', 'cheerful-arc', 'round-curious', 'starry-anime'] as const, rng),
    eyeColor,
    eyeScale: 1.18,
    eyeY: 0,
    eyeSpacing: 1,
    eyeTilt: 0,

    noseStyle: 'small-dot',
    noseScale: 0.85,
    noseY: 0,

    mouthStyle: pick(['open-smile', 'gentle-grin', 'sweet-pout', 'cat-smile'] as const, rng),
    mouthColor: '#F472B6',
    mouthScale: 0.95,
    mouthWidth: 0.9,
    mouthY: 0,

    earStyle: 'compact-tuck',
    earScale: 0.88,
    earY: 0,
    earrings: 'none',
    earringsColor: '#E2E8F0',

    facialHairStyle: 'none',
    facialHairColor: hairColor,
    facialHairScale: 1.0,
    facialHairY: 0,

    glassesStyle: 'none',
    glassesColor: '#0F172A',
    glassesScale: 1.0,
    glassesY: 0,

    outfitStyle: 'tunic-kurta',
    favoriteColorId: favColor,
    bodyHeight: 0.85,
    bodyBuild: 0.85,
    headScale: 1.14,
    showShirtFlag: false,

    voice: {
      pitch: 1.58,
      speed: 1.25,
      warmth: 1.2,
      vibrato: 0.15,
    },
    rig: { ...DEFAULT_RIG, hipY: -6 },
    friendIds: [parentA.id, parentB.id],

    // Tomodachi Life NICU & Family fields
    relationshipStatus: 'single',
    isBaby: true,
    inNicu: true,
    parentIds: [parentA.id, parentB.id],
    babyBirthDate: new Date().toLocaleDateString(),
    houseNumber: parentA.houseNumber ?? parentB.houseNumber ?? 1,
  };
}

export function confessLove(
  roster: TriiCharacter[],
  fromId: string,
  toId: string
): { roster: TriiCharacter[]; success: boolean; message: string } {
  const fromMii = roster.find((m) => m.id === fromId);
  const toMii = roster.find((m) => m.id === toId);
  if (!fromMii || !toMii || fromId === toId) {
    return { roster, success: false, message: 'Invalid confession targets.' };
  }
  if (fromMii.relationshipStatus === 'married' || toMii.relationshipStatus === 'married') {
    return { roster, success: false, message: 'One of the Miis is already happily married!' };
  }

  const nextRoster = roster.map((m) => {
    if (m.id === fromId) {
      const friends = Array.isArray(m.friendIds) ? m.friendIds : [];
      return {
        ...m,
        crushId: toId,
        relationshipStatus: 'dating' as const,
        friendIds: friends.includes(toId) ? friends : [...friends, toId],
      };
    }
    if (m.id === toId) {
      const friends = Array.isArray(m.friendIds) ? m.friendIds : [];
      return {
        ...m,
        crushId: fromId,
        relationshipStatus: 'dating' as const,
        friendIds: friends.includes(fromId) ? friends : [...friends, fromId],
      };
    }
    return m;
  });

  return {
    roster: nextRoster,
    success: true,
    message: `${fromMii.name} confessed feelings to ${toMii.name}! They are now Sweethearts! 💖`,
  };
}

export function marryMiis(
  roster: TriiCharacter[],
  idA: string,
  idB: string
): { roster: TriiCharacter[]; success: boolean; message: string } {
  const miiA = roster.find((m) => m.id === idA);
  const miiB = roster.find((m) => m.id === idB);
  if (!miiA || !miiB || idA === idB) {
    return { roster, success: false, message: 'Invalid wedding couple.' };
  }

  const assignedHouse = miiA.houseNumber ?? miiB.houseNumber ?? Math.floor(Math.random() * 8) + 1;

  const nextRoster = roster.map((m) => {
    if (m.id === idA) {
      const friends = Array.isArray(m.friendIds) ? m.friendIds : [];
      return {
        ...m,
        spouseId: idB,
        crushId: idB,
        relationshipStatus: 'married' as const,
        houseNumber: assignedHouse,
        friendIds: friends.includes(idB) ? friends : [...friends, idB],
      };
    }
    if (m.id === idB) {
      const friends = Array.isArray(m.friendIds) ? m.friendIds : [];
      return {
        ...m,
        spouseId: idA,
        crushId: idA,
        relationshipStatus: 'married' as const,
        houseNumber: assignedHouse,
        friendIds: friends.includes(idA) ? friends : [...friends, idA],
      };
    }
    return m;
  });

  return {
    roster: nextRoster,
    success: true,
    message: `Wedding bells! 🔔💍 ${miiA.name} and ${miiB.name} are officially married!`,
  };
}

export function dischargeBabyFromNicu(roster: TriiCharacter[], babyId: string): TriiCharacter[] {
  return roster.map((m) => (m.id === babyId ? { ...m, inNicu: false } : m));
}

export function assignPlazaHouses(roster: TriiCharacter[]): TriiCharacter[] {
  const houseThemes = ['cozy-wood', 'pastel-brick', 'modern-white', 'sunny-cottage'];
  let nextHouse = 1;
  const houseMap = new Map<string, { num: number; theme: string }>();

  // 1. Respect pre-existing house numbers
  for (const m of roster) {
    if (m.houseNumber && !houseMap.has(m.id)) {
      const theme = m.houseTheme ?? houseThemes[(m.houseNumber - 1) % houseThemes.length];
      houseMap.set(m.id, { num: m.houseNumber, theme });
      if (m.spouseId) houseMap.set(m.spouseId, { num: m.houseNumber, theme });
      if (m.houseNumber >= nextHouse) nextHouse = m.houseNumber + 1;
    }
  }

  // 2. Assign unassigned residents, pairing married couples and babies
  for (const m of roster) {
    if (houseMap.has(m.id)) continue;

    if (m.isBaby && m.parentIds) {
      const pId = m.parentIds.find((id) => houseMap.has(id));
      if (pId) {
        const parentHouse = houseMap.get(pId)!;
        houseMap.set(m.id, parentHouse);
        continue;
      }
    }

    if (m.spouseId && houseMap.has(m.spouseId)) {
      houseMap.set(m.id, houseMap.get(m.spouseId)!);
      continue;
    }

    const assignedNum = nextHouse++;
    const theme = houseThemes[(assignedNum - 1) % houseThemes.length];
    houseMap.set(m.id, { num: assignedNum, theme });
    if (m.spouseId) {
      houseMap.set(m.spouseId, { num: assignedNum, theme });
    }
  }

  return roster.map((m) => {
    const info = houseMap.get(m.id) ?? { num: 1, theme: 'cozy-wood' };
    return {
      ...m,
      houseNumber: info.num,
      houseTheme: info.theme,
    };
  });
}

export function getSkinShade(hex: string): string {
  const match = SKIN_TONES.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.shadeHex : '#A66539';
}

export function getHairShade(hex: string): string {
  const match = HAIR_COLORS.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.shadeHex : '#151314';
}

export function getFavoriteColorSwatch(id: string) {
  return FAVORITE_COLORS.find((c) => c.id === id) ?? FAVORITE_COLORS[0];
}

export function getReactionGreeting(character: TriiCharacter): string {
  const custom = character.catchphrase.trim();
  if (custom.length > 0) return custom;
  const region = TRII_REGIONS[character.regionCode] ?? TRII_REGIONS.BD;
  return `Hi! I'm ${character.name} from ${region.name}!`;
}

export function getPlazaSpeechSpec(
  character: TriiCharacter,
  fallbackVoice: TriiVoiceSettings = DEFAULT_VOICE,
  customText?: string
): { text: string; voice: TriiVoiceSettings } {
  const trimmed = customText?.trim();
  const text = trimmed && trimmed.length > 0 ? trimmed : getReactionGreeting(character);
  const v = character.voice ?? fallbackVoice;
  return {
    text,
    voice: {
      pitch: clampNumber(v.pitch ?? fallbackVoice.pitch, 0.65, 1.65),
      speed: clampNumber(v.speed ?? fallbackVoice.speed, 0.7, 1.5),
      warmth: clampNumber(v.warmth ?? fallbackVoice.warmth, 0.75, 1.3),
      vibrato: clampNumber(v.vibrato ?? fallbackVoice.vibrato, 0, 1),
    },
  };
}

export function serializeTrii(character: TriiCharacter): string {
  return JSON.stringify(character);
}

export function deserializeTrii(raw: string): TriiCharacter | null {
  try {
    const parsed = JSON.parse(raw) as Partial<TriiCharacter>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.name !== 'string' || typeof parsed.id !== 'string') {
      return null;
    }
    return {
      ...DEFAULT_NUSRAT,
      ...parsed,
      facePaintDataUrl: typeof parsed.facePaintDataUrl === 'string' ? parsed.facePaintDataUrl : null,
      faceWidth: clampNumber(parsed.faceWidth ?? DEFAULT_NUSRAT.faceWidth, 0.85, 1.15),
      faceJaw: clampNumber(parsed.faceJaw ?? DEFAULT_NUSRAT.faceJaw, 0.85, 1.15),
      hairScale: clampNumber(parsed.hairScale ?? DEFAULT_NUSRAT.hairScale, 0.9, 1.15),
      hairY: clampNumber(parsed.hairY ?? DEFAULT_NUSRAT.hairY, -8, 8),
      eyebrowScale: clampNumber(parsed.eyebrowScale ?? DEFAULT_NUSRAT.eyebrowScale, 0.75, 1.3),
      eyebrowY: clampNumber(parsed.eyebrowY ?? DEFAULT_NUSRAT.eyebrowY, -12, 12),
      eyebrowSpacing: clampNumber(parsed.eyebrowSpacing ?? DEFAULT_NUSRAT.eyebrowSpacing, -8, 10),
      eyebrowTilt: clampNumber(parsed.eyebrowTilt ?? DEFAULT_NUSRAT.eyebrowTilt, -20, 20),
      eyeScale: clampNumber(parsed.eyeScale ?? DEFAULT_NUSRAT.eyeScale, 0.78, 1.28),
      eyeY: clampNumber(parsed.eyeY ?? DEFAULT_NUSRAT.eyeY, -12, 12),
      eyeSpacing: clampNumber(parsed.eyeSpacing ?? DEFAULT_NUSRAT.eyeSpacing, -8, 10),
      eyeTilt: clampNumber(parsed.eyeTilt ?? DEFAULT_NUSRAT.eyeTilt, -16, 16),
      noseScale: clampNumber(parsed.noseScale ?? DEFAULT_NUSRAT.noseScale, 0.75, 1.35),
      noseY: clampNumber(parsed.noseY ?? DEFAULT_NUSRAT.noseY, -10, 12),
      mouthScale: clampNumber(parsed.mouthScale ?? DEFAULT_NUSRAT.mouthScale, 0.75, 1.35),
      mouthWidth: clampNumber(parsed.mouthWidth ?? DEFAULT_NUSRAT.mouthWidth, 0.8, 1.25),
      mouthY: clampNumber(parsed.mouthY ?? DEFAULT_NUSRAT.mouthY, -10, 12),
      earScale: clampNumber(parsed.earScale ?? DEFAULT_NUSRAT.earScale, 0.75, 1.35),
      earY: clampNumber(parsed.earY ?? DEFAULT_NUSRAT.earY, -10, 10),
      earringsColor: typeof parsed.earringsColor === 'string' ? parsed.earringsColor : DEFAULT_NUSRAT.earringsColor,
      facialHairScale: clampNumber(parsed.facialHairScale ?? DEFAULT_NUSRAT.facialHairScale, 0.8, 1.25),
      facialHairY: clampNumber(parsed.facialHairY ?? DEFAULT_NUSRAT.facialHairY, -8, 10),
      glassesScale: clampNumber(parsed.glassesScale ?? DEFAULT_NUSRAT.glassesScale, 0.85, 1.2),
      glassesY: clampNumber(parsed.glassesY ?? DEFAULT_NUSRAT.glassesY, -10, 10),
      bodyHeight: clampNumber(parsed.bodyHeight ?? DEFAULT_NUSRAT.bodyHeight, 0.85, 1.18),
      bodyBuild: clampNumber(parsed.bodyBuild ?? DEFAULT_NUSRAT.bodyBuild, 0.82, 1.22),
      headScale: clampNumber(parsed.headScale ?? DEFAULT_NUSRAT.headScale, 0.88, 1.12),
      voice: {
        pitch: clampNumber(parsed.voice?.pitch ?? DEFAULT_VOICE.pitch, 0.65, 1.65),
        speed: clampNumber(parsed.voice?.speed ?? DEFAULT_VOICE.speed, 0.7, 1.5),
        warmth: clampNumber(parsed.voice?.warmth ?? DEFAULT_VOICE.warmth, 0.75, 1.3),
        vibrato: clampNumber(parsed.voice?.vibrato ?? DEFAULT_VOICE.vibrato, 0, 1),
      },
      rig: clampBoneRig(parsed.rig),
      friendIds: Array.isArray(parsed.friendIds)
        ? parsed.friendIds.filter((fid): fid is string => typeof fid === 'string' && fid !== parsed.id)
        : [],
    };
  } catch {
    return null;
  }
}

export function getCategorySliders(
  category: TriiCategoryId,
  character: TriiCharacter
): TriiSliderSpec[] {
  switch (category) {
    case 'faceShape':
      return [
        {
          id: 'faceWidth',
          label: 'Face Width',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
        {
          id: 'faceJaw',
          label: 'Chin & Jaw',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceJaw,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'headScale',
          label: 'Head Size',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'chibi',
          rightIcon: 'tall',
        },
      ];
    case 'hair':
      return [
        {
          id: 'hairScale',
          label: 'Hair Volume',
          min: 0.9,
          max: 1.15,
          step: 0.01,
          value: character.hairScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'hairY',
          label: 'Hair Height',
          min: -8,
          max: 8,
          step: 1,
          value: character.hairY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'headScale',
          label: 'Head Size',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'eyebrows':
      return [
        {
          id: 'eyebrowScale',
          label: 'Brow Size',
          min: 0.75,
          max: 1.3,
          step: 0.02,
          value: character.eyebrowScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'eyebrowY',
          label: 'Vertical',
          min: -12,
          max: 12,
          step: 1,
          value: character.eyebrowY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyebrowTilt',
          label: 'Brow Angle',
          min: -20,
          max: 20,
          step: 1,
          value: character.eyebrowTilt,
          leftIcon: 'tilt-down',
          rightIcon: 'tilt-up',
        },
      ];
    case 'eyes':
      return [
        {
          id: 'eyeScale',
          label: 'Eye Size',
          min: 0.78,
          max: 1.28,
          step: 0.02,
          value: character.eyeScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'eyeY',
          label: 'Vertical',
          min: -12,
          max: 12,
          step: 1,
          value: character.eyeY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyeSpacing',
          label: 'Spacing',
          min: -8,
          max: 10,
          step: 1,
          value: character.eyeSpacing,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'nose':
      return [
        {
          id: 'noseScale',
          label: 'Nose Size',
          min: 0.75,
          max: 1.35,
          step: 0.02,
          value: character.noseScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'noseY',
          label: 'Vertical',
          min: -10,
          max: 12,
          step: 1,
          value: character.noseY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'faceWidth',
          label: 'Face Width',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'mouth':
      return [
        {
          id: 'mouthScale',
          label: 'Mouth Size',
          min: 0.75,
          max: 1.35,
          step: 0.02,
          value: character.mouthScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'mouthY',
          label: 'Vertical',
          min: -10,
          max: 12,
          step: 1,
          value: character.mouthY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'mouthWidth',
          label: 'Mouth Width',
          min: 0.8,
          max: 1.25,
          step: 0.02,
          value: character.mouthWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'ear':
      return [
        {
          id: 'earScale',
          label: 'Ear Size',
          min: 0.75,
          max: 1.35,
          step: 0.02,
          value: character.earScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'earY',
          label: 'Ear Height',
          min: -10,
          max: 10,
          step: 1,
          value: character.earY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'faceWidth',
          label: 'Head Width',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'facialHair':
      return [
        {
          id: 'facialHairScale',
          label: 'Beard Size',
          min: 0.8,
          max: 1.25,
          step: 0.02,
          value: character.facialHairScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'facialHairY',
          label: 'Vertical',
          min: -8,
          max: 10,
          step: 1,
          value: character.facialHairY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'faceJaw',
          label: 'Chin & Jaw',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceJaw,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'glasses':
      return [
        {
          id: 'glassesScale',
          label: 'Frame Size',
          min: 0.85,
          max: 1.2,
          step: 0.02,
          value: character.glassesScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'glassesY',
          label: 'Vertical',
          min: -10,
          max: 10,
          step: 1,
          value: character.glassesY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyeSpacing',
          label: 'Eye Spacing',
          min: -8,
          max: 10,
          step: 1,
          value: character.eyeSpacing,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'facePaint':
    case 'body':
    case 'rigging':
    case 'favoriteColor':
    case 'profile':
      return [
        {
          id: 'bodyHeight',
          label: 'Height',
          min: 0.85,
          max: 1.18,
          step: 0.01,
          value: character.bodyHeight,
          leftIcon: 'chibi',
          rightIcon: 'tall',
        },
        {
          id: 'bodyBuild',
          label: 'Build',
          min: 0.82,
          max: 1.22,
          step: 0.01,
          value: character.bodyBuild,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
        {
          id: 'headScale',
          label: 'Head Scale',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
      ];
  }
}
