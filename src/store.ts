import { reactive, watch } from 'vue';
import { supabase, isSupabaseConfigured } from './supabase';

// Types
export interface UmrahPackage {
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
  rating: string;
  reviews: string;
  image: string;
  makkahHotel: string;
  makkahHotelAr?: string;
  makkahHotelFr?: string;
  makkahDist: string;
  makkahDistAr?: string;
  makkahDistFr?: string;
  madinahHotel: string;
  madinahHotelAr?: string;
  madinahHotelFr?: string;
  madinahDist: string;
  madinahDistAr?: string;
  madinahDistFr?: string;
  flight: string;
  flightAr?: string;
  flightFr?: string;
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

export interface Booking {
  id: string;
  packageId: number;
  packageName: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  departureDate: string;
  pilgrimsCount: number;
  roomPreference: string;
  status: 'pending' | 'approved' | 'cancelled' | 'completed';
  createdAt: string;
  notes?: string;
}

export interface MoneyTransaction {
  id: string;
  description: string;
  descriptionAr?: string;
  type: 'revenue' | 'expense';
  amount: number; // in DZD
  date: string;
  category: string;
  dealReference?: string; // option link to a phone number or booking reference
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

// Initial Seeds (used if offline / before Supabase initialization)
const initialPackages: UmrahPackage[] = [
  {
    id: 1,
    name: 'Economic Umrah Package',
    nameAr: 'باقة العمرة الاقتصادية',
    nameFr: 'Formule Omra Économique',
    tagline: 'Premium value, ultimate peace of mind, and direct flights',
    taglineAr: 'توفير متميز مع راحة وخدمة متكاملة',
    taglineFr: 'Rapport qualité-prix exceptionnel et vols directs',
    price: '165,000 DZD',
    priceVal: '165,000 DZD',
    duration: '15 Days / 14 Nights',
    durationAr: '15 يومًا / 14 ليلة',
    durationFr: '15 Jours / 14 Nuits',
    rating: '4.7',
    reviews: '124',
    image: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=600&q=80',
    makkahHotel: 'Al Kiswah Towers (★★★)',
    makkahHotelAr: 'أبراج الكسوة (★ ★ ★)',
    makkahHotelFr: 'Al Kiswah Towers (★ ★ ★)',
    makkahDist: '1200m from Haram (Free 24/7 Shuttle)',
    makkahDistAr: '1200 متر عن الحرم (حافلات مجانية 24/7)',
    makkahDistFr: '1200m du Haram (Navette Gratuite 24h/24)',
    madinahHotel: 'Al Shourfah Hotel (★★★)',
    madinahHotelAr: 'فندق الشرفة (★ ★ ★)',
    madinahHotelFr: 'Al Shourfah Hotel (★ ★ ★)',
    madinahDist: '250m from Masjid an-Nabawi',
    madinahDistAr: '250 متر عن المسجد النبوي الشريف',
    madinahDistFr: '250m de la Mosquée du Prophète',
    flight: 'Air Algérie (Direct Flight Algiers - Jeddah)',
    flightAr: 'الخطوط الجوية الجزائرية (رحلة مباشرة: الجزائر - جدة)',
    flightFr: 'Air Algérie (Vol Direct Alger - Djeddah)',
    itinerary: [
      {
        day: 'Day 1',
        dayAr: 'اليوم 1',
        dayFr: 'Jour 1',
        title: 'Arrival & Check-in',
        titleAr: 'الوصول والاستقرار',
        titleFr: 'Arrivée & Installation',
        desc: 'Arrival at Jeddah Airport, transfer to Makkah in air-conditioned coaches, check-in at Al Kiswah Towers, and perform your Umrah rites.',
        descAr: 'الوصول بمشيئة الله إلى مطار جدة الدولي، الانتقال إلى مكة المكرمة بالباص السياحي المريح، استلام الغرف في فندق أبراج الكسوة وأداء مناسك العمرة.',
        descFr: 'Arrivée à l\'Aéroport de Djeddah, transfert à La Mecque, installation à l\'hôtel Al Kiswah Towers et accomplissement de la Omra.'
      },
      {
        day: 'Day 2-7',
        dayAr: 'اليوم 2 - 7',
        dayFr: 'Jour 2-7',
        title: 'Makkah Devotion & Ziyarat',
        titleAr: 'إقامة مكة المكرمة',
        titleFr: 'Prières & Visites à La Mecque',
        desc: 'Enjoy prayers in the Holy Sanctuary. Included is a guided group trip to historical sites (Jabal Thawr, Jabal al-Nour, Arafat, Mina).',
        descAr: 'التفرغ للعبادة والصلاة في الحرم المكي الشريف، مع رحلة مخصصة لزيارة جبل ثور، جبل عرفات، ومزدلفة ومنى.',
        descFr: 'Consacrez votre temps à la prière au Haram. Une excursion guidée est incluse pour visiter les lieux saints historiques.'
      }
    ]
  },
  {
    id: 2,
    name: 'Comfort Umrah Package',
    nameAr: 'باقة العمرة المريحة',
    nameFr: 'Formule Omra Confort',
    tagline: 'Ideal distance, upgraded hotels, and guided ziyarats',
    taglineAr: 'مسافة مثالية، فنادق راقية، وزيارات إضافية متكاملة',
    taglineFr: 'Proximité idéale, hôtels de standing supérieur et guides expérimentés',
    price: '210,000 DZD',
    priceVal: '210,000 DZD',
    duration: '15 Days / 14 Nights',
    durationAr: '15 يومًا / 14 ليلة',
    durationFr: '15 Jours / 14 Nuits',
    rating: '4.8',
    reviews: '96',
    image: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=600&q=80',
    makkahHotel: 'Anjum Makkah (★★★★)',
    makkahHotelAr: 'فندق أنجم مكة (★ ★ ★ ★)',
    makkahHotelFr: 'Anjum Makkah (★ ★ ★ ★)',
    makkahDist: '350m from Haram courtyard (Walking distance)',
    makkahDistAr: '350 متر عن ساحة الحرم (مشياً على الأقدام)',
    makkahDistFr: '350m de l\'esplanade du Haram',
    madinahHotel: 'Saja Al Madinah (★★★★)',
    madinahHotelAr: 'سجى المدينة (★ ★ ★ ★)',
    madinahHotelFr: 'Saja Al Madinah (★ ★ ★ ★)',
    madinahDist: '180m from Masjid an-Nabawi (North Area)',
    madinahDistAr: '180 متر عن المسجد النبوي الشريف (المنطقة الشمالية)',
    madinahDistFr: '180m de la Mosquée du Prophète',
    flight: 'Air Algérie (Direct Flight Alger - Madinah / Return Jeddah)',
    flightAr: 'الخطوط الجوية الجزائرية (الجزائر - المدينة / جدة - الجزائر)',
    flightFr: 'Air Algérie (Alger - Médine / Retour Djeddah)',
    itinerary: [
      {
        day: 'Day 1',
        dayAr: 'اليوم 1',
        dayFr: 'Jour 1',
        title: 'Direct Landing in Madinah',
        titleAr: 'الوصول المباشر للمدينة',
        titleFr: 'Arrivée à Médine',
        desc: 'Land directly in Madinah Airport. Transfer to Saja Al Madinah, rest, and visit the Prophet\'s Holy Mosque.',
        descAr: 'الوصول المباشر إلى مطار المدينة المنورة الدولي. الانتقال إلى فندق سجى المدينة والاستراحة ثم زيارة المسجد النبوي الشريف للسلام على النبي ﷺ.',
        descFr: 'Arrivée directe à l\'Aéroport de Médine. Transfert à l\'hôtel, repos et salut au Prophète ﷺ.'
      }
    ]
  },
  {
    id: 3,
    name: 'Premium VIP Umrah Package',
    nameAr: 'باقة العمرة الفاخرة VIP',
    nameFr: 'Formule Omra VIP Premium',
    tagline: '5-Star luxury, front-row Haram views, and private transfers',
    taglineAr: 'إقامة ملكية 5 نجوم، إطلالة مباشرة على الكعبة، وتدبير متكامل',
    taglineFr: 'Luxe 5 Étoiles, vue panoramique sur le Haram et transferts privés',
    price: '340,000 DZD',
    priceVal: '340,000 DZD',
    duration: '15 Days / 14 Nights',
    durationAr: '15 يومًا / 14 ليلة',
    durationFr: '15 Jours / 14 Nuits',
    rating: '4.9',
    reviews: '48',
    image: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=600&q=80',
    makkahHotel: 'Pullman ZamZam Makkah (★★★★★)',
    makkahHotelAr: 'بواَمان زمزم مكة (★ ★ ★ ★ ★)',
    makkahHotelFr: 'Pullman ZamZam Makkah (★ ★ ★ ★ ★)',
    makkahDist: '0m inside Abraj Al Bait (Directly on the Haram)',
    makkahDistAr: '0 متر داخل أبراج البيت (إطلالة مباشرة على ساحة الحرم)',
    makkahDistFr: '0m dans les Abraj Al Bait (Face au Haram)',
    madinahHotel: 'Anwar Al Madinah Mövenpick (★★★★★)',
    madinahHotelAr: 'أنوار المدينة موفنبيك (★ ★ ★ ★ ★)',
    madinahHotelFr: 'Anwar Al Madinah Mövenpick (★ ★ ★ ★ ★)',
    madinahDist: '0m on Haram courtyard (Integrated mall access)',
    madinahDistAr: '0 متر على ساحة المسجد النبوي الشريف',
    madinahDistFr: '0m de la cour de la Mosquée du Prophète',
    flight: 'Saudi Arabian Airlines (Direct Flight - Business Class options)',
    flightAr: 'الخطوط الجوية السعودية (رحلة مباشرة - خيار درجة الأعمال)',
    flightFr: 'Saudi Arabian Airlines (Vol Direct - Classe Affaires possible)',
    itinerary: [
      {
        day: 'Day 1',
        dayAr: 'اليوم 1',
        dayFr: 'Jour 1',
        title: 'VIP Welcome in Makkah',
        titleAr: 'استقبال كبار الشخصيات',
        titleFr: 'Accueil VIP',
        desc: 'Private VIP transfer from Jeddah Airport to Pullman ZamZam Makkah. Check-in to Premium rooms and enjoy priority assistance.',
        descAr: 'استقبال خاص في مطار جدة، نقل بسيارة VIP خاصة إلى فندق بولمان زمزم مكة. استلام الغرف الفاخرة المطلة والبدء في العبادة.',
        descFr: 'Accueil VIP personnalisé à l\'aéroport et transfert privé haut de gamme vers l\'hôtel.'
      }
    ]
  }
];

const initialDestinations: Destination[] = [
  {
    id: 1,
    name: 'Greece',
    nameAr: 'اليونان',
    nameFr: 'Grèce',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80',
    location: 'Europe',
    locationAr: 'أوروبا',
    locationFr: 'Europe',
    key: 'greece',
    regionKey: 'europe'
  },
  {
    id: 2,
    name: 'Japan',
    nameAr: 'اليابان',
    nameFr: 'Japon',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    location: 'Asia',
    locationAr: 'آسيا',
    locationFr: 'Asie',
    key: 'japan',
    regionKey: 'asia'
  },
  {
    id: 3,
    name: 'Dubai',
    nameAr: 'دبي',
    nameFr: 'Dubaï',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
    location: 'Middle East',
    locationAr: 'الشرق الأوسط',
    locationFr: 'Moyen-Orient',
    key: 'dubai',
    regionKey: 'middleEast'
  },
  {
    id: 4,
    name: 'Bali',
    nameAr: 'بالي',
    nameFr: 'Bali',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
    location: 'Indonesia',
    locationAr: 'إندونيسيا',
    locationFr: 'Indonésie',
    key: 'bali',
    regionKey: 'indonesia'
  }
];

const initialTeam: TeamMember[] = [
  {
    id: 'yassine',
    name: 'Yassine B.',
    role: 'Founder & CEO',
    roleAr: 'المؤسس والمدير التنفيذي',
    roleFr: 'Fondateur & Directeur Général',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    bio: 'Yassine is an explorer and entrepreneur with over 15 years in luxury tourism. Having traversed 6 continents, his mission is to build highly curated journeys that respect local ecosystems.',
    bioAr: 'ياسين مستكشف ورائد أعمال يتمتع بخبرة تزيد عن 15 عامًا في مجال السياحة الفاخرة. بعد أن طاف بـ 6 قارات، تتمثل مهمته في بناء رحلات منسقة للغاية تحترم النظم البيئية المحلية.',
    bioFr: 'Yassine est un explorateur et entrepreneur avec plus de 15 ans d\'expérience dans le tourisme de luxe. Ayant parcouru 6 continents, sa mission est de concevoir des voyages sur mesure d\'exception.',
    languages: 'Arabic, French, English, Spanish',
    experienceYears: '15 Years',
    countriesVisited: 84,
    favDest: 'Kyoto, Japan'
  },
  {
    id: 'lina',
    name: 'Lina D.',
    role: 'Travel Planner',
    roleAr: 'مخططة رحلات',
    roleFr: 'Planificatrice de Voyages',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    bio: 'Lina specializes in custom European retreats and cultural getaways. Her attention to detail and relationships with boutique hotels ensures a flawless trip.',
    bioAr: 'تتخصص لينا في تخطيط العطلات الأوروبية المخصصة والملاذات الثقافية. اهتمامها الكبير بالتفاصيل وعلاقاتها مع الفنادق الراقية يضمن رحلة مثالية خالية من العيوب.',
    bioFr: 'Lina est spécialisée dans les retraites européennes sur mesure et les escapades culturelles. Son sens du détail assure un voyage absolument parfait.',
    languages: 'French, English, Italian',
    experienceYears: '6 Years',
    countriesVisited: 32,
    favDest: 'Amalfi Coast, Greece'
  },
  {
    id: 'amine',
    name: 'Amine K.',
    role: 'Experience Manager',
    roleAr: 'مدير التجارب والرحلات الاستكشافية',
    roleFr: 'Responsable des Expériences',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    bio: 'Amine leads our physical exploration routes and verifies each local guide. If you are doing an alpine assault, Amine personally coordinates the safety packets.',
    bioAr: 'يقود أمين مسارات الاستكشاف والرحلات المغامرة بنفسه ويشرف على انتقاء المرشدين المحليين الأكفاء لضمان السلامة الكاملة والتشويق.',
    bioFr: 'Amine dirige nos itinéraires d\'exploration physique et valide chaque guide local. Il coordonne personnellement les protocoles de sécurité.',
    languages: 'Arabic, English, Berber',
    experienceYears: '8 Years',
    countriesVisited: 22,
    favDest: 'Atlas Mountains, Algeria'
  }
];

const initialServices: ServiceItem[] = [
  { id: 1, title: 'Flight Booking', titleAr: 'حجز رحلات الطيران', titleFr: 'Réservation de Vols', icon: '✈️', key: 'flight', description: 'Priority access, best fares, and direct connections.' },
  { id: 2, title: 'Hotel Reservation', titleAr: 'حجز الفنادق الفاخرة', titleFr: 'Réservation d\'Hôtels', icon: '🏨', key: 'hotel', description: 'Curated 5-star and boutique hotels globally.' },
  { id: 3, title: 'Visa Assistance', titleAr: 'تسهيل وإصدار التأشيرات', titleFr: 'Assistance Visa', icon: '🎫', key: 'visa', description: 'Fast processing and document compliance assistance.' },
  { id: 4, title: 'Travel Insurance', titleAr: 'تأمين السفر الدولي', titleFr: 'Assurance Voyage', icon: '🛡️', key: 'insurance', description: 'Comprehensive coverage for medical and flight assistance.' },
  { id: 5, title: 'Tour Guides', titleAr: 'مرشدون سياحيون محليون', titleFr: 'Guides Touristiques', icon: '🗺️', key: 'guides', description: 'Certified guides to give you deep cultural access.' },
  { id: 6, title: '24/7 Support', titleAr: 'دعم وإرشاد على مدار 24/7', titleFr: 'Support 24h/24', icon: '📞', key: 'support', description: 'Live assistance at every point of your journey.' }
];

const initialPartners: Partner[] = [
  {
    id: 'airalgeria',
    initials: 'AA',
    name: 'Air Algérie',
    nameAr: 'الخطوط الجوية الجزائرية',
    nameFr: 'Air Algérie',
    type: 'National Air Carrier',
    typeAr: 'الناقل الجوي الوطني المعتمد',
    typeFr: 'Transporteur Aérien National',
    desc: 'Exclusive discounts of up to 15% on flight tickets for Tripora Premium customers.',
    descAr: 'رحلات مباشرة وحصرية وتخفيضات تصل إلى 15% لجميع درجات الحجز لعملاء تريفيو المتميزين.',
    descFr: 'Remises exclusives allant jusqu\'à 15% sur les billets pour les clients Tripora.',
    contractId: 'TRV-1025'
  },
  {
    id: 'airfrance',
    initials: 'AF',
    name: 'Air France',
    nameAr: 'الخطوط الجوية الفرنسية',
    nameFr: 'Air France',
    type: 'Global Airline Partner',
    typeAr: 'شريك الطيران العالمي',
    typeFr: 'Partenaire Aérien Mondial',
    desc: 'Priority boarding and complimentary lounge access worldwide.',
    descAr: 'أولوية صعود الطائرة، ودخول مجاني لصالات كبار الشخصيات حول العالم للدرجات الأولى.',
    descFr: 'Embarquement prioritaire et accès gratuit aux salons VIP du monde entier.',
    contractId: 'TRV-1026'
  },
  {
    id: 'sheraton',
    initials: 'SH',
    name: 'Sheraton Hotels',
    nameAr: 'فنادق شيراتون العالمية',
    nameFr: 'Sheraton Hotels',
    type: 'Luxury Lodging Partner',
    typeAr: 'شريك الإقامة الفاخرة المعتمد',
    typeFr: 'Partenaire Hébergement de Luxe',
    desc: 'Complimentary room upgrades and early check-ins for Tripora guests.',
    descAr: 'ترقية مجانية للغرف والترقيات الفورية وتسجيل وصول مبكر ومغادرة متأخرة في جميع فنادق السلسلة.',
    descFr: 'Surclassements de chambre gratuits et arrivées anticipées pour nos clients.',
    contractId: 'TRV-2054'
  }
];

const initialBookings: Booking[] = [
  {
    id: 'UMR-2026-8841',
    packageId: 1,
    packageName: 'Economic Umrah Package',
    clientName: 'Amir Bensaid',
    clientPhone: '0552148769',
    clientEmail: 'amir.b@example.com',
    departureDate: '2026-08-15',
    pilgrimsCount: 2,
    roomPreference: 'double',
    status: 'pending',
    createdAt: '2026-07-19T14:32:00Z',
    notes: 'Requested near-Haram room if possible.'
  },
  {
    id: 'UMR-2026-1049',
    packageId: 3,
    packageName: 'Premium VIP Umrah Package',
    clientName: 'Fatma Zahra Haddad',
    clientPhone: '0661998471',
    clientEmail: 'f.haddad@example.com',
    departureDate: '2026-09-02',
    pilgrimsCount: 4,
    roomPreference: 'quad',
    status: 'approved',
    createdAt: '2026-07-20T01:12:00Z',
    notes: 'Elderly pilgrim needs wheel chair assistance.'
  }
];

const initialTransactions: MoneyTransaction[] = [
  {
    id: 'TXN-101',
    description: 'Booking Advance Payment - Amir Bensaid',
    descriptionAr: 'دفعة مقدمة للحجز - أمير بن سعيد',
    type: 'revenue',
    amount: 150000,
    date: '2026-07-19',
    category: 'Umrah Package',
    dealReference: '0552148769'
  },
  {
    id: 'TXN-102',
    description: 'Pullman ZamZam Makkah Room Deposit',
    descriptionAr: 'مستحقات حجز فندق بولمان زمزم مكة',
    type: 'expense',
    amount: 95000,
    date: '2026-07-20',
    category: 'Hotel Booking'
  },
  {
    id: 'TXN-103',
    description: 'VIP Package Full Payment - Fatma Zahra',
    descriptionAr: 'دفعة كاملة لباقة كبار الشخصيات - فاطمة الزهراء',
    type: 'revenue',
    amount: 1360000,
    date: '2026-07-20',
    category: 'Umrah Package',
    dealReference: '0661998471'
  }
];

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

// Reactive store properties
export const store = reactive({
  packages: getStored<UmrahPackage[]>('trv_packages', initialPackages),
  bookings: getStored<Booking[]>('trv_bookings', initialBookings),
  destinations: getStored<Destination[]>('trv_destinations', initialDestinations),
  teamMembers: getStored<TeamMember[]>('trv_team', initialTeam),
  services: getStored<ServiceItem[]>('trv_services', initialServices),
  partners: getStored<Partner[]>('trv_partners', initialPartners),
  moneyTransactions: getStored<MoneyTransaction[]>('trv_transactions', initialTransactions),
  
  // Connection state
  isSupabaseConnected: isSupabaseConfigured(),
  isLoading: false,
  syncError: ''
});

// Watchers for immediate localStorage fallback persistence
watch(() => store.packages, (val) => {
  localStorage.setItem('trv_packages', JSON.stringify(val));
}, { deep: true });

watch(() => store.bookings, (val) => {
  localStorage.setItem('trv_bookings', JSON.stringify(val));
}, { deep: true });

watch(() => store.destinations, (val) => {
  localStorage.setItem('trv_destinations', JSON.stringify(val));
}, { deep: true });

watch(() => store.teamMembers, (val) => {
  localStorage.setItem('trv_team', JSON.stringify(val));
}, { deep: true });

watch(() => store.services, (val) => {
  localStorage.setItem('trv_services', JSON.stringify(val));
}, { deep: true });

watch(() => store.partners, (val) => {
  localStorage.setItem('trv_partners', JSON.stringify(val));
}, { deep: true });

watch(() => store.moneyTransactions, (val) => {
  localStorage.setItem('trv_transactions', JSON.stringify(val));
}, { deep: true });

// ==============================================================================
// SUPABASE DB DATA MAPPER HELPERS
// ==============================================================================
function mapPackageFromDB(row: any): UmrahPackage {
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
    duration: row.duration,
    durationAr: row.duration_ar,
    durationFr: row.duration_fr,
    rating: row.rating || '5.0',
    reviews: row.reviews || '0',
    image: row.image,
    makkahHotel: row.makkah_hotel,
    makkahHotelAr: row.makkah_hotel_ar,
    makkahHotelFr: row.makkah_hotel_fr,
    makkahDist: row.makkah_dist,
    makkahDistAr: row.makkah_dist_ar,
    makkahDistFr: row.makkah_dist_fr,
    madinahHotel: row.madinah_hotel,
    madinahHotelAr: row.madinah_hotel_ar,
    madinahHotelFr: row.madinah_hotel_fr,
    madinahDist: row.madinah_dist,
    madinahDistAr: row.madinah_dist_ar,
    madinahDistFr: row.madinah_dist_fr,
    flight: row.flight,
    flightAr: row.flight_ar,
    flightFr: row.flight_fr,
    itinerary: typeof row.itinerary === 'string' ? JSON.parse(row.itinerary) : (row.itinerary || [])
  };
}

function mapPackageToDB(pkg: UmrahPackage | Omit<UmrahPackage, 'id'>) {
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
    rating: pkg.rating || '5.0',
    reviews: pkg.reviews || '0',
    image: pkg.image,
    makkah_hotel: pkg.makkahHotel,
    makkah_hotel_ar: pkg.makkahHotelAr || null,
    makkah_hotel_fr: pkg.makkahHotelFr || null,
    makkah_dist: pkg.makkahDist,
    makkah_dist_ar: pkg.makkahDistAr || null,
    makkah_dist_fr: pkg.makkahDistFr || null,
    madinah_hotel: pkg.madinahHotel,
    madinah_hotel_ar: pkg.madinahHotelAr || null,
    madinah_hotel_fr: pkg.madinahHotelFr || null,
    madinah_dist: pkg.madinahDist,
    madinah_dist_ar: pkg.madinahDistAr || null,
    madinah_dist_fr: pkg.madinahDistFr || null,
    flight: pkg.flight,
    flight_ar: pkg.flightAr || null,
    flight_fr: pkg.flightFr || null,
    itinerary: pkg.itinerary
  };
}

