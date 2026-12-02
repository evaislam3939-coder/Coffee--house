export type MenuCategory =
  | 'Hot Beverages'
  | 'Cold Beverages'
  | 'Refreshments'
  | 'Special Combos'
  | 'Quick Bites'
  | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  servingNote: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  neighborhood: string;
  initials: string;
  rating: number;
  quote: string;
}

export interface GalleryFrame {
  id: string;
  label: string;
  title: string;
  caption: string;
  detail: string;
  image: string;
  alt: string;
}

const BASE = import.meta.env.BASE_URL;

export const IMAGES = {
  heroEspresso: `${BASE}src/assets/images/hero_espresso_cup_1796214829474.jpg`,
  aboutBarista: `${BASE}src/assets/images/about_barista_pour_1796214831203.jpg`,
  menuHotCappuccino: `${BASE}src/assets/images/menu_hot_cappuccino_1796214831066.jpg`,
  menuIcedColdBrew: `${BASE}src/assets/images/menu_iced_coldbrew_1796214831802.jpg`,
  menuArtisanPastry: `${BASE}src/assets/images/menu_artisan_pastry_1796214831321.jpg`,
  galleryCafeInterior: `${BASE}src/assets/images/gallery_cafe_interior_1796214832489.jpg`,
  menuPourOverCarafe: `${BASE}src/assets/images/menu_pourover_carafe_1796215530296.jpg`,
  menuIcedMapleLatte: `${BASE}src/assets/images/menu_iced_maple_latte_1796215529841.jpg`,
  menuHibiscusSpritz: `${BASE}src/assets/images/menu_hibiscus_spritz_1796215528984.jpg`,
  menuYuzuMatcha: `${BASE}src/assets/images/menu_yuzu_matcha_1796215530861.jpg`,
  menuBriocheFries: `${BASE}src/assets/images/menu_brioche_fries_1796215531245.jpg`,
  menuTiramisuDessert: `${BASE}src/assets/images/menu_tiramisu_dessert_1796215531263.jpg`,
  menuSpanishIcedLatte: `${BASE}src/assets/images/menu_spanish_iced_latte_1796215797425.jpg`,
  menuPeachMintTea: `${BASE}src/assets/images/menu_peach_mint_tea_1796215799208.jpg`,
  menuAfternoonTeaSet: `${BASE}src/assets/images/menu_afternoon_tea_set_1796215798866.jpg`,
  menuAvocadoSourdough: `${BASE}src/assets/images/menu_avocado_sourdough_1796215799605.jpg`,
  menuChickenPanini: `${BASE}src/assets/images/menu_chicken_panini_1796215799728.jpg`,
  menuBasqueCheesecake: `${BASE}src/assets/images/menu_basque_cheesecake_1796215800558.jpg`,
} as const;

export const SITE_LINKS = {
  websiteUrl: 'https://ais-pre-pzsfikixljuc7kipkgvyqh-881014649416.asia-northeast1.run.app',
  githubUrl: import.meta.env.VITE_GITHUB_URL || 'https://github.com/new?name=coffee-house',
  downloadZipPath: '/coffee-house-website.zip',
  downloadZipUrl:
    'https://ais-pre-pzsfikixljuc7kipkgvyqh-881014649416.asia-northeast1.run.app/coffee-house-website.zip',
} as const;

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}

export const MENU_CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Hot Beverages',
  'Cold Beverages',
  'Refreshments',
  'Special Combos',
  'Quick Bites',
  'Desserts',
];

export const FEATURED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'velvet-tulip-cappuccino',
    name: 'Velvet Tulip Cappuccino',
    category: 'Hot Beverages',
    description:
      'Double ristretto of Ethiopian Yirgacheffe finished with micro-steamed whole milk and raw cacao dusting.',
    price: 340,
    servingNote: 'Hot · 8 oz Ceramic',
    image: IMAGES.menuHotCappuccino,
    imageAlt: 'Ceramic cappuccino cup with crisp tulip latte art on dark slate',
    featured: true,
  },
  {
    id: 'oat-cream-cold-brew',
    name: 'Oat Cream Cold Brew',
    category: 'Cold Beverages',
    description:
      '18-hour slow-steeped Colombian single-origin cold brew poured over crystal ice with vanilla oat cream.',
    price: 390,
    servingNote: 'Iced · 16 oz Glass',
    image: IMAGES.menuIcedColdBrew,
    imageAlt: 'Tall fluted glass of iced cold brew coffee swirled with oat cream',
    featured: true,
  },
  {
    id: 'croissant-espresso-tart',
    name: 'Croissant & Espresso Tart',
    category: 'Special Combos',
    description:
      'Flaky French-butter laminated croissant paired with a slice of 70% dark chocolate espresso ganache tart.',
    price: 650,
    servingNote: 'Bakery Pair · Served Warm',
    image: IMAGES.menuArtisanPastry,
    imageAlt: 'Flaky butter croissant and dark chocolate espresso tart on stoneware',
    featured: true,
  },
];

