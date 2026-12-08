-- ==============================================================================
-- TRIPORA RANDONNÉE - COMPLETE SUPABASE POSTGRESQL SCHEMA & INITIAL DATA SEED
-- ==============================================================================
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. CREATE TABLES
-- ==============================================================================

-- 2.1 Randonnée Programs (Feeds both Top Destinations / Memories & Nos Programmes)
CREATE TABLE IF NOT EXISTS public.packages (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    tagline TEXT NOT NULL DEFAULT 'Guided mountain expedition and nature immersion',
    tagline_ar TEXT,
    tagline_fr TEXT,
    price TEXT NOT NULL,
    price_val TEXT NOT NULL,
    duration TEXT NOT NULL DEFAULT '1 Day / Summit',
    duration_ar TEXT,
    duration_fr TEXT,
    location TEXT DEFAULT 'Djurdjura, Kabylie',
    location_ar TEXT,
    location_fr TEXT,
    difficulty TEXT NOT NULL DEFAULT 'Moderate',
    elevation TEXT DEFAULT '1,850 m',
    distance_km TEXT DEFAULT '12 km',
    show_in_top_destinations BOOLEAN NOT NULL DEFAULT true,
    show_in_programs BOOLEAN NOT NULL DEFAULT true,
    rating TEXT DEFAULT '4.9',
    reviews TEXT DEFAULT '18',
    image TEXT NOT NULL,
    itinerary JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.2 Team Members / Guides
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
    phone TEXT NOT NULL DEFAULT '+213 555 123 456',
    email TEXT NOT NULL DEFAULT 'guides@trevvelo.com',
    languages TEXT NOT NULL,
    experience_years TEXT NOT NULL,
    countries_visited INTEGER DEFAULT 0,
    fav_dest TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 Services (Randonnée focused)
CREATE TABLE IF NOT EXISTS public.services (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    title_ar TEXT,
    title_fr TEXT,
    icon TEXT NOT NULL DEFAULT '🥾',
    key TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 Sponsors & Partners (Nos Alliances & Partenaires)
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

-- 2.5 Users / Program Reservations
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    package_id BIGINT REFERENCES public.packages(id) ON DELETE SET NULL,
    package_name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    age INTEGER,
    gender TEXT DEFAULT 'male' CHECK (gender IN ('male', 'female')),
    marital_status TEXT DEFAULT 'single' CHECK (marital_status IN ('single', 'married')),
    departure_date TEXT NOT NULL,
    pilgrims_count INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'cancelled', 'completed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. STORAGE BUCKET FOR IMAGES & AVATARS
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('tripora-images', 'tripora-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'tripora-images');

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
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Packages are viewable by everyone" ON public.packages FOR SELECT USING (true);
CREATE POLICY "Packages are manageable by everyone" ON public.packages FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Team members are viewable by everyone" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Team members are manageable by everyone" ON public.team_members FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Services are viewable by everyone" ON public.services FOR SELECT USING (true);
CREATE POLICY "Services are manageable by everyone" ON public.services FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Partners are viewable by everyone" ON public.partners FOR SELECT USING (true);
CREATE POLICY "Partners are manageable by everyone" ON public.partners FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Bookings are viewable by everyone" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Bookings can be inserted by anyone" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Bookings can be managed by anyone" ON public.bookings FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Bookings can be deleted by anyone" ON public.bookings FOR DELETE USING (true);

-- ==============================================================================
-- 5. REALTIME REPLICATION
-- ==============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.packages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.team_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.services;
ALTER PUBLICATION supabase_realtime ADD TABLE public.partners;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
