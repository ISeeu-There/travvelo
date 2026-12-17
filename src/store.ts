import { reactive, watch } from 'vue';
import { supabase, isSupabaseConfigured } from './supabase';

import imgDjurdjura from './assets/images/trek_djurdjura_1796738248943.webp';
import imgChrea from './assets/images/trek_chrea_1796738249406.webp';
import imgTassili from './assets/images/trek_tassili_1796738249984.webp';
import imgGorges from './assets/images/trek_gorges_1796738250838.webp';
import { createGuideAvatarSvg } from './utils/imageOptimizer';

export type ProgramDifficulty = 'Easy' | 'Moderate' | 'Challenging' | 'Expert';

export interface RandonneeProgram {
  id: number;
  name: string;
  nameAr?: string;
  nameFr?: string;
  tagline: string;
  taglineAr?: string;
  taglineFr?: string;
  price: string;
  priceVal: string;
  duration: string;
  durationAr?: string;
  durationFr?: string;
  location: string;
  locationAr?: string;
  locationFr?: string;
  difficulty: ProgramDifficulty;
  elevation: string;
  distanceKm: string;
  showInTopDestinations: boolean;
  showInPrograms: boolean;
  rating: string;
  reviews: string;
  image: string;
  itinerary: Array<{
    day: string;
    dayAr?: string;
    dayFr?: string;
    title: string;
    titleAr?: string;
    titleFr?: string;
    desc: string;
    descAr?: string;
    descFr?: string;
  }>;
}

// Keep backward-compatible alias if imported anywhere
export type UmrahPackage = RandonneeProgram;

export interface Booking {
  id: string;
  packageId: number;
  packageName: string;
  clientName: string;
  clientPhone: string;
  age?: number;
  gender?: 'male' | 'female';
  maritalStatus?: 'single' | 'married';
  clientEmail?: string;
  departureDate: string;
  pilgrimsCount: number;
  roomPreference?: string;
  status: 'pending' | 'approved' | 'cancelled' | 'completed';
  createdAt: string;
  notes?: string;
}

export interface MoneyTransaction {
  id: string;
  description: string;
  descriptionAr?: string;
  type: 'revenue' | 'expense';
  amount: number;
  date: string;
  category: string;
  dealReference?: string;
}

export interface Destination {
  id: number;
  name: string;
  nameAr?: string;
  nameFr?: string;
  image: string;
  location: string;
  locationAr?: string;
  locationFr?: string;
  key: string;
  regionKey: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  roleAr?: string;
  roleFr?: string;
  image: string;
  bio: string;
  bioAr?: string;
  bioFr?: string;
  phone: string;
  email: string;
  languages: string;
  experienceYears: string;
  countriesVisited: number;
  favDest: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  titleAr?: string;
  titleFr?: string;
  icon: string;
  key: string;
  description?: string;
  descriptionAr?: string;
  descriptionFr?: string;
}

export interface Partner {
  id: string;
  initials: string;
  name: string;
  nameAr?: string;
  nameFr?: string;
  type: string;
  typeAr?: string;
  typeFr?: string;
  desc: string;
  descAr?: string;
  descFr?: string;
  contractId: string;
}