function mapDestinationFromDB(row: any): Destination {
  return {
    id: Number(row.id),
    name: row.name,
    nameAr: row.name_ar,
    nameFr: row.name_fr,
    image: row.image,
    location: row.location,
    locationAr: row.location_ar,
    locationFr: row.location_fr,
    key: row.key,
    regionKey: row.region_key
  };
}

function mapDestinationToDB(dest: Destination | Omit<Destination, 'id'>) {
  return {
    name: dest.name,
    name_ar: dest.nameAr || null,
    name_fr: dest.nameFr || null,
    image: dest.image,
    location: dest.location,
    location_ar: dest.locationAr || null,
    location_fr: dest.locationFr || null,
    key: dest.key,
    region_key: dest.regionKey
  };
}

function mapTeamFromDB(row: any): TeamMember {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    roleAr: row.role_ar,
    roleFr: row.role_fr,
    image: row.image,
    bio: row.bio,
    bioAr: row.bio_ar,
    bioFr: row.bio_fr,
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
    languages: team.languages,
    experience_years: team.experienceYears,
    countries_visited: team.countriesVisited,
    fav_dest: team.favDest
  };
}

function mapBookingFromDB(row: any): Booking {
  return {
    id: row.id,
    packageId: Number(row.package_id),
    packageName: row.package_name,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    clientEmail: row.client_email,
    departureDate: row.departure_date,
    pilgrimsCount: Number(row.pilgrims_count || 1),
    roomPreference: row.room_preference || 'double',
    status: row.status || 'pending',
    notes: row.notes,
    createdAt: row.created_at
  };
}

