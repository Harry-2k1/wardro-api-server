// Demo catalogue for local development and staging. Copy follows the Wardro landing page brief.

export const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMAGES = {
  heroCollege: img('1523240795612-9a054b0db644', 1800),
  heroParty: img('1566737236500-c8ac43014a67', 1800),
  heroBuyTry: img('1483985988355-763728e1935b', 1800),
  heroNew: img('1490481651871-ab68de25d43d', 1800),
  college: img('1503342217505-b0a15ec3261c'),
  work: img('1507679799987-c73779587ccf'),
  date: img('1617137968427-85924c800a22'),
  party: img('1520975954732-35dd22299614'),
  wedding: img('1511285560929-80b456fea0bc'),
  travel: img('1488646953014-85cb44e25828'),
  concert: img('1501386761578-eac5c94b800a'),
  everyday: img('1516826957135-700dedea698c'),
  womenCollege: img('1529139574466-a303027c1d8b'),
  womenWork: img('1594633312681-425c7b97ccd1'),
  womenDate: img('1515886657613-9f3515b0c78f'),
  womenParty: img('1539109136881-3be0616acf4b'),
  womenWedding: img('1610030469983-98e550d6193c'),
  womenTravel: img('1469334031218-e382a71b716b'),
  tee: img('1521572163474-6864f9cf17ab'),
  teeAlt: img('1583743814966-8936f5b7be1a'),
  graphicTee: img('1576566588028-4147f3842f27'),
  shirt: img('1596755094514-f87e34085b2c'),
  shirtAlt: img('1602810318383-e386cc2a3ccf'),
  printedShirt: img('1620012253295-c15cc3e65df4'),
  trouser: img('1624378439575-d8705ad7ae80'),
  chino: img('1473966968600-fa801b869a1a'),
  jeans: img('1542272604-787c3835535d'),
  jeansAlt: img('1541099649105-f69ad21f3246'),
  cargo: img('1517438476312-10d79c077509'),
  hoodie: img('1556821840-3a63f95609a7'),
  jacket: img('1551028719-00167b16eac5'),
  kurta: img('1597983073493-88cd35cf93b0'),
  loafer: img('1614252235316-8c857d38b5f4'),
  sneaker: img('1549298916-b41d501d3772'),
  sneakerAlt: img('1525966222134-fcfa99b8ae77'),
  derby: img('1533867617858-e7b97e060509'),
  watch: img('1523275335684-37898b6baf30'),
  cap: img('1588850561407-ed78c282e89b'),
  bag: img('1553062407-98eeb64c6a62'),
  dress: img('1595777457583-95e059d581b8'),
  dressAlt: img('1572804013309-59a88b7e92f1'),
  womenTop: img('1485968579580-b6d095142e6e'),
  womenTrouser: img('1594938298603-c8148c4dae35'),
  womenJeans: img('1541099649105-f69ad21f3246'),
  heels: img('1543163521-1bf539c55dd2'),
  handbag: img('1584917865442-de89df76afd3'),
  earrings: img('1535632066927-ab7c9ab60908'),
  ethnicWomen: img('1610030469983-98e550d6193c'),
  storeA: img('1441984904996-e0b6ba687e04'),
  storeB: img('1441986300917-64674bd600d8'),
  storeC: img('1445205170230-053b83016050'),
  storeD: img('1567401893414-76b7b1e5a7a5'),
  lifestyleTry: img('1483985988355-763728e1935b'),
  editA: img('1492707892479-7bc8d5a4ee93'),
  editB: img('1488161628813-04466f872be2'),
  editC: img('1509631179647-0177331693ae'),
  editD: img('1434389677669-e08b4cac3105'),
  brandNoir: img('1617137968427-85924c800a22', 1800),
  brandUrban: img('1516826957135-700dedea698c', 1800),
  brandAtelier: img('1525966222134-fcfa99b8ae77', 1800),
  brandKora: img('1515886657613-9f3515b0c78f', 1800),
  brandThread: img('1488161628813-04466f872be2', 1800),
  brandLoom: img('1597983073493-88cd35cf93b0', 1800),
  brandVolt: img('1556821840-3a63f95609a7', 1800),
  brandSaanjh: img('1610030469983-98e550d6193c', 1800),
};

export const brands = [
  { key: 'noir', name: 'Noir & Co', tagline: 'Contemporary essentials for after-dark dressing.', story: 'Designed around structured silhouettes, rich textures and easy evening dressing.', city: 'Bengaluru', genders: ['men', 'women'], isFeatured: true, hero: IMAGES.brandNoir },
  { key: 'urban', name: 'Urban Theory', tagline: 'Streetwear built in Chennai.', story: 'Relaxed silhouettes, graphic-led drops and denim made for long days out.', city: 'Chennai', genders: ['men', 'women'], isFeatured: true, hero: IMAGES.brandUrban },
  { key: 'atelier', name: 'Atelier 04', tagline: 'Minimal footwear, quietly made.', story: 'Clean lines, honest leather and soles built for city miles.', city: 'Chennai', genders: ['men', 'women'], isFeatured: true, hero: IMAGES.brandAtelier },
  { key: 'kora', name: 'Kora Studio', tagline: 'Considered womenswear for every plan.', story: 'Fluid fabrics, softened tailoring and pieces that move from desk to dinner.', city: 'Chennai', genders: ['women'], isFeatured: true, newOnWardro: true, hero: IMAGES.brandKora },
  { key: 'thread', name: 'Thread Republic', tagline: 'Everyday essentials, done properly.', story: 'Wardrobe workhorses in good cotton, priced for repeat wear.', city: 'Mumbai', genders: ['men', 'women'], isFeatured: true, hero: IMAGES.brandThread },
  { key: 'loom', name: 'Madras Loom', tagline: 'Contemporary ethnic from the south.', story: 'Handloom textures and modern cuts for weddings, festivals and everything between.', city: 'Chennai', genders: ['men'], newOnWardro: true, hero: IMAGES.brandLoom },
  { key: 'volt', name: 'Volt Athletics', tagline: 'Motorsport-inspired athleisure.', story: 'Technical fabrics and pit-lane graphics for travel days and weekends.', city: 'Bengaluru', genders: ['men', 'women'], newOnWardro: true, hero: IMAGES.brandVolt },
  { key: 'saanjh', name: 'Saanjh', tagline: 'Festive wear with a light touch.', story: 'Occasion dressing in soft colour, hand finishing and comfortable fits.', city: 'Jaipur', genders: ['women'], hero: IMAGES.brandSaanjh },
];

export const partners = [
  { key: 'urbanStore', name: 'Urban Theory Store', style: 'Streetwear', city: 'Chennai', pincode: '600017', address: 'T. Nagar, Chennai', coordinates: [80.2337, 13.0418], image: IMAGES.storeA, brands: ['urban', 'volt'], verified: true, expressEnabled: true, availableToday: true, description: 'Graphic tees, baggy denim and the city\'s best sneaker wall.' },
  { key: 'noirStore', name: 'Noir & Co Flagship', style: 'Evening Essentials', city: 'Chennai', pincode: '600006', address: 'Nungambakkam, Chennai', coordinates: [80.2425, 13.0569], image: IMAGES.storeB, brands: ['noir', 'atelier'], verified: true, expressEnabled: true, availableToday: true, description: 'Textured shirts, sharp trousers and polished footwear.' },
  { key: 'koraStore', name: 'Kora Studio', style: 'Contemporary Womenswear', city: 'Chennai', pincode: '600028', address: 'R.A. Puram, Chennai', coordinates: [80.2574, 13.0285], image: IMAGES.storeC, brands: ['kora', 'saanjh'], verified: true, expressEnabled: true, availableToday: true, description: 'Fluid co-ords, slip dresses and soft tailoring.' },
  { key: 'loomStore', name: 'Madras Loom House', style: 'Contemporary Ethnic', city: 'Chennai', pincode: '600004', address: 'Mylapore, Chennai', coordinates: [80.2676, 13.0339], image: IMAGES.storeD, brands: ['loom'], verified: true, expressEnabled: false, availableToday: true, description: 'Handloom kurtas and Nehru jackets for wedding season.' },
  { key: 'threadStore', name: 'Thread Republic', style: 'Everyday Essentials', city: 'Bengaluru', pincode: '560034', address: 'Koramangala, Bengaluru', coordinates: [77.6271, 12.9352], image: IMAGES.storeA, brands: ['thread', 'noir'], verified: true, expressEnabled: true, availableToday: true, description: 'Oxford shirts, chinos and polos in good cotton.' },
];

