-- ==============================================================================
-- TRIPORA TRAVEL - COMPLETE SUPABASE POSTGRESQL SCHEMA & INITIAL DATA SEED
-- ==============================================================================
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. CREATE TABLES
-- ==============================================================================

-- 2.1 Umrah Packages
CREATE TABLE IF NOT EXISTS public.packages (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    tagline TEXT NOT NULL DEFAULT 'Experience a premium peaceful pilgrimage',
    tagline_ar TEXT,
    tagline_fr TEXT,
    price TEXT NOT NULL,
    price_val TEXT NOT NULL,
    duration TEXT NOT NULL DEFAULT '15 Days / 14 Nights',
    duration_ar TEXT,
    duration_fr TEXT,
    rating TEXT DEFAULT '5.0',
    reviews TEXT DEFAULT '1',
    image TEXT NOT NULL,
    makkah_hotel TEXT NOT NULL,
    makkah_hotel_ar TEXT,
    makkah_hotel_fr TEXT,
    makkah_dist TEXT NOT NULL,
    makkah_dist_ar TEXT,
    makkah_dist_fr TEXT,
    madinah_hotel TEXT NOT NULL,
    madinah_hotel_ar TEXT,
    madinah_hotel_fr TEXT,
    madinah_dist TEXT NOT NULL,
    madinah_dist_ar TEXT,
    madinah_dist_fr TEXT,
    flight TEXT NOT NULL,
    flight_ar TEXT,
    flight_fr TEXT,
    itinerary JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.2 Destinations
CREATE TABLE IF NOT EXISTS public.destinations (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    image TEXT NOT NULL,
    location TEXT NOT NULL,
    location_ar TEXT,
    location_fr TEXT,
    key TEXT NOT NULL,
    region_key TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 Team Members / Guides
CREATE TABLE IF NOT EXISTS public.team_members (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    role_ar TEXT,
    role_fr TEXT,
    image TEXT NOT NULL,
    bio TEXT NOT NULL,
    bio_ar TEXT,
    bio_fr TEXT,
    languages TEXT NOT NULL,
    experience_years TEXT NOT NULL,
    countries_visited INTEGER DEFAULT 0,
    fav_dest TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 Value Services
CREATE TABLE IF NOT EXISTS public.services (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    title_ar TEXT,
    title_fr TEXT,
    icon TEXT NOT NULL DEFAULT '✈️',
    key TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.5 Partners
CREATE TABLE IF NOT EXISTS public.partners (
    id TEXT PRIMARY KEY,
    initials TEXT NOT NULL,
    name TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    type TEXT NOT NULL,
    type_ar TEXT,
    type_fr TEXT,
    description TEXT,
    description_ar TEXT,
    description_fr TEXT,
    contract_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.6 Bookings / Pilgrims Queue
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    package_id BIGINT REFERENCES public.packages(id) ON DELETE SET NULL,
    package_name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    client_email TEXT,
    departure_date TEXT NOT NULL,
    pilgrims_count INTEGER NOT NULL DEFAULT 1,
    room_preference TEXT NOT NULL DEFAULT 'double',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'cancelled', 'completed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.7 Money Transactions / Cashflow Ledger
CREATE TABLE IF NOT EXISTS public.money_transactions (
    id TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    description_ar TEXT,
    type TEXT NOT NULL CHECK (type IN ('revenue', 'expense')),
    amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    category TEXT NOT NULL DEFAULT 'Umrah Package',
    deal_reference TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. STORAGE BUCKET FOR IMAGES & AVATARS
-- ==============================================================================
-- Insert public storage bucket for avatars and travel images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('tripora-images', 'tripora-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS: Allow anyone to view images
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'tripora-images');

-- Storage RLS: Allow public/authenticated upload to bucket
CREATE POLICY "Public Upload Access" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'tripora-images');

CREATE POLICY "Public Update Access" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'tripora-images');

CREATE POLICY "Public Delete Access" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'tripora-images');

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.money_transactions ENABLE ROW LEVEL SECURITY;

-- 4.1 Packages policies (Public Read, All for Anon/Auth)
CREATE POLICY "Packages are viewable by everyone" ON public.packages FOR SELECT USING (true);
CREATE POLICY "Packages are manageable by everyone" ON public.packages FOR ALL USING (true) WITH CHECK (true);

-- 4.2 Destinations policies
CREATE POLICY "Destinations are viewable by everyone" ON public.destinations FOR SELECT USING (true);
CREATE POLICY "Destinations are manageable by everyone" ON public.destinations FOR ALL USING (true) WITH CHECK (true);

-- 4.3 Team Members policies
CREATE POLICY "Team members are viewable by everyone" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Team members are manageable by everyone" ON public.team_members FOR ALL USING (true) WITH CHECK (true);

-- 4.4 Services policies
CREATE POLICY "Services are viewable by everyone" ON public.services FOR SELECT USING (true);
CREATE POLICY "Services are manageable by everyone" ON public.services FOR ALL USING (true) WITH CHECK (true);

-- 4.5 Partners policies
CREATE POLICY "Partners are viewable by everyone" ON public.partners FOR SELECT USING (true);
CREATE POLICY "Partners are manageable by everyone" ON public.partners FOR ALL USING (true) WITH CHECK (true);

-- 4.6 Bookings policies (Clients can create bookings, Everyone can manage)
CREATE POLICY "Bookings are viewable by everyone" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Bookings can be inserted by anyone" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Bookings can be managed by anyone" ON public.bookings FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Bookings can be deleted by anyone" ON public.bookings FOR DELETE USING (true);

-- 4.7 Money Transactions policies
CREATE POLICY "Transactions are viewable by everyone" ON public.money_transactions FOR SELECT USING (true);
CREATE POLICY "Transactions are manageable by everyone" ON public.money_transactions FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- 5. REALTIME REPLICATION (For live dashboard updates)
-- ==============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.packages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.destinations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.team_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.services;
ALTER PUBLICATION supabase_realtime ADD TABLE public.partners;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.money_transactions;

-- ==============================================================================
-- 6. INITIAL DATA SEEDING
-- ==============================================================================

-- 6.1 Packages Seed
INSERT INTO public.packages (id, name, name_ar, name_fr, tagline, tagline_ar, tagline_fr, price, price_val, duration, duration_ar, duration_fr, rating, reviews, image, makkah_hotel, makkah_hotel_ar, makkah_hotel_fr, makkah_dist, makkah_dist_ar, makkah_dist_fr, madinah_hotel, madinah_hotel_ar, madinah_hotel_fr, madinah_dist, madinah_dist_ar, madinah_dist_fr, flight, flight_ar, flight_fr, itinerary)
VALUES 
(
  1,
  'Economic Umrah Package',
  'باقة العمرة الاقتصادية',
  'Formule Omra Économique',
  'Premium value, ultimate peace of mind, and direct flights',
  'توفير متميز مع راحة وخدمة متكاملة',
  'Rapport qualité-prix exceptionnel et vols directs',
  '165,000 DZD',
  '165,000 DZD',
  '15 Days / 14 Nights',
  '15 يومًا / 14 ليلة',
  '15 Jours / 14 Nuits',
  '4.7',
  '124',
  'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?auto=format&fit=crop&w=600&q=80',
  'Al Kiswah Towers (★★★)',
  'أبراج الكسوة (★ ★ ★)',
  'Al Kiswah Towers (★ ★ ★)',
  '1200m from Haram (Free 24/7 Shuttle)',
  '1200 متر عن الحرم (حافلات مجانية 24/7)',
  '1200m du Haram (Navette Gratuite 24h/24)',
  'Al Shourfah Hotel (★★★)',
  'فندق الشرفة (★ ★ ★)',
  'Al Shourfah Hotel (★ ★ ★)',
  '250m from Masjid an-Nabawi',
  '250 متر عن المسجد النبوي الشريف',
  '250m de la Mosquée du Prophète',
  'Air Algérie (Direct Flight Algiers - Jeddah)',
  'الخطوط الجوية الجزائرية (رحلة مباشرة: الجزائر - جدة)',
  'Air Algérie (Vol Direct Alger - Djeddah)',
  '[
    {"day": "Day 1", "dayAr": "اليوم 1", "dayFr": "Jour 1", "title": "Arrival & Check-in", "titleAr": "الوصول والاستقرار", "titleFr": "Arrivée & Installation", "desc": "Arrival at Jeddah Airport, transfer to Makkah in air-conditioned coaches, check-in at Al Kiswah Towers, and perform your Umrah rites.", "descAr": "الوصول بمشيئة الله إلى مطار جدة الدولي، الانتقال إلى مكة المكرمة بالباص السياحي المريح، استلام الغرف في فندق أبراج الكسوة وأداء مناسك العمرة.", "descFr": "Arrivée à l''Aéroport de Djeddah, transfert à La Mecque, installation à l''hôtel Al Kiswah Towers et accomplissement de la Omra."},
    {"day": "Day 2-7", "dayAr": "اليوم 2 - 7", "dayFr": "Jour 2-7", "title": "Makkah Devotion & Ziyarat", "titleAr": "إقامة مكة المكرمة", "titleFr": "Prières & Visites à La Mecque", "desc": "Enjoy prayers in the Holy Sanctuary. Included is a guided group trip to historical sites (Jabal Thawr, Jabal al-Nour, Arafat, Mina).", "descAr": "التفرغ للعبادة والصلاة في الحرم المكي الشريف، مع رحلة مخصصة لزيارة جبل ثور، جبل عرفات، ومزدلفة ومنى.", "descFr": "Consacrez votre temps à la prière au Haram. Une excursion guidée est incluse pour visiter les lieux saints historiques."}
  ]'::jsonb
),
(
  2,
  'Comfort Umrah Package',
  'باقة العمرة المريحة',
  'Formule Omra Confort',
  'Ideal distance, upgraded hotels, and guided ziyarats',
  'مسافة مثالية، فنادق راقية، وزيارات إضافية متكاملة',
  'Proximité idéale, hôtels de standing supérieur et guides expérimentés',
  '210,000 DZD',
  '210,000 DZD',
  '15 Days / 14 Nights',
  '15 يومًا / 14 ليلة',
  '15 Jours / 14 Nuits',
  '4.8',
  '96',
  'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=600&q=80',
  'Anjum Makkah (★★★★)',
  'فندق أنجم مكة (★ ★ ★ ★)',
  'Anjum Makkah (★ ★ ★ ★)',
  '350m from Haram courtyard (Walking distance)',
  '350 متر عن ساحة الحرم (مشياً على الأقدام)',
  '350m de l''esplanade du Haram',
  'Saja Al Madinah (★★★★)',
  'سجى المدينة (★ ★ ★ ★)',
  'Saja Al Madinah (★ ★ ★ ★)',
  '180m from Masjid an-Nabawi (North Area)',
  '180 متر عن المسجد النبوي الشريف (المنطقة الشمالية)',
  '180m de la Mosquée du Prophète',
  'Air Algérie (Direct Flight Alger - Madinah / Return Jeddah)',
  'الخطوط الجوية الجزائرية (الجزائر - المدينة / جدة - الجزائر)',
  'Air Algérie (Alger - Médine / Retour Djeddah)',
  '[
    {"day": "Day 1", "dayAr": "اليوم 1", "dayFr": "Jour 1", "title": "Direct Landing in Madinah", "titleAr": "الوصول المباشر للمدينة", "titleFr": "Arrivée à Médine", "desc": "Land directly in Madinah Airport. Transfer to Saja Al Madinah, rest, and visit the Prophet''s Holy Mosque.", "descAr": "الوصول المباشر إلى مطار المدينة المنورة الدولي. الانتقال إلى فندق سجى المدينة والاستراحة ثم زيارة المسجد النبوي الشريف للسلام على النبي ﷺ.", "descFr": "Arrivée directe à l''Aéroport de Médine. Transfert à l''hôtel, repos et salut au Prophète ﷺ."}
  ]'::jsonb
),
(
  3,
  'Premium VIP Umrah Package',
  'باقة العمرة الفاخرة VIP',
  'Formule Omra VIP Premium',
  '5-Star luxury, front-row Haram views, and private transfers',
  'إقامة ملكية 5 نجوم، إطلالة مباشرة على الكعبة، وتدبير متكامل',
  'Luxe 5 Étoiles, vue panoramique sur le Haram et transferts privés',
  '340,000 DZD',
  '340,000 DZD',
  '15 Days / 14 Nights',
  '15 يومًا / 14 ليلة',
  '15 Jours / 14 Nuits',
  '4.9',
  '48',
  'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&w=600&q=80',
  'Pullman ZamZam Makkah (★★★★★)',
  'بواَمان زمزم مكة (★ ★ ★ ★ ★)',
  'Pullman ZamZam Makkah (★ ★ ★ ★ ★)',
  '0m inside Abraj Al Bait (Directly on the Haram)',
  '0 متر داخل أبراج البيت (إطلالة مباشرة على ساحة الحرم)',
  '0m dans les Abraj Al Bait (Face au Haram)',
  'Anwar Al Madinah Mövenpick (★★★★★)',
  'أنوار المدينة موفنبيك (★ ★ ★ ★ ★)',
  'Anwar Al Madinah Mövenpick (★ ★ ★ ★ ★)',
  '0m on Haram courtyard (Integrated mall access)',
  '0 متر على ساحة المسجد النبوي الشريف',
  '0m de la cour de la Mosquée du Prophète',
  'Saudi Arabian Airlines (Direct Flight - Business Class options)',
  'الخطوط الجوية السعودية (رحلة مباشرة - خيار درجة الأعمال)',
  'Saudi Arabian Airlines (Vol Direct - Classe Affaires possible)',
  '[
    {"day": "Day 1", "dayAr": "اليوم 1", "dayFr": "Jour 1", "title": "VIP Welcome in Makkah", "titleAr": "استقبال كبار الشخصيات", "titleFr": "Accueil VIP", "desc": "Private VIP transfer from Jeddah Airport to Pullman ZamZam Makkah. Check-in to Premium rooms and enjoy priority assistance.", "descAr": "استقبال خاص في مطار جدة، نقل بسيارة VIP خاصة إلى فندق بولمان زمزم مكة. استلام الغرف الفاخرة المطلة والبدء في العبادة.", "descFr": "Accueil VIP personnalisé à l''aéroport et transfert privé haut de gamme vers l''hôtel."}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Reset sequence to avoid id collision on insert
SELECT setval('public.packages_id_seq', (SELECT MAX(id) FROM public.packages));

-- 6.2 Destinations Seed
INSERT INTO public.destinations (id, name, name_ar, name_fr, image, location, location_ar, location_fr, key, region_key)
VALUES
(1, 'Greece', 'اليونان', 'Grèce', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80', 'Europe', 'أوروبا', 'Europe', 'greece', 'europe'),
(2, 'Japan', 'اليابان', 'Japon', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80', 'Asia', 'آسيا', 'Asie', 'japan', 'asia'),
(3, 'Dubai', 'دبي', 'Dubaï', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80', 'Middle East', 'الشرق الأوسط', 'Moyen-Orient', 'dubai', 'middleEast'),
(4, 'Bali', 'بالي', 'Bali', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80', 'Indonesia', 'إندونيسيا', 'Indonésie', 'bali', 'indonesia')
ON CONFLICT (id) DO NOTHING;

SELECT setval('public.destinations_id_seq', (SELECT MAX(id) FROM public.destinations));

-- 6.3 Team Members Seed
INSERT INTO public.team_members (id, name, role, role_ar, role_fr, image, bio, bio_ar, bio_fr, languages, experience_years, countries_visited, fav_dest)
VALUES
('yassine', 'Yassine B.', 'Founder & CEO', 'المؤسس والمدير التنفيذي', 'Fondateur & Directeur Général', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', 'Yassine is an explorer and entrepreneur with over 15 years in luxury tourism. Having traversed 6 continents, his mission is to build highly curated journeys that respect local ecosystems.', 'ياسين مستكشف ورائد أعمال يتمتع بخبرة تزيد عن 15 عامًا في مجال السياحة الفاخرة. بعد أن طاف بـ 6 قارات، تتمثل مهمته في بناء رحلات منسقة للغاية تحترم النظم البيئية المحلية.', 'Yassine est un explorateur et entrepreneur avec plus de 15 ans d''expérience dans le tourisme de luxe. Ayant parcouru 6 continents, sa mission est de concevoir des voyages sur mesure d''exception.', 'Arabic, French, English, Spanish', '15 Years', 84, 'Kyoto, Japan'),
('lina', 'Lina D.', 'Travel Planner', 'مخططة رحلات', 'Planificatrice de Voyages', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', 'Lina specializes in custom European retreats and cultural getaways. Her attention to detail and relationships with boutique hotels ensures a flawless trip.', 'تتخصص لينا في تخطيط العطلات الأوروبية المخصصة والملاذات الثقافية. اهتمامها الكبير بالتفاصيل وعلاقاتها مع الفنادق الراقية يضمن رحلة مثالية خالية من العيوب.', 'Lina est spécialisée dans les retraites européennes sur mesure et les escapades culturelles. Son sens du détail assure un voyage absolument parfait.', 'French, English, Italian', '6 Years', 32, 'Amalfi Coast, Greece'),
('amine', 'Amine K.', 'Experience Manager', 'مدير التجارب والرحلات الاستكشافية', 'Responsable des Expériences', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', 'Amine leads our physical exploration routes and verifies each local guide. If you are doing an alpine assault, Amine personally coordinates the safety packets.', 'يقود أمين مسارات الاستكشاف والرحلات المغامرة بنفسه ويشرف على انتقاء المرشدين المحليين الأكفاء لضمان السلامة الكاملة والتشويق.', 'Amine dirige nos itinéraires d''exploration physique et valide chaque guide local. Il coordonne personnellement les protocoles de sécurité.', 'Arabic, English, Berber', '8 Years', 22, 'Atlas Mountains, Algeria')
ON CONFLICT (id) DO NOTHING;

-- 6.4 Services Seed
INSERT INTO public.services (id, title, title_ar, title_fr, icon, key, description)
VALUES
(1, 'Flight Booking', 'حجز رحلات الطيران', 'Réservation de Vols', '✈️', 'flight', 'Priority access, best fares, and direct connections.'),
(2, 'Hotel Reservation', 'حجز الفنادق الفاخرة', 'Réservation d''Hôtels', '🏨', 'hotel', 'Curated 5-star and boutique hotels globally.'),
(3, 'Visa Assistance', 'تسهيل وإصدار التأشيرات', 'Assistance Visa', '🎫', 'visa', 'Fast processing and document compliance assistance.'),
(4, 'Travel Insurance', 'تأمين السفر الدولي', 'Assurance Voyage', '🛡️', 'insurance', 'Comprehensive coverage for medical and flight assistance.'),
(5, 'Tour Guides', 'مرشدون سياحيون محليون', 'Guides Touristiques', '🗺️', 'guides', 'Certified guides to give you deep cultural access.'),
(6, '24/7 Support', 'دعم وإرشاد على مدار 24/7', 'Support 24h/24', '📞', 'support', 'Live assistance at every point of your journey.')
ON CONFLICT (id) DO NOTHING;

SELECT setval('public.services_id_seq', (SELECT MAX(id) FROM public.services));

-- 6.5 Partners Seed
INSERT INTO public.partners (id, initials, name, name_ar, name_fr, type, type_ar, type_fr, description, description_ar, description_fr, contract_id)
VALUES
('airalgeria', 'AA', 'Air Algérie', 'الخطوط الجوية الجزائرية', 'Air Algérie', 'National Air Carrier', 'الناقل الجوي الوطني المعتمد', 'Transporteur Aérien National', 'Exclusive discounts of up to 15% on flight tickets for Tripora Premium customers.', 'رحلات مباشرة وحصرية وتخفيضات تصل إلى 15% لجميع درجات الحجز لعملاء تريفيو المتميزين.', 'Remises exclusives allant jusqu''à 15% sur les billets pour les clients Tripora.', 'TRV-1025'),
('airfrance', 'AF', 'Air France', 'الخطوط الجوية الفرنسية', 'Air France', 'Global Airline Partner', 'شريك الطيران العالمي', 'Partenaire Aérien Mondial', 'Priority boarding and complimentary lounge access worldwide.', 'أولوية صعود الطائرة، ودخول مجاني لصالات كبار الشخصيات حول العالم للدرجات الأولى.', 'Embarquement prioritaire et accès gratuit aux salons VIP du monde entier.', 'TRV-1026'),
('sheraton', 'SH', 'Sheraton Hotels', 'فنادق شيراتون العالمية', 'Sheraton Hotels', 'Luxury Lodging Partner', 'شريك الإقامة الفاخرة المعتمد', 'Partenaire Hébergement de Luxe', 'Complimentary room upgrades and early check-ins for Tripora guests.', 'ترقية مجانية للغرف والترقيات الفورية وتسجيل وصول مبكر ومغادرة متأخرة في جميع فنادق السلسلة.', 'Surclassements de chambre gratuits et arrivées anticipées pour nos clients.', 'TRV-2054')
ON CONFLICT (id) DO NOTHING;

-- 6.6 Bookings Seed
INSERT INTO public.bookings (id, package_id, package_name, client_name, client_phone, client_email, departure_date, pilgrims_count, room_preference, status, notes, created_at)
VALUES
('UMR-2026-8841', 1, 'Economic Umrah Package', 'Amir Bensaid', '0552148769', 'amir.b@example.com', '2026-08-15', 2, 'double', 'pending', 'Requested near-Haram room if possible.', '2026-07-19 14:32:00+00'),
('UMR-2026-1049', 3, 'Premium VIP Umrah Package', 'Fatma Zahra Haddad', '0661998471', 'f.haddad@example.com', '2026-09-02', 4, 'quad', 'approved', 'Elderly pilgrim needs wheel chair assistance.', '2026-07-20 01:12:00+00')
ON CONFLICT (id) DO NOTHING;

-- 6.7 Transactions Seed
INSERT INTO public.money_transactions (id, description, description_ar, type, amount, date, category, deal_reference, created_at)
VALUES
('TXN-101', 'Booking Advance Payment - Amir Bensaid', 'دفعة مقدمة للحجز - أمير بن سعيد', 'revenue', 150000.00, '2026-07-19', 'Umrah Package', '0552148769', '2026-07-19 14:35:00+00'),
('TXN-102', 'Pullman ZamZam Makkah Room Deposit', 'مستحقات حجز فندق بولمان زمزم مكة', 'expense', 95000.00, '2026-07-20', 'Hotel Booking', NULL, '2026-07-20 02:00:00+00'),
('TXN-103', 'VIP Package Full Payment - Fatma Zahra', 'دفعة كاملة لباقة كبار الشخصيات - فاطمة الزهراء', 'revenue', 1360000.00, '2026-07-20', 'Umrah Package', '0661998471', '2026-07-20 03:15:00+00')
ON CONFLICT (id) DO NOTHING;