// ==============================================================================
// INITIAL RANDONNÉE SEEDS
// ==============================================================================
const initialPackages: RandonneeProgram[] = [
  {
    id: 1,
    name: 'Djurdjura Ridge & Tikjda',
    nameAr: 'قمة جرجرة وتيكجدة',
    nameFr: 'Crêtes du Djurdjura & Tikjda',
    tagline: 'High-altitude limestone traverse above misty cedar valleys with certified alpine guides.',
    taglineAr: 'عبور جبلي شاهق فوق غابات الأرز الضبابية برفقة مرشدين محترفين.',
    taglineFr: 'Traversée calcaire en haute altitude au-dessus des vallées de cèdres avec guides certifiés.',
    price: '4,800 DZD',
    priceVal: '4,800 DZD',
    duration: '1 Day / Summit',
    durationAr: 'يوم واحد / قمة',
    durationFr: '1 Journée / Sommet',
    location: 'Djurdjura, Kabylie',
    locationAr: 'جرجرة، منطقة القبائل',
    locationFr: 'Djurdjura, Kabylie',
    difficulty: 'Challenging',
    elevation: '2,308 m',
    distanceKm: '14 km',
    showInTopDestinations: true,
    showInPrograms: true,
    rating: '4.9',
    reviews: '64',
    image: imgDjurdjura,
    itinerary: [
      {
        day: '06:30',
        dayAr: '06:30',
        dayFr: '06:30',
        title: 'Trailhead Briefing & Warm-up',
        titleAr: 'التجمع والإحماء',
        titleFr: 'Briefing au départ & Échauffement',
        desc: 'Equipment check, trekking poles setup, and mountain safety briefing at Tikjda plateau.',
        descAr: 'فحص المعدات، توزيع عصي المشي، وإحاطة السلامة الجبلية في هضبة تيكجدة.',
        descFr: 'Vérification du matériel, réglage des bâtons et consignes de sécurité à Tikjda.'
      },
      {
        day: '11:30',
        dayAr: '11:30',
        dayFr: '11:30',
        title: 'Lalla Khadidja Ridge Summit',
        titleAr: 'الوصول إلى قمة لالة خديجة',
        titleFr: 'Sommet de Lalla Khadidja',
        desc: 'Panoramic mountain lunch overlooking the Mediterranean horizon and glacial karst formations.',
        descAr: 'استراحة غداء بانورامية على القمة مع إطلالة ساحرة على السلسلة الجبلية.',
        descFr: 'Déjeuner panoramique au sommet avec vue imprenable sur toute la chaîne montagneuse.'
      }
    ]
  },
  {
    id: 2,
    name: 'Chréa Cedar Sanctuary Trail',
    nameAr: 'مسار غابات الأرز بالشريعة',
    nameFr: 'Sentier des Cèdres de Chréa',
    tagline: 'Peaceful forest immersion through century-old Atlas cedars, mossy paths, and crisp springs.',
    taglineAr: 'جولة هادئة وسط أشجار الأرز الأطلسي المعمرة والينابيع الجبلية العذبة.',
    taglineFr: 'Immersion paisible sous les cèdres centenaires de l\'Atlas et les sources d\'eau pure.',
    price: '2,900 DZD',
    priceVal: '2,900 DZD',
    duration: '1 Day / Forest Loop',
    durationAr: 'يوم واحد / جولة غابية',
    durationFr: '1 Journée / Boucle',
    location: 'Blida Atlas, Chréa',
    locationAr: 'أطلس البليدة، الشريعة',
    locationFr: 'Atlas Blidéen, Chréa',
    difficulty: 'Easy',
    elevation: '1,540 m',
    distanceKm: '9 km',
    showInTopDestinations: true,
    showInPrograms: true,
    rating: '4.8',
    reviews: '112',
    image: imgChrea,
    itinerary: [
      {
        day: '08:00',
        dayAr: '08:00',
        dayFr: '08:00',
        title: 'Cedar Canopy Trail',
        titleAr: 'مسار ظلال الأرز',
        titleFr: 'Sentier sous la canopée',
        desc: 'Gentle ascent through sunlit pine ridges ideal for beginners, photographers, and families.',
        descAr: 'صعود سلس عبر الممرات الغابية المظللة مثالي للمبتدئين وعشاق التصوير.',
        descFr: 'Ascension douce idéale pour débutants, familles et passionnés de photographie.'
      }
    ]
  },
  {
    id: 3,
    name: 'Tassili Red Canyon Trek',
    nameAr: 'تحدي أودية الطاسيلي الحمراء',
    nameFr: 'Trek des Canyons du Tassili',
    tagline: 'Expedition across dramatic sandstone plateaus, ancient rock arches, and Saharan sunset ridges.',
    taglineAr: 'رحلة استكشافية عبر الهضاب الرملية الحمراء والأقواس الصخرية عند الغروب.',
    taglineFr: 'Expédition entre plateaux de grès rouge, arches naturelles et couchers de soleil sahariens.',
    price: '28,500 DZD',
    priceVal: '28,500 DZD',
    duration: '4 Days / 3 Nights',
    durationAr: '4 أيام / 3 ليالٍ',
    durationFr: '4 Jours / 3 Nuits',
    location: 'Djanet, Tassili n\'Ajjer',
    locationAr: 'جانت، طاسيلي ناجر',
    locationFr: 'Djanet, Tassili n\'Ajjer',
    difficulty: 'Expert',
    elevation: '1,920 m',
    distanceKm: '46 km',
    showInTopDestinations: true,
    showInPrograms: true,
    rating: '5.0',
    reviews: '38',
    image: imgTassili,
    itinerary: [
      {
        day: 'Day 1-2',
        dayAr: 'اليوم 1 - 2',
        dayFr: 'Jour 1-2',
        title: 'Canyon Rim Traverse & Bivouac',
        titleAr: 'عبور حافة الوادي والمبيت الصحراوي',
        titleFr: 'Traversée du Canyon & Bivouac',
        desc: 'Guided Saharan trek followed by traditional Tuareg tea and stargazing bivouac camp.',
        descAr: 'مشي استكشافي برفقة مرشدين محليين مع شاي الطوارق والمبيت تحت النجوم.',
        descFr: 'Randonnée guidée suivie d\'un thé touareg traditionnel et d\'un bivouac sous les étoiles.'
      }
    ]
  },
  {
    id: 4,
    name: 'Kherrata Emerald Gorges Hike',
    nameAr: 'مغامرة مضايق خراطة الزمردية',
    nameFr: 'Randonnée des Gorges de Kherrata',
    tagline: 'Cliffside canyon walk following crystal-clear emerald mountain rivers and hidden waterfalls.',
    taglineAr: 'مسير على حواف الأخاديد الصخرية بمحاذاة الأنهار الصافية والشلالات المخفية.',
    taglineFr: 'Sentier à flanc de falaise longeant les eaux émeraude et cascades naturelles secrètes.',
    price: '3,900 DZD',
    priceVal: '3,900 DZD',
    duration: '1 Day / Canyon',
    durationAr: 'يوم واحد / وادي',
    durationFr: '1 Journée / Canyon',
    location: 'Béjaïa, Kherrata',
    locationAr: 'بجاية، خراطة',
    locationFr: 'Béjaïa, Kherrata',
    difficulty: 'Moderate',
    elevation: '1,180 m',
    distanceKm: '12 km',
    showInTopDestinations: true,
    showInPrograms: true,
    rating: '4.9',
    reviews: '79',
    image: imgGorges,
    itinerary: [
      {
        day: '09:00',
        dayAr: '09:00',
        dayFr: '09:00',
        title: 'River Gorge Exploration',
        titleAr: 'استكشاف مضايق النهر',
        titleFr: 'Exploration des Gorges',
        desc: 'Follow carved mountain paths above turquoise rapids with a relaxing picnic by the water.',
        descAr: 'اتباع المسار الجبلي فوق المياه الفيروزية مع استراحة غداء بجانب النهر.',
        descFr: 'Parcours sculpté au-dessus des rapides turquoise avec pause pique-nique au bord de l\'eau.'
      }
    ]
  }
];