const range = (prefix, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${String(from + i).padStart(3, '0')}`);

export const zones = [
  {
    name: 'Chennai Central', city: 'Chennai',
    pincodes: [...range('600', 1, 45), '600083', '600086', '600090', '600113'],
    tiers: { express: { enabled: true, label: '60–90 MIN', eta: '60–90 min', fee: 39 }, today: { enabled: true, label: 'TODAY', eta: 'By 8 PM', fee: 19 }, standard: { enabled: true, label: 'STANDARD', eta: '2–4 days', fee: 0 } },
    buyTryEnabled: true,
  },
  {
    name: 'Bengaluru South', city: 'Bengaluru',
    pincodes: [...range('560', 1, 100)],
    tiers: { express: { enabled: true, label: '60–90 MIN', eta: '60–90 min', fee: 49 }, today: { enabled: true, label: 'TODAY', eta: 'By 9 PM', fee: 29 }, standard: { enabled: true, label: 'STANDARD', eta: '2–4 days', fee: 0 } },
    buyTryEnabled: true,
  },
  {
    name: 'Mumbai', city: 'Mumbai',
    pincodes: [...range('400', 1, 104)],
    tiers: { express: { enabled: false }, today: { enabled: true, label: 'TODAY', eta: 'By 9 PM', fee: 29 }, standard: { enabled: true, label: 'STANDARD', eta: '2–3 days', fee: 0 } },
    buyTryEnabled: false,
  },
];

export const categories = {
  men: [
    { key: 'men-tshirts', name: 'T-Shirts', slug: 't-shirts', slot: 'top', image: IMAGES.tee, isTrending: true },
    { key: 'men-shirts', name: 'Shirts', slug: 'shirts', slot: 'top', image: IMAGES.shirt },
    { key: 'men-trousers', name: 'Trousers', slug: 'trousers', slot: 'bottom', image: IMAGES.trouser, isTrending: true },
    { key: 'men-jeans', name: 'Jeans', slug: 'jeans', slot: 'bottom', image: IMAGES.jeans },
    { key: 'men-layers', name: 'Hoodies & Jackets', slug: 'hoodies-and-jackets', slot: 'layer', image: IMAGES.hoodie },
    { key: 'men-ethnic', name: 'Ethnic', slug: 'ethnic', slot: 'top', image: IMAGES.kurta, isTrending: true },
    { key: 'men-footwear', name: 'Footwear', slug: 'footwear', slot: 'footwear', image: IMAGES.sneaker },
    { key: 'men-accessories', name: 'Accessories', slug: 'accessories', slot: 'accessory', image: IMAGES.watch },
  ],
  women: [
    { key: 'women-tops', name: 'Tops', slug: 'tops', slot: 'top', image: IMAGES.womenTop },
    { key: 'women-dresses', name: 'Dresses', slug: 'dresses', slot: 'dress', image: IMAGES.dress, isTrending: true },
    { key: 'women-coords', name: 'Co-Ords', slug: 'co-ords', slot: 'dress', image: IMAGES.dressAlt },
    { key: 'women-jeans', name: 'Jeans', slug: 'jeans', slot: 'bottom', image: IMAGES.womenJeans },
    { key: 'women-trousers', name: 'Trousers', slug: 'trousers', slot: 'bottom', image: IMAGES.womenTrouser },
    { key: 'women-ethnic', name: 'Ethnic', slug: 'ethnic', slot: 'dress', image: IMAGES.ethnicWomen },
    { key: 'women-footwear', name: 'Footwear', slug: 'footwear', slot: 'footwear', image: IMAGES.heels },
    { key: 'women-accessories', name: 'Accessories', slug: 'accessories', slot: 'accessory', image: IMAGES.handbag },
  ],
};

export const occasions = [
  { name: 'College', slug: 'college', tagline: 'Campus looks that work from 9 AM to after hours.', image: IMAGES.college, imageWomen: IMAGES.womenCollege, subOccasions: [{ name: 'Lecture Days', slug: 'lecture-days', priceHint: 'Under ₹1,499' }, { name: 'Fest Mode', slug: 'fest-mode', priceHint: 'From ₹1,799' }] },
  { name: 'Work', slug: 'work', tagline: 'Sharp enough for Monday. Easy enough for Friday.', image: IMAGES.work, imageWomen: IMAGES.womenWork, subOccasions: [{ name: 'Office', slug: 'office', priceHint: 'Under ₹2,499' }, { name: 'Casual Friday', slug: 'casual-friday', priceHint: 'Under ₹1,999' }] },
  { name: 'Date', slug: 'date', tagline: 'Looks for coffee, dinner and everything after.', image: IMAGES.date, imageWomen: IMAGES.womenDate, subOccasions: [{ name: 'Coffee Date', slug: 'coffee-date', priceHint: 'Under ₹1,499', image: IMAGES.everyday }, { name: 'Dinner', slug: 'dinner', priceHint: 'From ₹1,799', image: IMAGES.date }, { name: 'After Hours', slug: 'after-hours', priceHint: 'From ₹1,999', image: IMAGES.party }] },
  { name: 'Party', slug: 'party', tagline: 'Built for the night. Ready faster.', image: IMAGES.party, imageWomen: IMAGES.womenParty, subOccasions: [{ name: 'House Party', slug: 'house-party', priceHint: 'Under ₹1,999', image: IMAGES.everyday }, { name: 'Club Night', slug: 'club-night', priceHint: 'From ₹2,499', image: IMAGES.party }, { name: 'Birthday', slug: 'birthday', priceHint: 'From ₹1,799', image: IMAGES.concert }] },
  { name: 'Wedding', slug: 'wedding', tagline: 'Guest looks for every function.', image: IMAGES.wedding, imageWomen: IMAGES.womenWedding, subOccasions: [{ name: 'Mehendi', slug: 'mehendi', priceHint: 'From ₹2,499' }, { name: 'Sangeet', slug: 'sangeet', priceHint: 'From ₹2,999' }] },
  { name: 'Travel', slug: 'travel', tagline: 'Comfortable at the airport. Good in the photos.', image: IMAGES.travel, imageWomen: IMAGES.womenTravel, subOccasions: [{ name: 'Airport', slug: 'airport', priceHint: 'Under ₹2,499' }, { name: 'Weekend Getaway', slug: 'weekend-getaway', priceHint: 'Under ₹2,999' }] },
  { name: 'Concert', slug: 'concert', tagline: 'Front-row ready. Dance-floor tested.', image: IMAGES.concert, imageWomen: IMAGES.womenParty, subOccasions: [] },
  { name: 'Everyday', slug: 'everyday', tagline: 'The looks you will actually repeat.', image: IMAGES.everyday, imageWomen: IMAGES.womenCollege, subOccasions: [] },
];

export const trends = [
  { name: 'Motorsport Graphics', slug: 'motorsport-graphics', description: 'Pit-lane prints and racing stripes.', image: IMAGES.graphicTee },
  { name: 'Relaxed Tailoring', slug: 'relaxed-tailoring', description: 'Pleats, drape and softer shoulders.', image: IMAGES.trouser },
  { name: 'Monochrome', slug: 'monochrome', description: 'One colour, many textures.', image: IMAGES.tee },
  { name: 'Street Minimal', slug: 'street-minimal', description: 'Clean streetwear without the noise.', image: IMAGES.everyday },
  { name: 'Contemporary Ethnic', slug: 'contemporary-ethnic', description: 'Festive wear with modern cuts.', image: IMAGES.kurta },
  { name: 'Oversized Essentials', slug: 'oversized-essentials', description: 'Roomy basics that layer well.', image: IMAGES.teeAlt },
];

const TOP = ['S', 'M', 'L', 'XL', 'XXL'];
const WTOP = ['XS', 'S', 'M', 'L', 'XL'];
const WAIST = ['28', '30', '32', '34', '36'];
const WWAIST = ['26', '28', '30', '32'];
const SHOE = ['7', '8', '9', '10', '11'];
const WSHOE = ['4', '5', '6', '7', '8'];
const ONE = ['OS'];

const TEE_STORY = {
  title: 'BUILT DIFFERENT.',
  image: IMAGES.teeAlt,
  points: [
    { title: '240 GSM HEAVYWEIGHT COTTON', body: 'Structured enough to hold shape. Soft enough for everyday wear.' },
    { title: 'CUT FOR A BOXY FIT', body: 'A wider body and balanced sleeve give the tee its relaxed silhouette.' },
    { title: 'WASHED FOR CHARACTER', body: 'The finish gives every piece subtle variation rather than a flat factory look.' },
  ],
};
const COTTON_CARE = ['100% Cotton', 'Machine wash cold', 'Wash inside out', 'Do not bleach', 'Dry in shade', 'Do not iron directly on print'];
const TEE_CHART = { unit: 'in', columns: ['Size', 'Chest', 'Length', 'Shoulder'], rows: [['S', '42', '27', '20'], ['M', '44', '28', '21'], ['L', '46', '29', '22'], ['XL', '48', '30', '23'], ['XXL', '50', '31', '24']] };

/**
 * key, title, brand, partner, cat, gender, slot, typeLabel, fit, price, mrp,
 * colors [[name, hex, image]], sizes, occasions, trends, styles, flags
 */
export const products = [
  // ---------- Men: tops ----------
  { key: 'boxyTee', title: 'Heavyweight Boxy Tee', brand: 'noir', partner: 'noirStore', cat: 'men-tshirts', gender: 'men', slot: 'top', typeLabel: 'Tee', fit: 'boxy', price: 899, mrp: 1299,
    colors: [['Optic Black', '#121212', IMAGES.tee], ['Ash Grey', '#9a9a9a', IMAGES.teeAlt], ['Off White', '#f2efe8', IMAGES.teeAlt], ['Burgundy', '#5c1a2b', IMAGES.tee], ['Olive', '#556b2f', IMAGES.teeAlt]],
    sizes: TOP, occasions: ['everyday', 'college', 'party'], trends: ['monochrome', 'oversized-essentials', 'street-minimal'], styles: ['street', 'minimal'],
    specs: [['Fit', 'Boxy / Relaxed'], ['Fabric', '100% Cotton'], ['GSM', '240'], ['Neck', 'Rib crew'], ['Sleeve', 'Half sleeve'], ['Wash', 'Optic washed'], ['Pattern', 'Solid']],
    care: COTTON_CARE, story: TEE_STORY, chart: TEE_CHART, modelInfo: '6\'0" wearing size L', fitNote: 'Designed with a relaxed chest and slightly dropped shoulder.',
    express: true, buyTry: true, newDrop: true, bestseller: true, trending: true, description: 'A heavyweight tee with a boxy cut and optic-washed finish. The base of a hundred outfits.' },
  { key: 'graphicTee', title: 'Oversized Graphic T-Shirt', brand: 'urban', partner: 'urbanStore', cat: 'men-tshirts', gender: 'men', slot: 'top', typeLabel: 'Tee', fit: 'oversized', price: 499, mrp: 999,
    colors: [['Jet Black', '#0f0f0f', IMAGES.graphicTee], ['Bone', '#e8e2d4', IMAGES.graphicTee]], sizes: TOP, occasions: ['college', 'concert', 'everyday'], trends: ['motorsport-graphics', 'oversized-essentials'], styles: ['street'],
    specs: [['Fit', 'Oversized'], ['Fabric', '100% Cotton'], ['GSM', '220'], ['Print', 'Puff print']], care: COTTON_CARE, chart: TEE_CHART,
    express: true, buyTry: true, newDrop: true, trending: true, description: 'Pit-lane graphic on a dropped-shoulder oversized tee.' },
  { key: 'wineShirt', title: 'Wine Textured Relaxed Shirt', brand: 'noir', partner: 'noirStore', cat: 'men-shirts', gender: 'men', slot: 'top', typeLabel: 'Shirt', fit: 'relaxed', price: 899, mrp: 1199,
    colors: [['Wine', '#6b1f2f', IMAGES.shirt], ['Midnight', '#1b2235', IMAGES.shirtAlt]], sizes: TOP, occasions: ['date', 'party'], trends: ['relaxed-tailoring'], styles: ['smart-casual'],
    specs: [['Fit', 'Relaxed'], ['Fabric', 'Cotton dobby'], ['Collar', 'Camp collar'], ['Sleeve', 'Full sleeve']], care: ['Cotton blend', 'Machine wash cold', 'Iron on low'],
    express: true, buyTry: true, bestseller: true, description: 'A textured dobby shirt in deep wine that adds depth without trying too hard.' },
  { key: 'oxford', title: 'Sky Oxford Shirt', brand: 'thread', partner: 'threadStore', cat: 'men-shirts', gender: 'men', slot: 'top', typeLabel: 'Shirt', fit: 'regular', price: 799, mrp: 1199,
    colors: [['Sky Blue', '#a9c6e8', IMAGES.shirtAlt], ['White', '#fafafa', IMAGES.shirtAlt]], sizes: TOP, occasions: ['work'], trends: [], styles: ['smart-casual', 'formal'],
    specs: [['Fit', 'Regular'], ['Fabric', 'Cotton Oxford'], ['Collar', 'Button-down']], care: ['100% Cotton', 'Machine wash warm', 'Iron medium'],
    express: true, buyTry: true, bestseller: true, description: 'The button-down that works five days a week.' },
  { key: 'cubanShirt', title: 'Printed Cuban Collar Shirt', brand: 'urban', partner: 'urbanStore', cat: 'men-shirts', gender: 'men', slot: 'top', typeLabel: 'Shirt', fit: 'relaxed', price: 699, mrp: 1099,
    colors: [['Palm Print', '#2f4f3f', IMAGES.printedShirt]], sizes: TOP, occasions: ['party', 'concert', 'travel'], trends: ['street-minimal'], styles: ['casual'],
    specs: [['Fit', 'Relaxed'], ['Fabric', 'Viscose'], ['Collar', 'Cuban']], care: ['Hand wash cold', 'Dry in shade'],
    express: true, buyTry: false, newDrop: true, trending: true, description: 'Fluid viscose with a camp collar. Party-ready in one button.' },
  { key: 'polo', title: 'Pique Polo', brand: 'thread', partner: 'threadStore', cat: 'men-tshirts', gender: 'men', slot: 'top', typeLabel: 'Polo', fit: 'regular', price: 699, mrp: 999,
    colors: [['Navy', '#1d2a44', IMAGES.teeAlt], ['Ecru', '#efe6d2', IMAGES.teeAlt]], sizes: TOP, occasions: ['date', 'work', 'everyday'], trends: [], styles: ['smart-casual'],
    specs: [['Fit', 'Regular'], ['Fabric', 'Cotton pique']], care: COTTON_CARE.slice(0, 5),
    express: true, buyTry: true, description: 'A clean pique polo for coffee dates and casual Fridays.' },
  { key: 'kurta', title: 'Ivory Mandarin Kurta', brand: 'loom', partner: 'loomStore', cat: 'men-ethnic', gender: 'men', slot: 'top', typeLabel: 'Kurta', fit: 'regular', price: 1299, mrp: 1899,
    colors: [['Ivory', '#f4eee0', IMAGES.kurta], ['Mustard', '#c99a2e', IMAGES.kurta]], sizes: TOP, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Fit', 'Regular'], ['Fabric', 'Handloom cotton'], ['Collar', 'Mandarin']], care: ['Dry clean recommended'],
    express: false, buyTry: true, trending: true, description: 'Handloom cotton kurta with a mandarin collar and concealed placket.' },

  // ---------- Men: bottoms ----------
  { key: 'pleatTrouser', title: 'Black Pleated Trouser', brand: 'urban', partner: 'urbanStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Trouser', fit: 'relaxed', price: 749, mrp: 999,
    colors: [['Black', '#111111', IMAGES.trouser]], sizes: WAIST, occasions: ['date', 'party', 'work'], trends: ['relaxed-tailoring', 'monochrome'], styles: ['smart-casual'],
    specs: [['Fit', 'Relaxed'], ['Rise', 'Mid'], ['Fabric', 'Poly-viscose']], care: ['Machine wash cold', 'Iron medium'],
    express: true, buyTry: true, bestseller: true, description: 'Single-pleat trouser with a relaxed leg and clean hem.' },
  { key: 'relaxedTrouser', title: 'Black Relaxed Trouser', brand: 'thread', partner: 'threadStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Trouser', fit: 'relaxed', price: 749, mrp: 949,
    colors: [['Black', '#151515', IMAGES.trouser]], sizes: WAIST, occasions: ['date', 'work'], trends: ['relaxed-tailoring'], styles: ['smart-casual'],
    specs: [['Fit', 'Relaxed'], ['Fabric', 'Cotton twill']], care: ['Machine wash cold'],
    express: true, buyTry: true, description: 'Easy relaxed trouser in a soft cotton twill.' },
  { key: 'wideLeg', title: 'Charcoal Wide Leg Trouser', brand: 'thread', partner: 'threadStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Trouser', fit: 'wide-leg', price: 549, mrp: 899,
    colors: [['Charcoal', '#3a3a3a', IMAGES.chino]], sizes: WAIST, occasions: ['date', 'college'], trends: ['relaxed-tailoring'], styles: ['casual'],
    specs: [['Fit', 'Wide leg'], ['Fabric', 'Cotton blend']], care: ['Machine wash cold'],
    express: false, buyTry: true, description: 'A wide-leg trouser that drapes well and costs less.' },
  { key: 'tailoredPleat', title: 'Tailored Pleat Trouser', brand: 'noir', partner: 'noirStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Trouser', fit: 'regular', price: 1099, mrp: 1499,
    colors: [['Black', '#0d0d0d', IMAGES.trouser], ['Taupe', '#8b7d6b', IMAGES.chino]], sizes: WAIST, occasions: ['date', 'work', 'party'], trends: ['relaxed-tailoring'], styles: ['formal', 'smart-casual'],
    specs: [['Fit', 'Tailored'], ['Fabric', 'Wool-feel suiting'], ['Pleats', 'Double']], care: ['Dry clean'],
    express: true, buyTry: true, description: 'Double-pleated suiting trouser with a sharp crease.' },
  { key: 'cargo', title: 'Relaxed Cargo', brand: 'urban', partner: 'urbanStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Cargo', fit: 'relaxed', price: 699, mrp: 1199,
    colors: [['Olive', '#4b5320', IMAGES.cargo], ['Black', '#141414', IMAGES.cargo]], sizes: WAIST, occasions: ['everyday', 'college', 'travel'], trends: ['street-minimal'], styles: ['street'],
    specs: [['Fit', 'Relaxed'], ['Fabric', 'Cotton ripstop'], ['Pockets', '6']], care: ['Machine wash cold'],
    express: true, buyTry: true, bestseller: true, description: 'Six-pocket ripstop cargo with an adjustable hem.' },
  { key: 'baggyDenim', title: 'Baggy Denim — Mid Blue', brand: 'urban', partner: 'urbanStore', cat: 'men-jeans', gender: 'men', slot: 'bottom', typeLabel: 'Jeans', fit: 'relaxed', price: 999, mrp: 1599,
    colors: [['Mid Blue', '#4a6fa5', IMAGES.jeans], ['Washed Black', '#2b2b2b', IMAGES.jeansAlt]], sizes: WAIST, occasions: ['college', 'concert', 'everyday'], trends: ['street-minimal', 'oversized-essentials'], styles: ['street'],
    specs: [['Fit', 'Baggy'], ['Fabric', '13 oz denim'], ['Rise', 'Mid']], care: ['Wash inside out', 'Machine wash cold'],
    express: true, buyTry: true, newDrop: true, trending: true, description: 'Baggy straight-leg denim with a soft mid-blue wash.' },
  { key: 'chino', title: 'Slim Chino — Beige', brand: 'thread', partner: 'threadStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Chino', fit: 'slim', price: 899, mrp: 1299,
    colors: [['Beige', '#d6c3a0', IMAGES.chino], ['Navy', '#1f2b44', IMAGES.chino]], sizes: WAIST, occasions: ['work', 'date'], trends: [], styles: ['smart-casual'],
    specs: [['Fit', 'Slim'], ['Fabric', 'Stretch cotton']], care: ['Machine wash cold'],
    express: true, buyTry: true, description: 'Stretch-cotton chino with a tapered leg.' },
  { key: 'joggers', title: 'Tech Joggers', brand: 'volt', partner: 'urbanStore', cat: 'men-trousers', gender: 'men', slot: 'bottom', typeLabel: 'Joggers', fit: 'regular', price: 899, mrp: 1299,
    colors: [['Black', '#121212', IMAGES.cargo]], sizes: TOP, occasions: ['travel', 'everyday'], trends: ['motorsport-graphics'], styles: ['athleisure'],
    specs: [['Fit', 'Tapered'], ['Fabric', 'Nylon-spandex']], care: ['Machine wash cold'],
    express: true, buyTry: false, newDrop: true, description: 'Four-way stretch joggers for long travel days.' },
  { key: 'pyjama', title: 'White Straight Pyjama', brand: 'loom', partner: 'loomStore', cat: 'men-ethnic', gender: 'men', slot: 'bottom', typeLabel: 'Pyjama', fit: 'regular', price: 599, mrp: 899,
    colors: [['White', '#fafafa', IMAGES.chino]], sizes: TOP, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Fabric', 'Cotton']], care: ['Machine wash cold'], express: false, buyTry: true, description: 'Straight cotton pyjama with a drawstring waist.' },

  // ---------- Men: layers ----------
  { key: 'hoodie', title: 'Zip Hoodie — Charcoal', brand: 'volt', partner: 'urbanStore', cat: 'men-layers', gender: 'men', slot: 'layer', typeLabel: 'Hoodie', fit: 'relaxed', price: 1199, mrp: 1799,
    colors: [['Charcoal', '#3b3b3b', IMAGES.hoodie]], sizes: TOP, occasions: ['travel', 'college'], trends: ['oversized-essentials'], styles: ['athleisure'],
    specs: [['Fit', 'Relaxed'], ['Fabric', 'Brushed fleece']], care: ['Machine wash cold'], express: true, buyTry: true, description: 'Brushed-fleece zip hoodie for flights and late lectures.' },
  { key: 'bomber', title: 'Black Bomber Jacket', brand: 'noir', partner: 'noirStore', cat: 'men-layers', gender: 'men', slot: 'layer', typeLabel: 'Jacket', fit: 'regular', price: 1899, mrp: 2799,
    colors: [['Black', '#0b0b0b', IMAGES.jacket]], sizes: TOP, occasions: ['party', 'date', 'concert'], trends: ['monochrome'], styles: ['street'],
    specs: [['Fit', 'Regular'], ['Shell', 'Nylon'], ['Lining', 'Satin']], care: ['Dry clean'], express: true, buyTry: true, bestseller: true, description: 'Satin-lined nylon bomber with rib trims.' },
  { key: 'nehru', title: 'Sage Linen Nehru Jacket', brand: 'loom', partner: 'loomStore', cat: 'men-ethnic', gender: 'men', slot: 'layer', typeLabel: 'Nehru Jacket', fit: 'slim', price: 1699, mrp: 2499,
    colors: [['Sage', '#9caf88', IMAGES.kurta]], sizes: TOP, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Fabric', 'Linen blend']], care: ['Dry clean'], express: false, buyTry: true, newDrop: true, description: 'A slim linen Nehru jacket to layer over any kurta.' },

  // ---------- Men: footwear & accessories ----------
  { key: 'loafer', title: 'Black Minimal Loafer', brand: 'atelier', partner: 'noirStore', cat: 'men-footwear', gender: 'men', slot: 'footwear', typeLabel: 'Loafer', price: 1249, mrp: 1599,
    colors: [['Black', '#0a0a0a', IMAGES.loafer]], sizes: SHOE, occasions: ['date', 'work', 'party'], trends: ['monochrome'], styles: ['smart-casual', 'formal'],
    specs: [['Upper', 'Genuine leather'], ['Sole', 'TPR']], care: ['Wipe with a dry cloth'], express: true, buyTry: true, bestseller: true, description: 'A clean penny loafer that keeps the look sharp, not stiff.' },
  { key: 'sneaker', title: 'Retro Court Sneaker', brand: 'atelier', partner: 'urbanStore', cat: 'men-footwear', gender: 'unisex', slot: 'footwear', typeLabel: 'Sneaker', price: 1099, mrp: 1799,
    colors: [['White', '#f7f7f7', IMAGES.sneaker], ['White/Green', '#e8f0e8', IMAGES.sneakerAlt]], sizes: SHOE, occasions: ['college', 'everyday', 'travel', 'concert'], trends: ['street-minimal'], styles: ['street', 'casual'],
    specs: [['Upper', 'Leather & suede'], ['Sole', 'Rubber cupsole']], care: ['Spot clean'], express: true, buyTry: true, bestseller: true, trending: true, description: 'A 70s court sneaker in clean white leather.' },
  { key: 'derby', title: 'Brown Derby Shoe', brand: 'atelier', partner: 'noirStore', cat: 'men-footwear', gender: 'men', slot: 'footwear', typeLabel: 'Derby', price: 1499, mrp: 2199,
    colors: [['Brown', '#5a3a22', IMAGES.derby]], sizes: SHOE, occasions: ['work'], trends: [], styles: ['formal'],
    specs: [['Upper', 'Leather']], care: ['Polish regularly'], express: true, buyTry: true, description: 'Plain-toe derby in burnished brown leather.' },
  { key: 'mojari', title: 'Tan Leather Mojari', brand: 'atelier', partner: 'loomStore', cat: 'men-footwear', gender: 'men', slot: 'footwear', typeLabel: 'Mojari', price: 999, mrp: 1499,
    colors: [['Tan', '#b07a4a', IMAGES.loafer]], sizes: SHOE, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Upper', 'Leather']], care: ['Wipe clean'], express: false, buyTry: true, description: 'Soft leather mojari with a cushioned footbed.' },
  { key: 'watch', title: 'Minimal Black Watch', brand: 'thread', partner: 'threadStore', cat: 'men-accessories', gender: 'unisex', slot: 'accessory', typeLabel: 'Watch', price: 1299, mrp: 1999,
    colors: [['Black', '#111', IMAGES.watch]], sizes: ONE, occasions: ['date', 'work'], trends: ['monochrome'], styles: ['minimal'],
    specs: [['Case', '40 mm'], ['Strap', 'Leather']], care: ['Avoid water'], express: true, buyTry: false, description: 'A 40 mm dial with nothing extra.' },
  { key: 'chain', title: 'Silver-Tone Box Chain', brand: 'noir', partner: 'noirStore', cat: 'men-accessories', gender: 'unisex', slot: 'accessory', typeLabel: 'Chain', price: 299, mrp: 499,
    colors: [['Silver', '#c0c0c0', IMAGES.watch]], sizes: ONE, occasions: ['party', 'date', 'concert'], trends: ['street-minimal'], styles: ['street'],
    specs: [['Length', '20 in']], care: ['Keep dry'], express: true, buyTry: false, description: 'A 20-inch box chain to finish a plain tee.' },
  { key: 'cap', title: 'Six-Panel Cap', brand: 'volt', partner: 'urbanStore', cat: 'men-accessories', gender: 'unisex', slot: 'accessory', typeLabel: 'Cap', price: 399, mrp: 599,
    colors: [['Black', '#141414', IMAGES.cap]], sizes: ONE, occasions: ['concert', 'travel', 'college'], trends: ['motorsport-graphics'], styles: ['street'],
    specs: [['Fabric', 'Cotton twill']], care: ['Spot clean'], express: true, buyTry: false, description: 'Washed cotton cap with an embroidered mark.' },
  { key: 'backpack', title: 'Roll-Top Backpack', brand: 'volt', partner: 'urbanStore', cat: 'men-accessories', gender: 'unisex', slot: 'accessory', typeLabel: 'Backpack', price: 1499, mrp: 2199,
    colors: [['Black', '#121212', IMAGES.bag]], sizes: ONE, occasions: ['travel', 'college'], trends: [], styles: ['athleisure'],
    specs: [['Capacity', '22 L']], care: ['Spot clean'], express: true, buyTry: false, description: 'Water-resistant roll-top with a padded laptop sleeve.' },

  // ---------- Women ----------
  { key: 'ribTop', title: 'Ribbed Square-Neck Top', brand: 'kora', partner: 'koraStore', cat: 'women-tops', gender: 'women', slot: 'top', typeLabel: 'Top', fit: 'regular', price: 599, mrp: 899,
    colors: [['Black', '#111', IMAGES.womenTop], ['Cream', '#f1e9d8', IMAGES.womenTop]], sizes: WTOP, occasions: ['date', 'college', 'everyday'], trends: ['street-minimal'], styles: ['casual'],
    specs: [['Fit', 'Fitted'], ['Fabric', 'Rib knit']], care: ['Machine wash cold'], express: true, buyTry: true, bestseller: true, description: 'A rib-knit square-neck top that pairs with everything.' },
  { key: 'babyTee', title: 'Lilac Baby Tee', brand: 'urban', partner: 'urbanStore', cat: 'women-tops', gender: 'women', slot: 'top', typeLabel: 'Tee', fit: 'cropped', price: 449, mrp: 699,
    colors: [['Lilac', '#c8b6e2', IMAGES.womenTop]], sizes: WTOP, occasions: ['college', 'everyday'], trends: ['street-minimal'], styles: ['street'],
    specs: [['Fit', 'Cropped'], ['Fabric', 'Cotton jersey']], care: COTTON_CARE.slice(0, 4), express: true, buyTry: true, newDrop: true, description: 'A cropped baby tee in soft lilac.' },
  { key: 'whiteShirtW', title: 'Oversized Poplin Shirt', brand: 'thread', partner: 'threadStore', cat: 'women-tops', gender: 'women', slot: 'top', typeLabel: 'Shirt', fit: 'oversized', price: 899, mrp: 1299,
    colors: [['White', '#fafafa', IMAGES.shirtAlt]], sizes: WTOP, occasions: ['work', 'travel'], trends: ['oversized-essentials'], styles: ['minimal'],
    specs: [['Fit', 'Oversized'], ['Fabric', 'Cotton poplin']], care: ['Machine wash warm'], express: true, buyTry: true, description: 'Crisp oversized poplin for work and weekends.' },
  { key: 'wideTrouserW', title: 'Cream Wide-Leg Trouser', brand: 'kora', partner: 'koraStore', cat: 'women-trousers', gender: 'women', slot: 'bottom', typeLabel: 'Trouser', fit: 'wide-leg', price: 999, mrp: 1499,
    colors: [['Cream', '#efe6d3', IMAGES.womenTrouser], ['Black', '#111', IMAGES.womenTrouser]], sizes: WWAIST, occasions: ['work', 'date'], trends: ['relaxed-tailoring'], styles: ['smart-casual'],
    specs: [['Fit', 'Wide leg'], ['Rise', 'High']], care: ['Machine wash cold'], express: true, buyTry: true, bestseller: true, description: 'High-rise wide-leg trouser with a fluid drape.' },
  { key: 'straightJeansW', title: 'High-Rise Straight Jeans', brand: 'urban', partner: 'urbanStore', cat: 'women-jeans', gender: 'women', slot: 'bottom', typeLabel: 'Jeans', fit: 'regular', price: 1099, mrp: 1599,
    colors: [['Light Wash', '#9db4d1', IMAGES.womenJeans]], sizes: WWAIST, occasions: ['college', 'everyday', 'travel'], trends: ['street-minimal'], styles: ['casual'],
    specs: [['Fit', 'Straight'], ['Rise', 'High']], care: ['Wash inside out'], express: true, buyTry: true, description: 'Rigid denim, high rise, straight leg.' },
  { key: 'midiSkirt', title: 'Denim Midi Skirt', brand: 'urban', partner: 'urbanStore', cat: 'women-jeans', gender: 'women', slot: 'bottom', typeLabel: 'Skirt', fit: 'a-line', price: 899, mrp: 1299,
    colors: [['Indigo', '#3b4f7a', IMAGES.womenJeans]], sizes: WWAIST, occasions: ['college', 'date'], trends: ['street-minimal'], styles: ['casual'],
    specs: [['Length', 'Midi'], ['Fabric', 'Denim']], care: ['Machine wash cold'], express: true, buyTry: true, newDrop: true, description: 'A-line denim midi with a front slit.' },
  { key: 'slipDress', title: 'Emerald Satin Slip Dress', brand: 'kora', partner: 'koraStore', cat: 'women-dresses', gender: 'women', slot: 'dress', typeLabel: 'Dress', fit: 'regular', price: 1499, mrp: 2299,
    colors: [['Emerald', '#0f5c45', IMAGES.dress], ['Black', '#0e0e0e', IMAGES.dressAlt]], sizes: WTOP, occasions: ['party', 'date'], trends: ['monochrome'], styles: ['smart-casual'],
    specs: [['Fabric', 'Satin'], ['Length', 'Midi']], care: ['Hand wash cold'], express: true, buyTry: true, bestseller: true, trending: true, description: 'Bias-cut satin slip dress with adjustable straps.' },
  { key: 'coord', title: 'Sand Linen Co-Ord Set', brand: 'kora', partner: 'koraStore', cat: 'women-coords', gender: 'women', slot: 'dress', typeLabel: 'Co-Ord', fit: 'relaxed', price: 1799, mrp: 2599,
    colors: [['Sand', '#d8c3a5', IMAGES.dressAlt]], sizes: WTOP, occasions: ['travel', 'date'], trends: ['relaxed-tailoring'], styles: ['minimal'],
    specs: [['Fabric', 'Linen blend'], ['Pieces', 'Shirt + trouser']], care: ['Hand wash cold'], express: true, buyTry: true, newDrop: true, description: 'Relaxed linen shirt and trouser set.' },
  { key: 'blazerW', title: 'Black Single-Breasted Blazer', brand: 'kora', partner: 'koraStore', cat: 'women-tops', gender: 'women', slot: 'layer', typeLabel: 'Blazer', fit: 'relaxed', price: 1999, mrp: 2999,
    colors: [['Black', '#0f0f0f', IMAGES.jacket]], sizes: WTOP, occasions: ['work'], trends: ['relaxed-tailoring'], styles: ['formal'],
    specs: [['Fabric', 'Suiting'], ['Lining', 'Full']], care: ['Dry clean'], express: true, buyTry: true, description: 'Relaxed single-breasted blazer with padded shoulders.' },
  { key: 'anarkali', title: 'Rose Anarkali Kurta Set', brand: 'saanjh', partner: 'koraStore', cat: 'women-ethnic', gender: 'women', slot: 'dress', typeLabel: 'Kurta Set', fit: 'a-line', price: 2499, mrp: 3499,
    colors: [['Rose', '#d98b9b', IMAGES.ethnicWomen]], sizes: WTOP, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Fabric', 'Chanderi'], ['Includes', 'Kurta, pant, dupatta']], care: ['Dry clean'], express: false, buyTry: true, trending: true, description: 'Hand-finished chanderi anarkali with dupatta.' },
  { key: 'blockHeel', title: 'Black Block Heel Sandal', brand: 'atelier', partner: 'koraStore', cat: 'women-footwear', gender: 'women', slot: 'footwear', typeLabel: 'Heels', price: 1299, mrp: 1899,
    colors: [['Black', '#0f0f0f', IMAGES.heels]], sizes: WSHOE, occasions: ['date', 'party', 'work'], trends: [], styles: ['smart-casual'],
    specs: [['Heel', '6 cm block']], care: ['Wipe clean'], express: true, buyTry: true, bestseller: true, description: 'A 6 cm block heel you can stay in all night.' },
  { key: 'chunkySneaker', title: 'Chunky White Sneaker', brand: 'atelier', partner: 'urbanStore', cat: 'women-footwear', gender: 'women', slot: 'footwear', typeLabel: 'Sneaker', price: 1399, mrp: 1999,
    colors: [['White', '#f6f6f6', IMAGES.sneakerAlt]], sizes: WSHOE, occasions: ['college', 'travel', 'everyday'], trends: ['street-minimal'], styles: ['street'],
    specs: [['Sole', 'Chunky rubber']], care: ['Spot clean'], express: true, buyTry: true, newDrop: true, description: 'Platform sneaker with a padded collar.' },
  { key: 'juttis', title: 'Gold Embroidered Juttis', brand: 'saanjh', partner: 'koraStore', cat: 'women-footwear', gender: 'women', slot: 'footwear', typeLabel: 'Juttis', price: 899, mrp: 1299,
    colors: [['Gold', '#c9a64b', IMAGES.heels]], sizes: WSHOE, occasions: ['wedding'], trends: ['contemporary-ethnic'], styles: ['ethnic'],
    specs: [['Upper', 'Embroidered fabric']], care: ['Spot clean'], express: false, buyTry: true, description: 'Hand-embroidered juttis with a padded sole.' },
  { key: 'miniBag', title: 'Tan Mini Shoulder Bag', brand: 'noir', partner: 'koraStore', cat: 'women-accessories', gender: 'women', slot: 'accessory', typeLabel: 'Bag', price: 999, mrp: 1499,
    colors: [['Tan', '#a87b50', IMAGES.handbag]], sizes: ONE, occasions: ['date', 'party', 'travel'], trends: [], styles: ['minimal'],
    specs: [['Material', 'Vegan leather']], care: ['Wipe clean'], express: true, buyTry: false, description: 'A structured mini bag with a short strap.' },
  { key: 'hoops', title: 'Gold-Tone Hoops', brand: 'kora', partner: 'koraStore', cat: 'women-accessories', gender: 'women', slot: 'accessory', typeLabel: 'Earrings', price: 299, mrp: 499,
    colors: [['Gold', '#d4af37', IMAGES.earrings]], sizes: ONE, occasions: ['date', 'party', 'wedding', 'college'], trends: [], styles: ['minimal'],
    specs: [['Diameter', '3 cm']], care: ['Keep dry'], express: true, buyTry: false, description: 'Lightweight 3 cm hoops.' },
];

/** pieces: [slot, label, productKey, { alts: [[key, ...tags]], optional }] */
export const looks = [
  { key: 'dinnerInWine', title: 'Dinner In Wine', gender: 'men', occasion: 'date', sub: 'dinner', style: 'smart-casual', styleLabel: 'Smart Casual', brand: 'noir', partner: 'noirStore', image: IMAGES.date, featured: true, trends: ['relaxed-tailoring'],
    pieces: [
      ['top', 'TEXTURED SHIRT', 'wineShirt', { alts: [['oxford', 'similar']] }],
      ['bottom', 'RELAXED TROUSER', 'pleatTrouser', { alts: [['relaxedTrouser', 'similar', 'express'], ['wideLeg', 'cheaper'], ['tailoredPleat', 'formal', 'upgrade']] }],
      ['footwear', 'LOAFER', 'loafer', { alts: [['derby', 'formal', 'upgrade'], ['sneaker', 'cheaper']] }],
    ],
    finishing: ['watch', 'chain'],
    why: { title: 'BUILT FOR DINNER', body: 'The textured shirt adds depth while the relaxed black trouser keeps the outfit easy. Minimal footwear keeps the look clean without making it overly formal.' },
    tags: ['dinner', 'date night', 'wine', 'smart casual'] },
  { key: 'campusAfterHours', title: 'Campus After Hours', gender: 'men', occasion: 'college', sub: 'fest-mode', style: 'street', styleLabel: 'Street', brand: 'urban', partner: 'urbanStore', image: IMAGES.college, featured: true, trends: ['street-minimal', 'motorsport-graphics'],
    pieces: [
      ['top', 'GRAPHIC TEE', 'graphicTee', { alts: [['boxyTee', 'similar', 'upgrade']] }],
      ['bottom', 'BAGGY DENIM', 'baggyDenim', { alts: [['cargo', 'cheaper', 'similar'], ['wideLeg', 'cheaper']] }],
      ['footwear', 'SNEAKER', 'sneaker', {}],
    ],
    finishing: ['cap', 'backpack'],
    why: { title: 'BUILT FOR CAMPUS', body: 'A loud graphic balanced by easy denim and a clean white sneaker. Comfortable enough for lectures, sharp enough for the fest.' },
    tags: ['college', 'campus', 'streetwear'] },
  { key: 'offDutyBlack', title: 'Off-Duty Black', gender: 'men', occasion: 'everyday', sub: '', style: 'street', styleLabel: 'Street Minimal', brand: 'noir', partner: 'urbanStore', image: IMAGES.everyday, featured: true, trends: ['monochrome', 'street-minimal'],
    pieces: [
      ['top', 'BOXY TEE', 'boxyTee', { alts: [['graphicTee', 'cheaper']] }],
      ['bottom', 'RELAXED CARGO', 'cargo', { alts: [['baggyDenim', 'similar'], ['relaxedTrouser', 'formal']] }],
      ['footwear', 'RETRO SNEAKER', 'sneaker', {}],
    ],
    finishing: ['chain', 'cap'],
    why: { title: 'BUILT FOR EVERY DAY', body: 'Heavyweight cotton and a relaxed cargo make a uniform you will reach for three times a week.' },
    tags: ['everyday', 'black', 'minimal'] },
  { key: 'mondaySharp', title: 'Monday Sharp', gender: 'men', occasion: 'work', sub: 'office', style: 'smart-casual', styleLabel: 'Smart Casual', brand: 'thread', partner: 'threadStore', image: IMAGES.work, featured: true, trends: [],
    pieces: [
      ['top', 'OXFORD SHIRT', 'oxford', { alts: [['wineShirt', 'similar']] }],
      ['bottom', 'SLIM CHINO', 'chino', { alts: [['tailoredPleat', 'formal', 'upgrade'], ['relaxedTrouser', 'similar', 'express']] }],
      ['footwear', 'DERBY', 'derby', { alts: [['loafer', 'similar', 'cheaper']] }],
    ],
    finishing: ['watch'],
    why: { title: 'BUILT FOR THE OFFICE', body: 'A button-down Oxford and slim chino read polished without a tie. The derby does the formal work.' },
    tags: ['office', 'work', 'formal'] },
  { key: 'partyTonight', title: 'Party Tonight', gender: 'men', occasion: 'party', sub: 'house-party', style: 'casual', styleLabel: 'Casual', brand: 'urban', partner: 'urbanStore', image: IMAGES.party, featured: true, trends: ['street-minimal'],
    pieces: [
      ['top', 'CUBAN SHIRT', 'cubanShirt', { alts: [['wineShirt', 'upgrade']] }],
      ['bottom', 'RELAXED TROUSER', 'relaxedTrouser', { alts: [['wideLeg', 'cheaper'], ['pleatTrouser', 'similar']] }],
      ['footwear', 'SNEAKER', 'sneaker', { alts: [['loafer', 'formal']] }],
    ],
    finishing: ['chain'],
    why: { title: 'BUILT FOR THE NIGHT', body: 'Fluid print up top, clean black below and a sneaker you can dance in.' },
    tags: ['party', 'night out'] },
  { key: 'midnightMonochrome', title: 'Midnight Monochrome', gender: 'men', occasion: 'party', sub: 'club-night', style: 'street', styleLabel: 'Monochrome', brand: 'noir', partner: 'noirStore', image: IMAGES.party, featured: true, trends: ['monochrome'],
    pieces: [
      ['layer', 'BOMBER', 'bomber', {}],
      ['top', 'BOXY TEE', 'boxyTee', {}],
      ['bottom', 'TAILORED TROUSER', 'tailoredPleat', { alts: [['pleatTrouser', 'cheaper', 'express']] }],
      ['footwear', 'LOAFER', 'loafer', {}],
    ],
    finishing: ['chain', 'watch'], bundle: 5,
    why: { title: 'BUILT FOR AFTER DARK', body: 'All black, four textures. The bomber adds shape while tailored trousers keep it grown up.' },
    tags: ['monochrome', 'black', 'club'] },
  { key: 'sangeetReady', title: 'Sangeet Ready', gender: 'men', occasion: 'wedding', sub: 'sangeet', style: 'ethnic', styleLabel: 'Contemporary Ethnic', brand: 'loom', partner: 'loomStore', image: IMAGES.wedding, featured: true, trends: ['contemporary-ethnic'],
    pieces: [
      ['top', 'KURTA', 'kurta', {}],
      ['bottom', 'PYJAMA', 'pyjama', {}],
      ['footwear', 'MOJARI', 'mojari', {}],
      ['layer', 'NEHRU JACKET', 'nehru', { optional: true }],
    ],
    finishing: [],
    why: { title: 'BUILT FOR THE FUNCTION', body: 'Ivory handloom stays fresh under lights. Add the sage Nehru jacket when the evening gets formal.' },
    tags: ['wedding', 'sangeet', 'ethnic'] },
  { key: 'airportEasy', title: 'Airport Easy', gender: 'men', occasion: 'travel', sub: 'airport', style: 'athleisure', styleLabel: 'Athleisure', brand: 'volt', partner: 'urbanStore', image: IMAGES.travel, featured: false, trends: ['oversized-essentials'],
    pieces: [
      ['layer', 'ZIP HOODIE', 'hoodie', {}],
      ['bottom', 'TECH JOGGERS', 'joggers', { alts: [['cargo', 'cheaper', 'similar']] }],
      ['footwear', 'SNEAKER', 'sneaker', {}],
      ['accessory', 'BACKPACK', 'backpack', { optional: true }],
    ],
    finishing: ['cap'],
    why: { title: 'BUILT FOR THE GATE', body: 'Stretch, pockets and a hood for the overnight flight.' },
    tags: ['travel', 'airport'] },
  { key: 'frontRow', title: 'Front Row', gender: 'men', occasion: 'concert', sub: '', style: 'street', styleLabel: 'Street', brand: 'urban', partner: 'urbanStore', image: IMAGES.concert, featured: false, trends: ['motorsport-graphics'],
    pieces: [
      ['top', 'GRAPHIC TEE', 'graphicTee', {}],
      ['bottom', 'CARGO', 'cargo', { alts: [['baggyDenim', 'similar']] }],
      ['footwear', 'SNEAKER', 'sneaker', {}],
    ],
    finishing: ['cap', 'chain'],
    why: { title: 'BUILT FOR THE CROWD', body: 'Breathable cotton, deep pockets, shoes you will not mind getting stepped on.' },
    tags: ['concert', 'gig'] },
  { key: 'coffeeDate', title: 'Coffee Date Easy', gender: 'men', occasion: 'date', sub: 'coffee-date', style: 'casual', styleLabel: 'Casual', brand: 'thread', partner: 'threadStore', image: IMAGES.everyday, featured: false, trends: [],
    pieces: [
      ['top', 'POLO', 'polo', {}],
      ['bottom', 'CHINO', 'chino', { alts: [['wideLeg', 'cheaper']] }],
      ['footwear', 'SNEAKER', 'sneaker', {}],
    ],
    finishing: ['watch'],
    why: { title: 'BUILT FOR COFFEE', body: 'A polo and chino say you made an effort without looking like you tried.' },
    tags: ['coffee date', 'casual'] },

  // Women
  { key: 'emeraldEvening', title: 'Emerald Evening', gender: 'women', occasion: 'party', sub: 'club-night', style: 'smart-casual', styleLabel: 'Evening', brand: 'kora', partner: 'koraStore', image: IMAGES.womenParty, featured: true, trends: ['monochrome'],
    pieces: [
      ['dress', 'SLIP DRESS', 'slipDress', {}],
      ['footwear', 'BLOCK HEEL', 'blockHeel', {}],
      ['accessory', 'MINI BAG', 'miniBag', { optional: true }],
    ],
    finishing: ['hoops'],
    why: { title: 'BUILT FOR THE EVENING', body: 'Satin catches the light; a block heel means you will still be dancing at midnight.' },
    tags: ['party', 'evening'] },
  { key: 'brunchMode', title: 'Brunch Mode', gender: 'women', occasion: 'date', sub: 'coffee-date', style: 'casual', styleLabel: 'Casual', brand: 'kora', partner: 'koraStore', image: IMAGES.womenDate, featured: true, trends: ['relaxed-tailoring'],
    pieces: [
      ['top', 'RIBBED TOP', 'ribTop', {}],
      ['bottom', 'WIDE-LEG TROUSER', 'wideTrouserW', { alts: [['straightJeansW', 'similar'], ['midiSkirt', 'cheaper']] }],
      ['footwear', 'BLOCK HEEL', 'blockHeel', { alts: [['chunkySneaker', 'similar']] }],
    ],
    finishing: ['hoops', 'miniBag'],
    why: { title: 'BUILT FOR BRUNCH', body: 'A fitted rib top balances the wide-leg trouser. Heels or sneakers depending on the plan.' },
    tags: ['brunch', 'coffee date'] },
  { key: 'campusCool', title: 'Campus Cool', gender: 'women', occasion: 'college', sub: 'lecture-days', style: 'street', styleLabel: 'Street', brand: 'urban', partner: 'urbanStore', image: IMAGES.womenCollege, featured: true, trends: ['street-minimal'],
    pieces: [
      ['top', 'BABY TEE', 'babyTee', { alts: [['ribTop', 'similar']] }],
      ['bottom', 'DENIM MIDI', 'midiSkirt', { alts: [['straightJeansW', 'similar']] }],
      ['footwear', 'CHUNKY SNEAKER', 'chunkySneaker', {}],
    ],
    finishing: ['hoops'],
    why: { title: 'BUILT FOR CAMPUS', body: 'Soft lilac and indigo denim with a platform sneaker for all-day walking.' },
    tags: ['college', 'campus'] },
  { key: 'boardroomEasy', title: 'Boardroom Easy', gender: 'women', occasion: 'work', sub: 'office', style: 'formal', styleLabel: 'Workwear', brand: 'kora', partner: 'koraStore', image: IMAGES.womenWork, featured: true, trends: ['relaxed-tailoring'],
    pieces: [
      ['layer', 'BLAZER', 'blazerW', { optional: true }],
      ['top', 'POPLIN SHIRT', 'whiteShirtW', {}],
      ['bottom', 'WIDE-LEG TROUSER', 'wideTrouserW', {}],
      ['footwear', 'BLOCK HEEL', 'blockHeel', {}],
    ],
    finishing: ['hoops'],
    why: { title: 'BUILT FOR THE BOARDROOM', body: 'Crisp poplin and fluid trousers. The blazer comes on for the client call.' },
    tags: ['work', 'office'] },
  { key: 'mehendiGlow', title: 'Mehendi Glow', gender: 'women', occasion: 'wedding', sub: 'mehendi', style: 'ethnic', styleLabel: 'Festive', brand: 'saanjh', partner: 'koraStore', image: IMAGES.womenWedding, featured: false, trends: ['contemporary-ethnic'],
    pieces: [
      ['dress', 'ANARKALI SET', 'anarkali', {}],
      ['footwear', 'JUTTIS', 'juttis', {}],
      ['accessory', 'HOOPS', 'hoops', { optional: true }],
    ],
    finishing: [],
    why: { title: 'BUILT FOR THE FUNCTION', body: 'Soft rose chanderi photographs beautifully; embroidered juttis finish it without heels.' },
    tags: ['mehendi', 'wedding'] },
  { key: 'weekendGetaway', title: 'Weekend Getaway', gender: 'women', occasion: 'travel', sub: 'weekend-getaway', style: 'minimal', styleLabel: 'Minimal', brand: 'kora', partner: 'koraStore', image: IMAGES.womenTravel, featured: false, trends: ['relaxed-tailoring'],
    pieces: [
      ['dress', 'LINEN CO-ORD', 'coord', {}],
      ['footwear', 'CHUNKY SNEAKER', 'chunkySneaker', {}],
      ['accessory', 'MINI BAG', 'miniBag', { optional: true }],
    ],
    finishing: ['hoops'],
    why: { title: 'BUILT FOR THE ROAD', body: 'Breathable linen that looks better a little creased.' },
    tags: ['travel', 'getaway'] },
];

export const variations = {
  offDutyBlack: [['More Casual', 'campusAfterHours'], ['More Formal', 'midnightMonochrome'], ['Under ₹2,500', 'frontRow']],
  dinnerInWine: [['More Casual', 'coffeeDate'], ['More Formal', 'mondaySharp'], ['Night Out', 'midnightMonochrome']],
  campusAfterHours: [['More Minimal', 'offDutyBlack'], ['Gig Ready', 'frontRow']],
};

export const banners = [
  { placement: 'hero', eyebrow: 'CAMPUS EDIT', title: 'GET COLLEGE READY', subtitle: 'Complete campus looks from ₹999', ctaLabel: 'SHOP COLLEGE', ctaHref: '/looks/college', image: IMAGES.heroCollege, order: 1 },
  { placement: 'hero', eyebrow: 'WARDRO EXPRESS', title: 'PARTY TONIGHT?', subtitle: 'Looks available faster around you.', ctaLabel: 'SHOP EXPRESS', ctaHref: '/express', badge: '⚡ Selected locations', image: IMAGES.heroParty, order: 2 },
  { placement: 'hero', eyebrow: 'BUY & TRY', title: 'TRY THE LOOK AT HOME', subtitle: 'Pick your look. Try eligible pieces. Keep what works.', ctaLabel: 'EXPLORE BUY & TRY', ctaHref: '/buy-and-try', image: IMAGES.heroBuyTry, order: 3 },
  { placement: 'hero', eyebrow: 'JUST LANDED', title: 'NEW SEASON. NEW LOOKS.', subtitle: 'Fresh drops from brands and stores around you.', ctaLabel: 'SHOP NEW', ctaHref: '/new', image: IMAGES.heroNew, order: 4 },
  { placement: 'offer', eyebrow: 'FIRST ORDER', title: '15% OFF PREPAID', subtitle: 'Use code WARDRO15 on your first prepaid order.', ctaLabel: 'SHOP LOOKS', ctaHref: '/looks/everyday', image: IMAGES.editA, theme: 'dark', order: 1 },
  { placement: 'offer', eyebrow: 'BRAND OFFER', title: 'NOIR & CO — UP TO 30% OFF', subtitle: 'Selected evening essentials.', ctaLabel: 'SHOP NOIR & CO', ctaHref: '/brand/noir-and-co', image: IMAGES.brandNoir, theme: 'dark', order: 2 },
  { placement: 'offer', eyebrow: 'DELIVERY', title: 'FREE DELIVERY ABOVE ₹999', subtitle: 'On standard delivery across India.', ctaLabel: 'START SHOPPING', ctaHref: '/men', image: IMAGES.editD, theme: 'light', order: 3 },
];

export const coupons = [
  { code: 'WARDRO15', description: 'Flat 15% off on eligible prepaid orders.', type: 'percent', value: 15, maxDiscount: 400, minOrder: 499, prepaidOnly: true, showOnSite: true },
  { code: 'FIRSTLOOK', description: '₹200 off your first complete look above ₹1,499.', type: 'flat', value: 200, minOrder: 1499, firstOrderOnly: true, showOnSite: true },
  { code: 'LOOK10', description: '10% off orders above ₹2,499.', type: 'percent', value: 10, maxDiscount: 500, minOrder: 2499, showOnSite: false },
];

export const homeSections = [
  { type: 'hero' },
  { type: 'occasions', title: "WHAT'S THE PLAN?", subtitle: "Looks built around where you're going." },
  { type: 'completeLooks', title: 'COMPLETE LOOKS FOR YOU', subtitle: 'Styled together. Yours to change.', config: { limit: 8 } },
  { type: 'buyTry', title: 'TRY IT. THEN DECIDE.', subtitle: "Get eligible looks delivered to try at home. Keep what works and return the pieces you don't want.", config: { image: IMAGES.lifestyleTry } },
  { type: 'express', title: '⚡ NEED IT SOON?', subtitle: 'Find looks and products available faster from Wardro partners around you.' },
  { type: 'priceBands', title: 'YOUR LOOK. YOUR BUDGET.', config: { images: { 'under-999': IMAGES.college, 'under-1499': IMAGES.everyday, 'under-2499': IMAGES.date, 'above-2500': IMAGES.wedding } } },
  { type: 'occasionStory', title: 'GET DATE READY', subtitle: 'Looks for coffee, dinner and everything after.', config: { occasion: 'date', image: IMAGES.date } },
  { type: 'categories', title: 'SHOP BY CATEGORY', subtitle: 'Know what you want? Start here.' },
  { type: 'productRail', title: 'JUST DROPPED', subtitle: 'Fresh pieces worth knowing about.', config: { source: 'new', viewAll: '/new' } },
  { type: 'occasionStory', title: 'GET WORK READY', subtitle: 'Sharp enough for Monday. Easy enough for Friday.', config: { occasion: 'work', image: IMAGES.work } },
  { type: 'brands', title: 'BRANDS TO KNOW', subtitle: 'Labels and stores now on Wardro.' },
  { type: 'productRail', title: 'TRENDING NOW', subtitle: 'What people are adding this week.', config: { source: 'trending', viewAll: '/trending' } },
  { type: 'offers', title: 'OFFERS WORTH KNOWING', subtitle: 'Real savings. No countdowns.' },
  { type: 'trends', title: 'TRENDING RIGHT NOW', subtitle: 'Each trend opens into looks and products.' },
  { type: 'localStores', title: 'YOUR CITY HAS STYLE.', subtitle: 'Discover emerging labels and Wardro partner stores around you.' },
  { type: 'occasionStory', title: 'GET PARTY READY', subtitle: 'Built for the night. Ready faster.', config: { occasion: 'party', image: IMAGES.party } },
  { type: 'productRail', title: 'BESTSELLERS', subtitle: 'The pieces people keep coming back for.', config: { source: 'bestsellers', viewAll: '/bestsellers' } },
  { type: 'realLooks', title: 'REAL LOOKS. REAL PEOPLE.', subtitle: 'Worn, loved and reviewed.' },
  { type: 'recovery', title: 'PICK UP WHERE YOU LEFT OFF', subtitle: '' },
  { type: 'whyWardro', title: 'LESS SEARCHING. BETTER DRESSING.' },
  { type: 'trustStrip', title: 'SHOP WITH CONFIDENCE' },
  { type: 'wardroEdit', title: 'THE WARDRO EDIT', subtitle: 'Style guides that end in a look you can buy.' },
  { type: 'newsletter', title: "DON'T MISS YOUR KIND OF DROP.", subtitle: 'Get new looks, price drops and Express finds worth coming back for.' },
];

export const styleGuides = [
  { title: 'College Outfits Under ₹1,500', excerpt: 'Five campus looks that cost less than a textbook.', cover: IMAGES.college, tags: ['college', 'budget'], looks: ['campusAfterHours', 'campusCool'] },
  { title: 'What to Wear on a Coffee Date', excerpt: 'Relaxed, put-together and nothing that screams "I tried".', cover: IMAGES.everyday, tags: ['date'], looks: ['coffeeDate', 'brunchMode'] },
  { title: '5 Ways to Style a Black Oversized Tee', excerpt: 'One tee, five plans: campus, dinner, gig, airport and weekend.', cover: IMAGES.tee, tags: ['styling', 'tee'], looks: ['offDutyBlack', 'midnightMonochrome'] },
  { title: 'Party Looks for Men', excerpt: 'From house parties to club nights, built to move.', cover: IMAGES.party, tags: ['party', 'men'], looks: ['partyTonight', 'midnightMonochrome'] },
  { title: 'Airport Outfit Ideas', excerpt: 'Comfortable through security, good in the arrival photos.', cover: IMAGES.travel, tags: ['travel'], looks: ['airportEasy', 'weekendGetaway'] },
  { title: 'Wedding Guest Looks', excerpt: 'Mehendi to sangeet without renting a sherwani.', cover: IMAGES.wedding, tags: ['wedding'], looks: ['sangeetReady', 'mehendiGlow'] },
];

const guideBody = (title) => `## ${title}

Start with the plan, not the product. Pick where you are going, then build out from one piece you already love.

### 1. Anchor piece
Choose one piece with character — a textured shirt, a graphic tee or a satin dress — and keep everything else quiet.

### 2. Balance the silhouette
Relaxed on top means cleaner on the bottom, and the other way round.

### 3. Finish with footwear
Shoes decide how formal the look reads. Swap sneakers for loafers and the same outfit moves from campus to dinner.

Every look below can be customised: swap any piece, remove what you already own, and choose Express if you need it today.`;

export const styleGuideBody = guideBody;

export const demoReviews = [
  { product: 'boxyTee', rating: 5, title: 'Fits true to size', body: 'Heavy but comfortable. The boxy cut sits exactly how I wanted.', fit: 'true', name: 'Arjun' },
  { product: 'boxyTee', rating: 4, title: 'Great weight', body: 'Feels premium. Slightly long for me at 5\'7" but still great.', fit: 'large', name: 'Karthik' },
  { product: 'boxyTee', rating: 5, title: 'Bought three colours', body: 'Olive and burgundy are underrated. Washes well.', fit: 'true', name: 'Rahul' },
  { product: 'wineShirt', rating: 5, title: 'Colour is perfect', body: 'The wine shade is richer in person. Got compliments at dinner.', fit: 'true', name: 'Vikram' },
  { product: 'slipDress', rating: 5, title: 'Drapes beautifully', body: 'The satin is not too shiny. Adjustable straps help a lot.', fit: 'true', name: 'Meera' },
  { product: 'sneaker', rating: 4, title: 'Clean and comfy', body: 'Took a day to break in, now I wear them daily.', fit: 'small', name: 'Siddharth' },
];