export const FULL_MENU_ITEMS: MenuItem[] = [
  ...FEATURED_MENU_ITEMS,
  {
    id: 'single-origin-pourover',
    name: 'V60 Single-Origin Pour Over',
    category: 'Hot Beverages',
    description:
      'Hand-poured washed Kenyan AA lot featuring bright bergamot, roasted almond, and stone fruit notes.',
    price: 380,
    servingNote: 'Hot · 10 oz Carafe',
    image: IMAGES.menuPourOverCarafe,
    imageAlt: 'Glass V60 pour-over carafe beside ceramic tasting cup on dark slate',
  },
  {
    id: 'house-double-cortado',
    name: 'House Double Cortado',
    category: 'Hot Beverages',
    description:
      'Equal parts rich signature double espresso and velvety steamed milk with toasted hazelnut crema.',
    price: 310,
    servingNote: 'Hot · 5 oz Ceramic',
    image: IMAGES.heroEspresso,
    imageAlt: 'Steaming black ceramic cup of double espresso surrounded by roasted beans',
  },
  {
    id: 'iced-maple-latte',
    name: 'Iced Maple Espresso Latte',
    category: 'Cold Beverages',
    description:
      'Chilled double espresso shaken with pure maple syrup and velvety chilled milk over crystal ice.',
    price: 410,
    servingNote: 'Iced · 16 oz Glass',
    image: IMAGES.menuIcedMapleLatte,
    imageAlt: 'Layered iced espresso latte with maple swirl in heavy glass',
  },
  {
    id: 'spanish-condensed-latte',
    name: 'Spanish Condensed Iced Latte',
    category: 'Cold Beverages',
    description:
      'Bold espresso pulled directly over chilled milk, ice, and lightly caramelized condensed cream.',
    price: 430,
    servingNote: 'Iced · 14 oz Glass',
    image: IMAGES.menuSpanishIcedLatte,
    imageAlt: 'Chilled Spanish iced latte in a ridged glass with espresso swirl',
  },
  {
    id: 'hibiscus-citrus-spritz',
    name: 'Hibiscus Citrus Spritz',
    category: 'Refreshments',
    description:
      'Chilled steeped hibiscus blossom tea bright with blood orange peel and sparkling mineral water.',
    price: 290,
    servingNote: 'Chilled · Caffeine-Free',
    image: IMAGES.menuHibiscusSpritz,
    imageAlt: 'Ruby-red iced hibiscus citrus spritz with blood orange garnish',
  },
  {
    id: 'iced-yuzu-matcha',
    name: 'Ceremonial Yuzu Matcha Tonic',
    category: 'Refreshments',
    description:
      'First-harvest Uji matcha whisked to order over artisanal tonic water and bright yuzu zest.',
    price: 440,
    servingNote: 'Iced · 12 oz Glass',
    image: IMAGES.menuYuzuMatcha,
    imageAlt: 'Layered green iced matcha tonic with citrus peel garnish on slate',
  },
  {
    id: 'peach-mint-iced-tea',
    name: 'Chilled Peach & Mint Iced Tea',
    category: 'Refreshments',
    description:
      'Sylhet black tea cold-brewed with ripe orchard peach puree and crushed garden mint leaves.',
    price: 310,
    servingNote: 'Chilled · 16 oz Glass',
    image: IMAGES.menuPeachMintTea,
    imageAlt: 'Golden amber iced peach and fresh mint tea with sliced peach',
  },
  {
    id: 'morning-roast-combo',
    name: 'Roaster’s Morning Combo',
    category: 'Special Combos',
    description:
      'Any signature espresso or latte served alongside a freshly baked morning pastry from our oven.',
    price: 580,
    servingNote: 'Combo · Daily Until Noon',
    image: IMAGES.aboutBarista,
    imageAlt: 'Barista pouring fresh rosetta latte at the Coffee House espresso bar',
  },
  {
    id: 'afternoon-brew-pastry-set',
    name: 'Afternoon Brew & Financier Set',
    category: 'Special Combos',
    description:
      'Warm ceramic flat white served with our toasted pistachio and browned-butter almond financier.',
    price: 780,
    servingNote: 'Combo · Served All Day',
    image: IMAGES.menuAfternoonTeaSet,
    imageAlt: 'Flat white latte paired with pistachio almond financier on walnut board',
  },
  {
    id: 'brioche-melt-fries',
    name: 'Savory Brioche Melt & Herb Fries',
    category: 'Quick Bites',
    description:
      'Toasted brioche sandwich with aged cheddar, caramelized shallots, and rosemary sea-salt herb fries.',
    price: 720,
    servingNote: 'Kitchen · Made to Order',
    image: IMAGES.menuBriocheFries,
    imageAlt: 'Toasted brioche cheese melt sandwich with rosemary herb fries on stoneware',
  },
  {
    id: 'avocado-ricotta-sourdough',
    name: 'Avocado & Herb Ricotta Sourdough',
    category: 'Quick Bites',
    description:
      'Charred country sourdough topped with whipped lemon ricotta, ripe avocado, chili flakes, and greens.',
    price: 560,
    servingNote: 'Kitchen · Vegetarian',
    image: IMAGES.menuAvocadoSourdough,
    imageAlt: 'Sourdough toast topped with whipped ricotta, sliced avocado, and microgreens',
  },
  {
    id: 'herb-chicken-panini',
    name: 'Grilled Herb Chicken Panini',
    category: 'Quick Bites',
    description:
      'Pressed sourdough panini layered with herb-marinated chicken, melted mozzarella, and basil pesto.',
    price: 640,
    servingNote: 'Kitchen · Served Hot',
    image: IMAGES.menuChickenPanini,
    imageAlt: 'Pressed herb-grilled chicken and melted mozzarella sourdough panini',
  },
  {
    id: 'espresso-mascarpone-tiramisu',
    name: 'House Espresso Tiramisu',
    category: 'Desserts',
    description:
      'Ladyfingers soaked in freshly pulled house espresso layered with whipped mascarpone and dark cocoa.',
    price: 480,
    servingNote: 'Chilled · House Recipe',
    image: IMAGES.menuTiramisuDessert,
    imageAlt: 'Square slice of espresso tiramisu dusted with cocoa on black plate',
  },
  {
    id: 'basque-espresso-cheesecake',
    name: 'Burnt Basque Espresso Cheesecake',
    category: 'Desserts',
    description:
      'Velvety caramelized crust cheesecake infused with single-origin espresso and a pinch of sea salt.',
    price: 520,
    servingNote: 'Chilled · Limited Daily Batch',
    image: IMAGES.menuBasqueCheesecake,
    imageAlt: 'Creamy slice of burnt Basque espresso cheesecake on matte black plate',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'sarah-rahman',
    name: 'Nadia Rahman',
    role: 'Principal Architect',
    neighborhood: 'Banani',
    initials: 'NR',
    rating: 5,
    quote:
      'Loved the French roast and the calm morning light on Road 11. Balanced flavor, crisp crema, and zero rush—I bring my sketchbooks here every week.',
  },
  {
    id: 'tanvir-ahmed',
    name: 'Tanvir Ahmed',
    role: 'Product Designer',
    neighborhood: 'Gulshan',
    initials: 'TA',
    rating: 5,
    quote:
      'Great espresso blend with a smooth, lingering chocolate finish. The Oat Cream Cold Brew is consistently the best iced pour in Dhaka.',
  },
  {
    id: 'farhan-chowdhury',
    name: 'Farhan Chowdhury',
    role: 'Editorial Author',
    neighborhood: 'Dhanmondi',
    initials: 'FC',
    rating: 5,
    quote:
      'The V60 single-origin pour-over tastes extraordinarily clean. Fresh aroma every visit and warm, knowledgeable baristas behind the bar.',
  },
  {
    id: 'samira-kabir',
    name: 'Samira Kabir',
    role: 'Pastry Chef',
    neighborhood: 'Baridhara',
    initials: 'SK',
    rating: 5,
    quote:
      'Rare to find a café in Dhaka whose pastries match the rigor of its espresso. Their butter croissant and dark chocolate tart are exceptional.',
  },
  {
    id: 'rafiq-islam',
    name: 'Rafiq Islam',
    role: 'Portrait Photographer',
    neighborhood: 'Uttara',
    initials: 'RI',
    rating: 5,
    quote:
      'Warm oak tables, soft brass lighting, and zero pretension. Ordering pickup on busy shoot mornings saves me fifteen minutes every week.',
  },
  {
    id: 'mehnaz-karim',
    name: 'Mehnaz Karim',
    role: 'Creative Director',
    neighborhood: 'Bashundhara',
    initials: 'MK',
    rating: 5,
    quote:
      'The Spanish Condensed Iced Latte and Basque Cheesecake have become our Friday studio ritual. Service stays attentive even during evening rush.',
  },
  {
    id: 'arafat-hossain',
    name: 'Arafat Hossain',
    role: 'Software Lead',
    neighborhood: 'Mirpur',
    initials: 'AH',
    rating: 5,
    quote:
      'Reliable Wi-Fi, calm acoustic ceilings, and honestly brewed filter coffee without burnt bitterness. Easily my favorite workspace in Banani.',
  },
  {
    id: 'tanjina-sultana',
    name: 'Tanjina Sultana',
    role: 'Food Stylist',
    neighborhood: 'Mohammadpur',
    initials: 'TS',
    rating: 5,
    quote:
      'From the herb chicken panini to the yuzu matcha tonic, everything arrives freshly plated and balanced in flavor rather than overly sweet.',
  },
];