const initialTeam: TeamMember[] = [
  {
    id: 'yassine',
    name: 'Yassine B.',
    role: 'Lead Mountain Guide & Founder',
    roleAr: 'القائد والمؤسس ومرشد جبلي أول',
    roleFr: 'Fondateur & Guide Alpin Principal',
    image: createGuideAvatarSvg('Yassine B.'),
    bio: 'Certified high-mountain expedition leader with 15 years guiding across the Atlas, Djurdjura, and Hoggar peaks. Passionate about safe, sustainable eco-trekking.',
    bioAr: 'قائد بعثات جبلية معتمد بخبرة 15 عاماً في قمم الأطلس وجرجرة والهقار، شغوف بسياحة المشي الآمنة والمستدامة.',
    bioFr: 'Guide de haute montagne certifié avec 15 ans d\'expérience sur l\'Atlas, le Djurdjura et le Hoggar.',
    phone: '+213 550 412 890',
    email: 'yassine@trevvelo-rando.com',
    languages: 'Arabic, French, English, Tamazight',
    experienceYears: '15 Years',
    countriesVisited: 142,
    favDest: 'Djurdjura, Kabylie'
  },
  {
    id: 'lina',
    name: 'Lina D.',
    role: 'Trail Planner & Botanist',
    roleAr: 'مخططة المسارات وخبيرة الطبيعة',
    roleFr: 'Planificatrice de Sentiers & Botaniste',
    image: createGuideAvatarSvg('Lina D.'),
    bio: 'Designs forest loops and botanical discovery hikes across northern Algeria’s national parks, ensuring every pace is welcoming and memorable.',
    bioAr: 'تصمم مسارات الغابات ورحلات استكشاف الطبيعة في الحظائر الوطنية بشمال الجزائر بعناية فائقة.',
    bioFr: 'Conçoit nos boucles forestières et randonnées botaniques dans les parcs nationaux.',
    phone: '+213 551 820 341',
    email: 'lina@trevvelo-rando.com',
    languages: 'French, English, Arabic',
    experienceYears: '6 Years',
    countriesVisited: 68,
    favDest: 'Chréa National Park'
  },
  {
    id: 'amine',
    name: 'Amine K.',
    role: 'Summit Safety & Rescue Lead',
    roleAr: 'مسؤول السلامة الجبلية والإنقاذ',
    roleFr: 'Responsable Sécurité & Sommets',
    image: createGuideAvatarSvg('Amine K.'),
    bio: 'Leads technical ridge ascents and checks every safety protocol, GPS beacon, and weather window before departure.',
    bioAr: 'يشرف على الصعود الجبلي المتقدم ويراجع جميع بروتوكولات السلامة وأجهزة التتبع والأحوال الجوية قبل كل رحلة.',
    bioFr: 'Dirige nos ascensions techniques et valide chaque protocole de sécurité et fenêtre météo.',
    phone: '+213 554 908 112',
    email: 'amine@trevvelo-rando.com',
    languages: 'Arabic, Tamazight, English',
    experienceYears: '8 Years',
    countriesVisited: 95,
    favDest: 'Lalla Khadidja Peak'
  },
  {
    id: 'sara',
    name: 'Sara M.',
    role: 'Hiker Care & Bivouac Host',
    roleAr: 'رعاية المشاركين وتنظيم المخيمات',
    roleFr: 'Accueil Randonneurs & Bivouac',
    image: createGuideAvatarSvg('Sara M.'),
    bio: 'Coordinates group warmups, nutrition stops, and warm camp hospitality from trailhead pickup to sunset return.',
    bioAr: 'تنسق التجمعات الصباحية ونقاط التزود بالطاقة وضيافة المخيمات الجبلية بكل احترافية.',
    bioFr: 'Coordonne l\'accueil des groupes, les ravitaillements et l\'hospitalité en bivouac.',
    phone: '+213 558 310 674',
    email: 'sara@trevvelo-rando.com',
    languages: 'French, Arabic, English',
    experienceYears: '5 Years',
    countriesVisited: 54,
    favDest: 'Kherrata Gorges'
  },
  {
    id: 'riad',
    name: 'Riad T.',
    role: 'Expedition Logistics Director',
    roleAr: 'مدير اللوجستيات والبعثات الصحراوية',
    roleFr: 'Directeur Logistique Expéditions',
    image: createGuideAvatarSvg('Riad T.'),
    bio: 'Manages 4x4 desert support fleets, camping equipment quality, and multi-day Saharan bivouac expeditions.',
    bioAr: 'يدير أساطيل الدفع الرباعي وجودة معدات التخييم وبعثات الترحال الصحراوية متعددة الأيام.',
    bioFr: 'Gère la logistique 4x4, l\'équipement technique et les expéditions sahariennes.',
    phone: '+213 559 774 205',
    email: 'riad@trevvelo-rando.com',
    languages: 'Arabic, French, English',
    experienceYears: '10 Years',
    countriesVisited: 88,
    favDest: 'Tassili n\'Ajjer'
  }
];

const initialServices: ServiceItem[] = [
  {
    id: 1,
    title: 'Guided Randonnée',
    titleAr: 'رحلات المشي الجبلي المؤطرة',
    titleFr: 'Randonnée Guidée',
    icon: '🥾',
    key: 'randonnee',
    description: 'Certified mountain guides, GPS-tracked trails, first-aid support, and transport included on every expedition.',
    descriptionAr: 'مرشدون جبليون معتمدون، مسارات مؤمّنة، إسعافات أولية، ونقل مريح مشمول في كل رحلة.',
    descriptionFr: 'Guides certifiés, itinéraires balisés GPS, trousse de secours et transport inclus pour chaque sortie.'
  }
];

const initialPartners: Partner[] = [
  {
    id: 'quechua',
    initials: 'QC',
    name: 'Quechua Outdoor Gear',
    nameAr: 'كيتشوا لمعدات التخييم والمشي',
    nameFr: 'Quechua Équipement Outdoor',
    type: 'Technical Gear Partner',
    typeAr: 'شريك المعدات الجبلية التقنية',
    typeFr: 'Partenaire Équipement Technique',
    desc: '20% club member discount on hiking boots, weatherproof shells, and alpine backpacks.',
    descAr: 'خصم 20% لأعضاء النادي على أحذية المشي الجبلي وسترات الطقس وحقائب الظهر.',
    descFr: '20% de remise pour nos randonneurs sur chaussures de trek, vestes imperméables et sacs à dos.',
    contractId: 'RND-1025'
  },
  {
    id: 'tassili4x4',
    initials: 'T4',
    name: 'Tassili Expedition 4x4',
    nameAr: 'طاسيلي للدفع الرباعي والرحلات',
    nameFr: 'Tassili Expédition 4x4',
    type: 'Trailhead Transport Partner',
    typeAr: 'شريك النقل الجبلي والصحراوي',
    typeFr: 'Partenaire Transport Montagne & Désert',
    desc: 'Reliable mountain & desert shuttle support directly to high-altitude trailheads.',
    descAr: 'نقل آمن وموثوق بسيارات الدفع الرباعي مباشرة إلى نقاط انطلاق المسارات الجبلية.',
    descFr: 'Navettes 4x4 fiables directement jusqu\'aux départs des sentiers d\'altitude.',
    contractId: 'RND-1026'
  },
  {
    id: 'alpinereuge',
    initials: 'AR',
    name: 'Refuges de l\'Atlas',
    nameAr: 'ملاجئ وأكواخ جبال الأطلس',
    nameFr: 'Refuges de l\'Atlas',
    type: 'Eco-Lodge & Bivouac Partner',
    typeAr: 'شريك الإقامة الجبلية والمخيمات',
    typeFr: 'Partenaire Refuges & Bivouacs',
    desc: 'Priority mountain cabin reservations and warm local meals after long summit traverses.',
    descAr: 'أولوية الحجز في الأكواخ الجبلية ووجبات تقليدية ساخنة بعد مسارات القمم الطويلة.',
    descFr: 'Réservation prioritaire en refuge de montagne et repas chauds du terroir après l\'effort.',
    contractId: 'RND-2054'
  }
];