function mapBookingToDB(b: Booking) {
  return {
    id: b.id,
    package_id: b.packageId,
    package_name: b.packageName,
    client_name: b.clientName,
    client_phone: b.clientPhone,
    client_email: b.clientEmail || null,
    departure_date: b.departureDate,
    pilgrims_count: b.pilgrimsCount,
    room_preference: b.roomPreference,
    status: b.status,
    notes: b.notes || null,
    created_at: b.createdAt
  };
}

function mapTransactionFromDB(row: any): MoneyTransaction {
  return {
    id: row.id,
    description: row.description,
    descriptionAr: row.description_ar,
    type: row.type,
    amount: Number(row.amount),
    date: row.date,
    category: row.category,
    dealReference: row.deal_reference
  };
}

function mapTransactionToDB(txn: MoneyTransaction) {
  return {
    id: txn.id,
    description: txn.description,
    description_ar: txn.descriptionAr || null,
    type: txn.type,
    amount: txn.amount,
    date: txn.date,
    category: txn.category,
    deal_reference: txn.dealReference || null
  };
}

// ==============================================================================
// ASYNC INITIALIZER & SUPABASE REALTIME SYNC
// ==============================================================================
export async function initializeStore() {
  if (!supabase || !isSupabaseConfigured()) {
    store.isSupabaseConnected = false;
    return;
  }

  store.isLoading = true;
  store.syncError = '';

  try {
    const [
      { data: pkgs, error: pkgErr },
      { data: dests, error: destErr },
      { data: team, error: teamErr },
      { data: servs, error: servErr },
      { data: parts, error: partErr },
      { data: bks, error: bkErr },
      { data: txns, error: txnErr }
    ] = await Promise.all([
      supabase.from('packages').select('*').order('id', { ascending: true }),
      supabase.from('destinations').select('*').order('id', { ascending: true }),
      supabase.from('team_members').select('*'),
      supabase.from('services').select('*').order('id', { ascending: true }),
      supabase.from('partners').select('*'),
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('money_transactions').select('*').order('created_at', { ascending: false })
    ]);

    const anyErr = pkgErr || destErr || teamErr || servErr || partErr || bkErr || txnErr;
    if (anyErr) {
      console.warn('Supabase query notices:', { pkgErr, destErr, teamErr, servErr, partErr, bkErr, txnErr });
    }

    if (pkgs && pkgs.length > 0) {
      store.packages = pkgs.map(mapPackageFromDB);
    }
    if (dests && dests.length > 0) {
      store.destinations = dests.map(mapDestinationFromDB);
    }
    if (team && team.length > 0) {
      store.teamMembers = team.map(mapTeamFromDB);
    }
    if (servs && servs.length > 0) {
      store.services = servs.map((s: any) => ({
        id: Number(s.id),
        title: s.title,
        titleAr: s.title_ar,
        titleFr: s.title_fr,
        icon: s.icon,
        key: s.key,
        description: s.description
      }));
    }
    if (parts && parts.length > 0) {
      store.partners = parts.map((p: any) => ({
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
      }));
    }
    if (bks && bks.length > 0) {
      store.bookings = bks.map(mapBookingFromDB);
    }
    if (txns && txns.length > 0) {
      store.moneyTransactions = txns.map(mapTransactionFromDB);
    }

    store.isSupabaseConnected = true;

    // Realtime channel subscriptions for bookings and transactions
    supabase
      .channel('public:bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const newBooking = mapBookingFromDB(payload.new);
          if (!store.bookings.some(b => b.id === newBooking.id)) {
            store.bookings.unshift(newBooking);
          }
        } else if (payload.eventType === 'UPDATE') {
          const updated = mapBookingFromDB(payload.new);
          const index = store.bookings.findIndex(b => b.id === updated.id);
          if (index !== -1) {
            store.bookings[index] = updated;
          }
        } else if (payload.eventType === 'DELETE') {
          store.bookings = store.bookings.filter(b => b.id !== payload.old.id);
        }
      })
      .subscribe();

  } catch (err: any) {
    console.error('Failed initializing Supabase store:', err);
    store.syncError = err.message || 'Database connection error';
  } finally {
    store.isLoading = false;
  }
}