export const GALLERY_FRAMES: GalleryFrame[] = [
  {
    id: 'lounge',
    label: '01. The Main Lounge',
    title: 'Morning Light & Warm Oak Tables',
    caption:
      'Designed for unhurried mornings, quiet reading, and neighborhood conversations beneath brass pendant lamps in Banani.',
    detail: '28 Seats · Acoustic Timber Ceiling · Complimentary Pour Water',
    image: IMAGES.galleryCafeInterior,
    alt: 'Specialty coffee house lounge with oak tables, stone espresso bar, and warm lighting',
  },
  {
    id: 'barista',
    label: '02. Espresso Bar',
    title: 'Hand-Poured Microfoam Craft',
    caption:
      'Every double shot is dialed in each morning for sweetness and body before steaming fresh dairy or oat milk.',
    detail: '9-Bar Extraction · 201°F Group Head · Single-Origin Rotation',
    image: IMAGES.aboutBarista,
    alt: 'Barista pouring steamed milk rosetta into ceramic latte cup at wooden bar',
  },
  {
    id: 'pourover',
    label: '03. Pour-Over Station',
    title: 'Calibrated V60 Filter Brewing',
    caption:
      'Washed and natural African lots brewed slowly by hand in glass carafes to showcase floral aromatics.',
    detail: '1:16 Brew Ratio · 94°C Mineral Water · Served at Table',
    image: IMAGES.menuPourOverCarafe,
    alt: 'Glass V60 pour-over carafe beside ceramic tasting cup on slate',
  },
  {
    id: 'coldbrew',
    label: '04. Cold Extraction',
    title: '18-Hour Slow-Steeped Cold Brew',
    caption:
      'Coarsely ground washed Colombian beans steeped cold overnight for velvet chocolate notes and clean finish.',
    detail: '18h Immersion · Filtered Spring Water · Small Glass Batches',
    image: IMAGES.menuIcedColdBrew,
    alt: 'Tall glass of cold brew coffee with ice and cream swirl on roasted timber',
  },
  {
    id: 'bakery',
    label: '05. Morning Bakery',
    title: 'Small-Batch Viennoiserie & Tarts',
    caption:
      'Laminated pastries and espresso ganache tarts pulled from our deck oven before doors open at eight.',
    detail: 'Cultured French Butter · 70% Single-Origin Cacao · Baked Daily',
    image: IMAGES.menuArtisanPastry,
    alt: 'Golden butter croissant and dark chocolate espresso tart plated on stoneware',
  },
  {
    id: 'kitchen',
    label: '06. Savory Kitchen',
    title: 'Sourdough Paninis & Brunch Plates',
    caption:
      'Pressed country sourdough melts, whipped herb ricotta, and crisp rosemary fries prepared fresh to order.',
    detail: 'House Levain · Local Herbs · Served 8 AM – 9:30 PM',
    image: IMAGES.menuChickenPanini,
    alt: 'Pressed herb-grilled chicken and melted mozzarella sourdough panini',
  },
];