const initialBookings: Booking[] = [
  {
    id: 'RND-2026-4821',
    packageId: 1,
    packageName: 'Djurdjura Ridge & Tikjda',
    clientName: 'Karim Mansouri',
    clientPhone: '+213 552 148 769',
    age: 27,
    gender: 'male',
    maritalStatus: 'single',
    departureDate: '2026-08-15',
    pilgrimsCount: 1,
    status: 'pending',
    createdAt: '2026-07-19T14:32:00Z',
    notes: 'Has own trekking poles, ready for early departure.'
  },
  {
    id: 'RND-2026-1049',
    packageId: 2,
    packageName: 'Chréa Cedar Sanctuary Trail',
    clientName: 'Meriem Benali',
    clientPhone: '+213 661 998 471',
    age: 31,
    gender: 'female',
    maritalStatus: 'married',
    departureDate: '2026-08-22',
    pilgrimsCount: 1,
    status: 'approved',
    createdAt: '2026-07-20T09:12:00Z',
    notes: 'Confirmed by phone.'
  },
  {
    id: 'RND-2026-3310',
    packageId: 1,
    packageName: 'Djurdjura Ridge & Tikjda',
    clientName: 'Sofiane Haddad',
    clientPhone: '+213 770 432 119',
    age: 24,
    gender: 'male',
    maritalStatus: 'single',
    departureDate: '2026-08-15',
    pilgrimsCount: 1,
    status: 'approved',
    createdAt: '2026-07-21T11:05:00Z'
  }
];

const initialTransactions: MoneyTransaction[] = [];

// Helper to safely parse local storage
function getStored<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  if (!data) return defaultValue;
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultValue;
  }
}