// Auto-run initializer
if (typeof window !== 'undefined') {
  initializeStore();
}

// ==============================================================================
// ACTIONS (Optimistic Local Update + Supabase Persist)
// ==============================================================================

export const addUmrahPackage = async (pkg: Omit<UmrahPackage, 'id'>) => {
  const maxId = store.packages.reduce((max, item) => (item.id > max ? item.id : max), 0);
  const newPkg: UmrahPackage = {
    ...pkg,
    id: maxId + 1,
    reviews: pkg.reviews || '0',
    rating: pkg.rating || '5.0'
  };
  store.packages.push(newPkg);

  if (supabase && isSupabaseConfigured()) {
    try {
      const dbPayload = mapPackageToDB(newPkg);
      const { data } = await supabase.from('packages').insert(dbPayload).select().single();
      if (data) {
        newPkg.id = Number(data.id);
      }
    } catch (e) {
      console.warn('Failed saving package to Supabase:', e);
    }
  }

  return newPkg;
};

export const deleteUmrahPackage = async (id: number) => {
  store.packages = store.packages.filter(p => p.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('packages').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting package from Supabase:', e);
    }
  }
};

export const updateUmrahPackage = async (id: number, updated: Partial<UmrahPackage>) => {
  const index = store.packages.findIndex(p => p.id === id);
  if (index !== -1) {
    store.packages[index] = { ...store.packages[index], ...updated } as UmrahPackage;

    if (supabase && isSupabaseConfigured()) {
      try {
        const current = store.packages[index];
        await supabase.from('packages').update(mapPackageToDB(current)).eq('id', id);
      } catch (e) {
        console.warn('Failed updating package in Supabase:', e);
      }
    }
  }
};