function resolveTeamImage(rawImage?: string, idOrName?: string): string {
  const img = (rawImage || '').trim();
  if (img && (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:image/'))) {
    return img;
  }
  const label = (idOrName || '').trim() || 'Guide';
  return createGuideAvatarSvg(label);
}

function resolveProgramImage(rawImage?: string, titleOrId?: string | number): string {
  const img = (rawImage || '').trim();
  if (img && (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('data:image/'))) {
    return img;
  }
  const probe = `${img} ${titleOrId || ''}`.toLowerCase();
  if (probe.includes('chrea') || probe.includes('chréa') || probe === '2') return imgChrea;
  if (probe.includes('tassili') || probe === '3') return imgTassili;
  if (probe.includes('gorge') || probe.includes('kherrata') || probe === '4') return imgGorges;
  if (probe.includes('djurdjura') || probe.includes('tikjda') || probe === '1') return imgDjurdjura;
  return img && !img.startsWith('/assets/') && !img.startsWith('/src/') ? img : imgDjurdjura;
}

function getProgramSignature(p: Pick<RandonneeProgram, 'name' | 'priceVal' | 'location'>): string {
  return [
    (p.name || '').trim().toLowerCase(),
    (p.priceVal || '').trim().toLowerCase(),
    (p.location || '').trim().toLowerCase()
  ].join('|');
}

function deduplicatePackages(
  list: RandonneeProgram[],
  bookings: Booking[] = []
): { unique: RandonneeProgram[]; duplicateIds: number[] } {
  const bookedCounts = new Map<number, number>();
  for (const b of bookings) {
    if (b.status !== 'cancelled') {
      bookedCounts.set(b.packageId, (bookedCounts.get(b.packageId) || 0) + 1);
    }
  }

  const bySignature = new Map<string, RandonneeProgram[]>();
  for (const item of list) {
    const sig = getProgramSignature(item);
    const group = bySignature.get(sig);
    if (group) {
      group.push(item);
    } else {
      bySignature.set(sig, [item]);
    }
  }

  const unique: RandonneeProgram[] = [];
  const duplicateIds: number[] = [];

  for (const group of bySignature.values()) {
    if (group.length === 1) {
      unique.push(group[0]);
      continue;
    }
    const sorted = [...group].sort((a, b) => {
      const aCount = bookedCounts.get(a.id) || 0;
      const bCount = bookedCounts.get(b.id) || 0;
      if (bCount !== aCount) return bCount - aCount;
      return a.id - b.id;
    });
    unique.push(sorted[0]);
    for (let i = 1; i < sorted.length; i++) {
      duplicateIds.push(sorted[i].id);
    }
  }

  unique.sort((a, b) => a.id - b.id);
  return { unique, duplicateIds };
}

const cachedPackages = getStored<RandonneeProgram[]>('rnd_packages_v1', initialPackages).map((p) => ({
  ...p,
  image: resolveProgramImage(p.image, `${p.name} ${p.id}`)
}));

// Reactive store properties (namespaced rnd_v1 so main branch Umrah storage never collides)
export const store = reactive({
  packages: deduplicatePackages(cachedPackages).unique,
  bookings: isSupabaseConfigured() ? ([] as Booking[]) : getStored<Booking[]>('rnd_bookings_v1', initialBookings),
  programReservationCounts: {} as Record<number, number>,
  destinations: getStored<Destination[]>('rnd_destinations_v1', []),
  teamMembers: getStored<TeamMember[]>('rnd_team_v1', initialTeam).map((m) => ({
    ...m,
    image: resolveTeamImage(m.image, `${m.id} ${m.name}`)
  })),
  services: getStored<ServiceItem[]>('rnd_services_v1', initialServices),
  partners: getStored<Partner[]>('rnd_partners_v1', initialPartners),
  moneyTransactions: getStored<MoneyTransaction[]>('rnd_transactions_v1', initialTransactions),

  isSupabaseConnected: isSupabaseConfigured(),
  isLoading: false,
  syncError: ''
});

watch(() => store.packages, (val) => {
  localStorage.setItem('rnd_packages_v1', JSON.stringify(val));
}, { deep: true });

watch(() => store.bookings, (val) => {
  if (!isSupabaseConfigured()) {
    localStorage.setItem('rnd_bookings_v1', JSON.stringify(val));
  }
}, { deep: true });

watch(() => store.teamMembers, (val) => {
  localStorage.setItem('rnd_team_v1', JSON.stringify(val));
}, { deep: true });

watch(() => store.services, (val) => {
  localStorage.setItem('rnd_services_v1', JSON.stringify(val));
}, { deep: true });

watch(() => store.partners, (val) => {
  localStorage.setItem('rnd_partners_v1', JSON.stringify(val));
}, { deep: true });

// ==============================================================================
// HELPER COUNTERS
// ==============================================================================
export function getProgramReservationCount(programId: number): number {
  if (store.bookings.length > 0) {
    return store.bookings.filter(b => b.packageId === programId && b.status !== 'cancelled').length;
  }
  return store.programReservationCounts[programId] ?? 0;
}

// ==============================================================================
// SUPABASE DB DATA MAPPER HELPERS
// ==============================================================================
function mapPackageFromDB(row: any): RandonneeProgram {
  return {
    id: Number(row.id),
    name: row.name,
    nameAr: row.name_ar,
    nameFr: row.name_fr,
    tagline: row.tagline,
    taglineAr: row.tagline_ar,
    taglineFr: row.tagline_fr,
    price: row.price,
    priceVal: row.price_val,
    duration: row.duration || '1 Day',
    durationAr: row.duration_ar,
    durationFr: row.duration_fr,
    location: row.location || 'Atlas Mountains',
    locationAr: row.location_ar,
    locationFr: row.location_fr,
    difficulty: (row.difficulty as ProgramDifficulty) || 'Moderate',
    elevation: row.elevation || '1,800 m',
    distanceKm: row.distance_km || '12 km',
    showInTopDestinations: row.show_in_top_destinations !== undefined ? Boolean(row.show_in_top_destinations) : true,
    showInPrograms: row.show_in_programs !== undefined ? Boolean(row.show_in_programs) : true,
    rating: row.rating || '4.9',
    reviews: row.reviews || '12',
    image: resolveProgramImage(row.image, `${row.name || ''} ${row.id || ''}`),
    itinerary: typeof row.itinerary === 'string' ? JSON.parse(row.itinerary) : (row.itinerary || [])
  };
}

function mapPackageToDB(pkg: RandonneeProgram | Omit<RandonneeProgram, 'id'>) {
  return {
    name: pkg.name,
    name_ar: pkg.nameAr || null,
    name_fr: pkg.nameFr || null,
    tagline: pkg.tagline,
    tagline_ar: pkg.taglineAr || null,
    tagline_fr: pkg.taglineFr || null,
    price: pkg.price,
    price_val: pkg.priceVal,
    duration: pkg.duration,
    duration_ar: pkg.durationAr || null,
    duration_fr: pkg.durationFr || null,
    location: pkg.location,
    location_ar: pkg.locationAr || null,
    location_fr: pkg.locationFr || null,
    difficulty: pkg.difficulty || 'Moderate',
    elevation: pkg.elevation || '1,800 m',
    distance_km: pkg.distanceKm || '12 km',
    show_in_top_destinations: pkg.showInTopDestinations,
    show_in_programs: pkg.showInPrograms,
    rating: pkg.rating || '4.9',
    reviews: pkg.reviews || '12',
    image: pkg.image,
    itinerary: pkg.itinerary || []
  };
}

function mapTeamFromDB(row: any): TeamMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    roleAr: row.role_ar,
    roleFr: row.role_fr,
    image: resolveTeamImage(row.image, `${row.id || ''} ${row.name || ''}`),
    bio: row.bio,
    bioAr: row.bio_ar,
    bioFr: row.bio_fr,
    phone: row.phone || '+213 555 123 456',
    email: row.email || 'guides@trevvelo-rando.com',
    languages: row.languages,
    experienceYears: row.experience_years,
    countriesVisited: Number(row.countries_visited || 0),
    favDest: row.fav_dest
  };
}

function mapTeamToDB(team: TeamMember) {
  return {
    id: team.id,
    name: team.name,
    role: team.role,
    role_ar: team.roleAr || null,
    role_fr: team.roleFr || null,
    image: team.image,
    bio: team.bio,
    bio_ar: team.bioAr || null,
    bio_fr: team.bioFr || null,
    phone: team.phone || '+213 555 123 456',
    email: team.email || 'guides@trevvelo-rando.com',
    languages: team.languages,
    experience_years: team.experienceYears,
    countries_visited: team.countriesVisited,
    fav_dest: team.favDest
  };
}

function mapPartnerFromDB(p: any): Partner {
  return {
    id: p.id,
    initials: p.initials,
    name: p.name,
    nameAr: p.name_ar,
    nameFr: p.name_fr,
    type: p.type,
    typeAr: p.type_ar,
    typeFr: p.type_fr,
    desc: p.description,
    descAr: p.description_ar,
    descFr: p.description_fr,
    contractId: p.contract_id
  };
}

function mapPartnerToDB(partner: Partner) {
  return {
    id: partner.id,
    initials: partner.initials,
    name: partner.name,
    name_ar: partner.nameAr || null,
    name_fr: partner.nameFr || null,
    type: partner.type,
    type_ar: partner.typeAr || null,
    type_fr: partner.typeFr || null,
    description: partner.desc,
    description_ar: partner.descAr || null,
    description_fr: partner.descFr || null,
    contract_id: partner.contractId
  };
}

function mapServiceFromDB(s: any): ServiceItem {
  const base = initialServices.find((item) => item.key === s.key);
  return {
    id: Number(s.id),
    title: s.title,
    titleAr: s.title_ar || base?.titleAr,
    titleFr: s.title_fr || base?.titleFr,
    icon: s.icon || '🥾',
    key: s.key,
    description: s.description || base?.description,
    descriptionAr: base?.descriptionAr,
    descriptionFr: base?.descriptionFr
  };
}

function mapBookingFromDB(row: any): Booking {
  return {
    id: row.id,
    packageId: Number(row.package_id || 0),
    packageName: row.package_name,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    age: row.age ? Number(row.age) : undefined,
    gender: row.gender || undefined,
    maritalStatus: row.marital_status || undefined,
    clientEmail: row.client_email,
    departureDate: row.departure_date,
    pilgrimsCount: Number(row.pilgrims_count || 1),
    roomPreference: row.room_preference || 'standard',
    status: row.status || 'pending',
    notes: row.notes,
    createdAt: row.created_at
  };
}

function mapBookingToDB(b: Booking, validPackageIds?: Set<number>) {
  const packageIdValid =
    typeof b.packageId === 'number' &&
    b.packageId > 0 &&
    (!validPackageIds || validPackageIds.has(b.packageId));

  return {
    id: b.id,
    package_id: packageIdValid ? b.packageId : null,
    package_name: b.packageName,
    client_name: b.clientName,
    client_phone: b.clientPhone,
    age: b.age ?? null,
    gender: b.gender ?? 'male',
    marital_status: b.maritalStatus ?? 'single',
    departure_date: b.departureDate,
    pilgrims_count: b.pilgrimsCount,
    status: b.status,
    notes: b.notes || null,
    created_at: b.createdAt
  };
}

// ==============================================================================
// ASYNC INITIALIZER, AUTO-SEED & SUPABASE REALTIME SYNC
// ==============================================================================
let initPromise: Promise<void> | null = null;
let publicRealtimeSubscribed = false;
let bookingsChannel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;

async function seedEmptySupabaseDatabase() {
  if (!supabase) return null;

  // Double-check row count before seeding so concurrent runs never duplicate rows
  const { count: existingCount } = await supabase
    .from('packages')
    .select('id', { count: 'exact', head: true });
  if ((existingCount ?? 0) > 0) {
    return null;
  }

  // 1. Seed packages first so PostgreSQL generates BIGSERIAL IDs for foreign keys
  const { data: insertedPkgs, error: insPkgErr } = await supabase
    .from('packages')
    .insert(initialPackages.map(mapPackageToDB))
    .select();

  if (insPkgErr) {
    console.warn('Supabase initial packages seed skipped (likely requires admin auth):', insPkgErr.message);
    return null;
  }

  // 2. Seed services (matches schema.sql columns)
  const { data: insertedServices, error: insSvcErr } = await supabase
    .from('services')
    .insert(
      initialServices.map((s) => ({
        title: s.title,
        title_ar: s.titleAr || null,
        title_fr: s.titleFr || null,
        icon: s.icon,
        key: s.key,
        description: s.description || null
      }))
    )
    .select();

  if (insSvcErr) {
    console.warn('Supabase initial services seed notice:', insSvcErr);
  }

  // 3. Seed team members
  const { data: insertedTeam, error: insTeamErr } = await supabase
    .from('team_members')
    .upsert(initialTeam.map(mapTeamToDB), { onConflict: 'id', ignoreDuplicates: true })
    .select();

  if (insTeamErr) {
    console.warn('Supabase initial team seed notice:', insTeamErr);
  }

  // 4. Seed partners
  const { data: insertedPartners, error: insPartErr } = await supabase
    .from('partners')
    .upsert(initialPartners.map(mapPartnerToDB), { onConflict: 'id', ignoreDuplicates: true })
    .select();

  if (insPartErr) {
    console.warn('Supabase initial partners seed notice:', insPartErr);
  }

  return {
    pkgs: insertedPkgs || [],
    svcs: insertedServices || [],
    team: insertedTeam || [],
    parts: insertedPartners || []
  };
}

function subscribePublicRealtime() {
  if (!supabase || publicRealtimeSubscribed) return;
  publicRealtimeSubscribed = true;

  supabase
    .channel('public:trevvelo-catalog')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'packages' }, (payload) => {
      if (payload.eventType === 'INSERT') {
        const created = mapPackageFromDB(payload.new);
        if (!store.packages.some(p => p.id === created.id)) {
          store.packages.push(created);
        }
      } else if (payload.eventType === 'UPDATE') {
        const updated = mapPackageFromDB(payload.new);
        const index = store.packages.findIndex(p => p.id === updated.id);
        if (index !== -1) store.packages[index] = updated;
      } else if (payload.eventType === 'DELETE') {
        const deletedId = Number(payload.old.id);
        store.packages = store.packages.filter(p => p.id !== deletedId);
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, (payload) => {
      if (payload.eventType === 'INSERT') {
        const created = mapTeamFromDB(payload.new);
        if (!store.teamMembers.some(m => m.id === created.id)) {
          store.teamMembers.push(created);
        }
      } else if (payload.eventType === 'UPDATE') {
        const updated = mapTeamFromDB(payload.new);
        const index = store.teamMembers.findIndex(m => m.id === updated.id);
        if (index !== -1) store.teamMembers[index] = updated;
      } else if (payload.eventType === 'DELETE') {
        store.teamMembers = store.teamMembers.filter(m => m.id !== payload.old.id);
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'partners' }, (payload) => {
      if (payload.eventType === 'INSERT') {
        const created = mapPartnerFromDB(payload.new);
        if (!store.partners.some(p => p.id === created.id)) {
          store.partners.push(created);
        }
      } else if (payload.eventType === 'UPDATE') {
        const updated = mapPartnerFromDB(payload.new);
        const index = store.partners.findIndex(p => p.id === updated.id);
        if (index !== -1) store.partners[index] = updated;
      } else if (payload.eventType === 'DELETE') {
        store.partners = store.partners.filter(p => p.id !== payload.old.id);
      }
    })
    .subscribe();
}

function subscribeAdminBookingsRealtime() {
  if (!supabase || bookingsChannel) return;

  bookingsChannel = supabase
    .channel('private:trevvelo-bookings')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
      if (payload.eventType === 'INSERT') {
        const newBooking = mapBookingFromDB(payload.new);
        if (!store.bookings.some(b => b.id === newBooking.id)) {
          store.bookings.unshift(newBooking);
        }
      } else if (payload.eventType === 'UPDATE') {
        const updated = mapBookingFromDB(payload.new);
        const index = store.bookings.findIndex(b => b.id === updated.id);
        if (index !== -1) store.bookings[index] = updated;
      } else if (payload.eventType === 'DELETE') {
        store.bookings = store.bookings.filter(b => b.id !== payload.old.id);
      }
    })
    .subscribe();
}