export const addBooking = async (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newBooking: Booking = {
    ...booking,
    id: `UMR-2026-${randNum}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  store.bookings.unshift(newBooking);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('bookings').insert(mapBookingToDB(newBooking));
    } catch (e) {
      console.warn('Failed saving booking to Supabase:', e);
    }
  }

  return newBooking;
};

export const updateBookingStatus = async (id: string, status: Booking['status']) => {
  const index = store.bookings.findIndex(b => b.id === id);
  if (index !== -1) {
    store.bookings[index].status = status;

    if (supabase && isSupabaseConfigured()) {
      try {
        await supabase.from('bookings').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
      } catch (e) {
        console.warn('Failed updating booking status in Supabase:', e);
      }
    }
  }
};

export const deleteBooking = async (id: string) => {
  store.bookings = store.bookings.filter(b => b.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('bookings').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting booking from Supabase:', e);
    }
  }
};

export const addDestination = async (dest: Omit<Destination, 'id' | 'key' | 'regionKey'>) => {
  const maxId = store.destinations.reduce((max, item) => (item.id > max ? item.id : max), 0);
  const key = dest.name.toLowerCase().replace(/\s+/g, '-');
  const regionKey = (dest.location || 'global').toLowerCase().replace(/\s+/g, '-');
  const newDest: Destination = {
    ...dest,
    id: maxId + 1,
    key,
    regionKey
  };
  store.destinations.push(newDest);

  if (supabase && isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('destinations').insert(mapDestinationToDB(newDest)).select().single();
      if (data) {
        newDest.id = Number(data.id);
      }
    } catch (e) {
      console.warn('Failed saving destination to Supabase:', e);
    }
  }

  return newDest;
};

export const deleteDestination = async (id: number) => {
  store.destinations = store.destinations.filter(d => d.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('destinations').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting destination from Supabase:', e);
    }
  }
};

export const addTeamMember = async (member: Omit<TeamMember, 'id'>) => {
  const id = member.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const newMember: TeamMember = {
    ...member,
    id: store.teamMembers.some(m => m.id === id) ? `${id}-${Date.now().toString().slice(-4)}` : id
  };
  store.teamMembers.push(newMember);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('team_members').insert(mapTeamToDB(newMember));
    } catch (e) {
      console.warn('Failed saving team member to Supabase:', e);
    }
  }

  return newMember;
};

export const deleteTeamMember = async (id: string) => {
  store.teamMembers = store.teamMembers.filter(t => t.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('team_members').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting team member from Supabase:', e);
    }
  }
};

export const addService = async (service: Omit<ServiceItem, 'id' | 'key'>) => {
  const maxId = store.services.reduce((max, item) => (item.id > max ? item.id : max), 0);
  const key = service.title.toLowerCase().replace(/\s+/g, '-');
  const newService: ServiceItem = {
    ...service,
    id: maxId + 1,
    key
  };
  store.services.push(newService);

  if (supabase && isSupabaseConfigured()) {
    try {
      const { data } = await supabase.from('services').insert({
        title: service.title,
        title_ar: service.titleAr || null,
        title_fr: service.titleFr || null,
        icon: service.icon,
        key,
        description: service.description || null
      }).select().single();
      if (data) {
        newService.id = Number(data.id);
      }
    } catch (e) {
      console.warn('Failed saving service to Supabase:', e);
    }
  }

  return newService;
};

export const deleteService = async (id: number) => {
  store.services = store.services.filter(s => s.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('services').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting service from Supabase:', e);
    }
  }
};

export const addPartner = async (partner: Omit<Partner, 'id' | 'initials'>) => {
  const id = partner.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const initials = partner.name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();
  const newPartner: Partner = {
    ...partner,
    id,
    initials
  };
  store.partners.push(newPartner);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('partners').insert({
        id,
        initials,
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
      });
    } catch (e) {
      console.warn('Failed saving partner to Supabase:', e);
    }
  }

  return newPartner;
};

export const deletePartner = async (id: string) => {
  store.partners = store.partners.filter(p => p.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('partners').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting partner from Supabase:', e);
    }
  }
};

export const addTransaction = async (txn: Omit<MoneyTransaction, 'id'>) => {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const newTxn: MoneyTransaction = {
    ...txn,
    id: `TXN-${randNum}`
  };
  store.moneyTransactions.unshift(newTxn);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('money_transactions').insert(mapTransactionToDB(newTxn));
    } catch (e) {
      console.warn('Failed saving transaction to Supabase:', e);
    }
  }

  return newTxn;
};

export const deleteTransaction = async (id: string) => {
  store.moneyTransactions = store.moneyTransactions.filter(t => t.id !== id);

  if (supabase && isSupabaseConfigured()) {
    try {
      await supabase.from('money_transactions').delete().eq('id', id);
    } catch (e) {
      console.warn('Failed deleting transaction from Supabase:', e);
    }
  }
};