async function loadPublicBookingCounts() {
  if (!supabase || !isSupabaseConfigured()) return;

  try {
    const { data, error } = await supabase.rpc('get_program_booking_counts');
    if (!error && Array.isArray(data)) {
      const nextCounts: Record<number, number> = {};
      for (const row of data) {
        if (row && row.package_id != null) {
          nextCounts[Number(row.package_id)] = Number(row.reserved_count || 0);
        }
      }
      store.programReservationCounts = nextCounts;
    }
  } catch {
    // RPC optional until SQL schema is updated
  }
}

export async function loadAdminBookings(): Promise<void> {
  if (!supabase || !isSupabaseConfigured()) return;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      clearPrivateBookings();
      return;
    }

    const { data: bks, error: bkErr } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (!bkErr && bks) {
      store.bookings = bks.map(mapBookingFromDB);
      subscribeAdminBookingsRealtime();
    } else if (bkErr) {
      console.warn('Admin bookings load notice:', bkErr.message);
    }
  } catch (err) {
    console.warn('Failed loading admin bookings:', err);
  }
}

export function clearPrivateBookings(): void {
  if (isSupabaseConfigured()) {
    store.bookings = [];
    if (typeof window !== 'undefined') {
      localStorage.removeItem('rnd_bookings_v1');
    }
  }
  if (supabase && bookingsChannel) {
    supabase.removeChannel(bookingsChannel);
    bookingsChannel = null;
  }
}

export async function initializeStore() {
  if (!supabase || !isSupabaseConfigured()) {
    store.isSupabaseConnected = false;
    return;
  }

  if (initPromise) return initPromise;

  initPromise = (async () => {
    store.isLoading = true;
    store.syncError = '';

    try {
      const [
        { data: pkgs, error: pkgErr },
        { data: team, error: teamErr },
        { data: svcs, error: svcErr },
        { data: parts, error: partErr },
        { data: sessionData }
      ] = await Promise.all([
        supabase.from('packages').select('*').order('id', { ascending: true }),
        supabase.from('team_members').select('*'),
        supabase.from('services').select('*').order('id', { ascending: true }),
        supabase.from('partners').select('*'),
        supabase.auth.getSession()
      ]);

      if (pkgErr || teamErr || svcErr || partErr) {
        console.warn('Supabase query notices:', { pkgErr, teamErr, svcErr, partErr });
      }

      const publicReadsClean = !pkgErr && !teamErr && !svcErr && !partErr;
      const allPublicTablesEmpty =
        publicReadsClean &&
        (pkgs?.length ?? 0) === 0 &&
        (team?.length ?? 0) === 0 &&
        (svcs?.length ?? 0) === 0 &&
        (parts?.length ?? 0) === 0;

      let duplicatePkgIdsToClean: number[] = [];

      if (allPublicTablesEmpty && sessionData?.session) {
        const seeded = await seedEmptySupabaseDatabase();
        if (seeded) {
          store.packages = deduplicatePackages(seeded.pkgs.map(mapPackageFromDB)).unique;
          store.teamMembers = seeded.team.map(mapTeamFromDB);
          store.partners = seeded.parts.map(mapPartnerFromDB);
          if (seeded.svcs.length > 0) {
            store.services = seeded.svcs.map(mapServiceFromDB);
          }
        }
      } else {
        // Always treat Supabase as source of truth (even when a table has 0 rows)
        if (!pkgErr && pkgs) {
          const mappedPkgs = pkgs.map(mapPackageFromDB);
          const { unique, duplicateIds } = deduplicatePackages(mappedPkgs);
          store.packages = unique;
          duplicatePkgIdsToClean = duplicateIds;
        }
        if (!teamErr && team) {
          store.teamMembers = team.map(mapTeamFromDB);
        }
        if (!partErr && parts) {
          store.partners = parts.map(mapPartnerFromDB);
        }
        if (!svcErr && svcs && svcs.length > 0) {
          store.services = svcs.map(mapServiceFromDB);
        }
      }

      store.isSupabaseConnected = publicReadsClean;
      subscribePublicRealtime();

      if (sessionData?.session) {
        await loadAdminBookings();

        // Re-evaluate duplicate seeded packages using loaded bookings and safely prune unreferenced duplicates
        if (!pkgErr && pkgs && duplicatePkgIdsToClean.length > 0) {
          const mappedPkgs = pkgs.map(mapPackageFromDB);
          const { unique, duplicateIds } = deduplicatePackages(mappedPkgs, store.bookings);
          store.packages = unique;
          const unreferencedDupIds = duplicateIds.filter(
            dupId => !store.bookings.some(b => b.packageId === dupId)
          );
          if (unreferencedDupIds.length > 0) {
            await supabase.from('packages').delete().in('id', unreferencedDupIds);
          }
        }
      } else {
        clearPrivateBookings();
        await loadPublicBookingCounts();
      }
    } catch (err: any) {
      console.error('Failed initializing Supabase store:', err);
      store.syncError = err.message || 'Database connection error';
    } finally {
      store.isLoading = false;
    }
  })();

  return initPromise;
}

if (typeof window !== 'undefined') {
  initializeStore();
}

// ==============================================================================
// ACTIONS (Optimistic Local Update + Verified Supabase Persist)
// ==============================================================================

export const addProgram = async (pkg: Omit<RandonneeProgram, 'id'>) => {
  const maxId = store.packages.reduce((max, item) => (item.id > max ? item.id : max), 0);
  const tempId = maxId + 1;
  const newPkg: RandonneeProgram = {
    ...pkg,
    id: tempId,
    reviews: pkg.reviews || '1',
    rating: pkg.rating || '5.0'
  };
  store.packages.push(newPkg);

  if (supabase && isSupabaseConfigured()) {
    const dbPayload = mapPackageToDB(newPkg);
    const { data, error } = await supabase.from('packages').insert(dbPayload).select().single();
    if (error) {
      console.error('Failed saving program to Supabase:', error);
    } else if (data) {
      const saved = mapPackageFromDB(data);
      const idx = store.packages.findIndex(p => p.id === tempId);
      if (idx !== -1) {
        store.packages[idx] = saved;
      }
      return saved;
    }
  }

  return newPkg;
};

export const updateProgram = async (id: number, updated: Partial<RandonneeProgram>) => {
  const index = store.packages.findIndex(p => p.id === id);
  if (index !== -1) {
    store.packages[index] = { ...store.packages[index], ...updated } as RandonneeProgram;

    if (supabase && isSupabaseConfigured()) {
      const current = store.packages[index];
      const { error } = await supabase.from('packages').update(mapPackageToDB(current)).eq('id', id);
      if (error) {
        console.error('Failed updating program in Supabase:', error);
      }
    }
  }
};

export const deleteProgram = async (id: number) => {
  store.packages = store.packages.filter(p => p.id !== id);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('packages').delete().eq('id', id);
    if (error) {
      console.error('Failed deleting program from Supabase:', error);
    }
  }
};

// Compatibility aliases
export const addUmrahPackage = addProgram;
export const updateUmrahPackage = updateProgram;
export const deleteUmrahPackage = deleteProgram;

export const addBooking = async (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newBooking: Booking = {
    ...booking,
    id: `RND-2026-${randNum}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  if (supabase && isSupabaseConfigured()) {
    const validIds = new Set(store.packages.map(p => p.id));
    const { error } = await supabase.from('bookings').insert(mapBookingToDB(newBooking, validIds));
    if (error) {
      console.error('Failed saving booking to Supabase:', error);
    } else {
      const prevCount = store.programReservationCounts[newBooking.packageId] ?? 0;
      store.programReservationCounts[newBooking.packageId] = prevCount + 1;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData?.session) {
      store.bookings.unshift(newBooking);
    }
  } else {
    store.bookings.unshift(newBooking);
  }

  return newBooking;
};

export const updateBookingStatus = async (id: string, status: Booking['status']) => {
  const index = store.bookings.findIndex(b => b.id === id);
  if (index !== -1) {
    store.bookings[index].status = status;

    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase
        .from('bookings')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) {
        console.error('Failed updating booking status in Supabase:', error);
      }
    }
  }
};

export const deleteBooking = async (id: string) => {
  store.bookings = store.bookings.filter(b => b.id !== id);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) {
      console.error('Failed deleting booking from Supabase:', error);
    }
  }
};

export const addTeamMember = async (member: Omit<TeamMember, 'id'>) => {
  const baseId = member.name.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'guide';
  const newMember: TeamMember = {
    ...member,
    id: store.teamMembers.some(m => m.id === baseId) ? `${baseId}-${Date.now().toString().slice(-4)}` : baseId
  };
  store.teamMembers.push(newMember);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('team_members').insert(mapTeamToDB(newMember));
    if (error) {
      console.error('Failed saving team member to Supabase:', error);
    }
  }

  return newMember;
};

export const updateTeamMember = async (id: string, updated: Partial<TeamMember>) => {
  const index = store.teamMembers.findIndex(m => m.id === id);
  if (index !== -1) {
    store.teamMembers[index] = { ...store.teamMembers[index], ...updated };

    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase
        .from('team_members')
        .update(mapTeamToDB(store.teamMembers[index]))
        .eq('id', id);
      if (error) {
        console.error('Failed updating team member in Supabase:', error);
      }
    }
  }
};

export const deleteTeamMember = async (id: string) => {
  store.teamMembers = store.teamMembers.filter(t => t.id !== id);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) {
      console.error('Failed deleting team member from Supabase:', error);
    }
  }
};

export const addPartner = async (partner: Omit<Partner, 'id' | 'initials'>) => {
  const baseId = partner.name.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'partner';
  const id = store.partners.some(p => p.id === baseId) ? `${baseId}-${Date.now().toString().slice(-4)}` : baseId;
  const initials = partner.name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase() || 'PR';
  const newPartner: Partner = {
    ...partner,
    id,
    initials
  };
  store.partners.push(newPartner);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('partners').insert(mapPartnerToDB(newPartner));
    if (error) {
      console.error('Failed saving partner to Supabase:', error);
    }
  }

  return newPartner;
};

export const updatePartner = async (id: string, updated: Partial<Partner>) => {
  const index = store.partners.findIndex(p => p.id === id);
  if (index !== -1) {
    const merged = { ...store.partners[index], ...updated };
    if (updated.name) {
      merged.initials = updated.name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase() || merged.initials;
    }
    store.partners[index] = merged;

    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase
        .from('partners')
        .update({
          initials: merged.initials,
          name: merged.name,
          name_ar: merged.nameAr || null,
          name_fr: merged.nameFr || null,
          type: merged.type,
          type_ar: merged.typeAr || null,
          type_fr: merged.typeFr || null,
          description: merged.desc,
          description_ar: merged.descAr || null,
          description_fr: merged.descFr || null,
          contract_id: merged.contractId
        })
        .eq('id', id);
      if (error) {
        console.error('Failed updating partner in Supabase:', error);
      }
    }
  }
};

export const deletePartner = async (id: string) => {
  store.partners = store.partners.filter(p => p.id !== id);

  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from('partners').delete().eq('id', id);
    if (error) {
      console.error('Failed deleting partner from Supabase:', error);
    }
  }
};

// Keep stub exports if any legacy module references them
export const addTransaction = async (txn: Omit<MoneyTransaction, 'id'>) => ({ ...txn, id: 'TXN-0' });
export const deleteTransaction = async (_id: string) => {};
export const addDestination = async (d: any) => d;
export const deleteDestination = async (_id: number) => {};
export const addService = async (s: any) => s;
export const deleteService = async (_id: number) => {};
