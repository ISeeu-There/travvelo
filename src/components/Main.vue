<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted } from "vue";
import { gsap } from "gsap";
import HeroSection from "./HeroSection.vue";
import TeamSection from "./TeamSection.vue";
import ProgramSection from "./ProgramSection.vue";
import DestinationList from "./DestinationList.vue";
import ServicesSection from "./ServicesSection.vue";
import ContactSection from "./ContactSection.vue";
import SponsorsSection from "./SponsorsSection.vue";
import ExpandedCardModal from "./ExpandedCardModal.vue";
import AllProgramsView from "./AllProgramsView.vue";
import AllTeamView from "./AllTeamView.vue";
import { useI18n } from "../i18n";
import { authState, initAuth } from "../auth";
import Dashboard from "./Dashboard.vue";
import AdminLogin from "./AdminLogin.vue";

type AppView = 'website' | 'programs' | 'team' | 'dashboard';

const getViewFromPath = (pathname: string): AppView => {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/admin' || normalized.startsWith('/admin/')) return 'dashboard';
  if (normalized === '/programs' || normalized.startsWith('/programs/')) return 'programs';
  if (normalized === '/team' || normalized.startsWith('/team/')) return 'team';
  return 'website';
};

const getPathFromView = (view: AppView): string => {
  if (view === 'dashboard') return '/admin';
  if (view === 'programs') return '/programs';
  if (view === 'team') return '/team';
  return '/';
};

const { locale, setLocale, t } = useI18n();

const currentView = ref<AppView>(
  typeof window !== 'undefined' ? getViewFromPath(window.location.pathname) : 'website'
);
const isAdminDrawerOpen = ref(false);

const navigateTo = (view: AppView, smoothTop = true) => {
  currentView.value = view;
  isAdminDrawerOpen.value = false;
  if (typeof window !== 'undefined') {
    const targetPath = getPathFromView(view);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view }, '', targetPath);
    }
    if (smoothTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
};

const handlePopState = () => {
  currentView.value = getViewFromPath(window.location.pathname);
  isAdminDrawerOpen.value = false;
};

// Active Card state for expansion
const activeCard = ref<{
  type: 'team' | 'program' | 'destination' | 'service';
  data: any;
  rect: DOMRect | null;
} | null>(null);

// Provide openCard function to all child components
const openCard = (type: 'team' | 'program' | 'destination' | 'service', data: any, event: MouseEvent) => {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  activeCard.value = { type, data, rect };
};
provide('openCard', openCard);

const closeCard = () => {
  activeCard.value = null;
};

const openAllPrograms = () => {
  activeCard.value = null;
  navigateTo('programs');
};
provide('openAllPrograms', openAllPrograms);

const openAllTeam = () => {
  activeCard.value = null;
  navigateTo('team');
};
provide('openAllTeam', openAllTeam);

// Spotlight tracking coordinates
const mouseX = ref(0);
const mouseY = ref(0);
const targetX = ref(0);
const targetY = ref(0);
const spotlightStyle = ref({
  transform: 'translate3d(0px, 0px, 0px)',
  opacity: '0'
});

const onMouseMove = (e: MouseEvent) => {
  targetX.value = e.clientX;
  targetY.value = e.clientY;
  spotlightStyle.value.opacity = '1';
};

// Smooth mouse spotlight follow loop
let mouseFrameId: number | null = null;
const updateMousePosition = () => {
  // LERP logic for premium high-quality soft inertia
  mouseX.value += (targetX.value - mouseX.value) * 0.1;
  mouseY.value += (targetY.value - mouseY.value) * 0.1;
  
  spotlightStyle.value.transform = `translate3d(${mouseX.value - 120}px, ${mouseY.value - 120}px, 0px)`;
  mouseFrameId = requestAnimationFrame(updateMousePosition);
};

// Floating Navigation state
const lastScrollTop = ref(0);
const navbarVisible = ref(true);
const scrollProgress = ref(0);
const activeSection = ref('hero');

const handleScroll = () => {
  const st = window.pageYOffset || document.documentElement.scrollTop;
  
  // Keep navbar always fixed and visible when scrolling down or up
  navbarVisible.value = true;
  lastScrollTop.value = st <= 0 ? 0 : st;

  // Reading progress
  const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  scrollProgress.value = height > 0 ? (winScroll / height) * 100 : 0;

  // Section tracker for active visual highlighter
  const sections = ['hero', 'team', 'programs', 'destinations', 'services', 'contact'];
  for (const sec of sections) {
    const el = document.getElementById(sec);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 180 && rect.bottom >= 180) {
        activeSection.value = sec;
        break;
      }
    }
  }
};

const smoothScrollTo = (id: string, e: Event) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
    activeSection.value = id;
  }
};

onMounted(() => {
  initAuth();
  window.addEventListener('popstate', handlePopState);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('scroll', handleScroll, { passive: true });
  mouseFrameId = requestAnimationFrame(updateMousePosition);

  // Enforce light/white theme only
  document.documentElement.classList.remove('dark-mode', 'dark');
  document.body.classList.remove('dark-mode', 'dark');
  localStorage.removeItem('theme');

  if (currentView.value === 'website') {
    // Smooth page intro timeline
    gsap.from('.parent > div', {
      opacity: 0,
      scale: 0.94,
      y: 40,
      rotation: () => Math.random() * 3 - 1.5, // slight rotation
      filter: 'blur(8px)',
      stagger: 0.1,
      duration: 1.1,
      ease: 'power3.out',
      clearProps: 'all'
    });

    // Self-drawing logo path logic (handled beautifully in CSS as well, reinforced here with GSAP)
    gsap.fromTo('.logo-path, .logo-path-accent', 
      { strokeDashoffset: 100 }, 
      { strokeDashoffset: 0, duration: 1.5, stagger: 0.2, ease: 'power2.out' }
    );

    // Premium clip-path reveal of the hero image
    gsap.fromTo('.hero__bg img', 
      { clipPath: 'inset(100% 0 0 0)', scale: 1.2 }, 
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1.05, duration: 1.8, ease: 'power4.inOut', delay: 0.2 }
    );

    // Destination cards stagger entrance on load
    gsap.from('.dest-card', {
      opacity: 0,
      y: 60,
      scale: 0.9,
      stagger: 0.15,
      duration: 1.2,
      ease: 'power3.out',
      delay: 0.8
    });
  }
});

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState);
  window.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('scroll', handleScroll);
  if (mouseFrameId) cancelAnimationFrame(mouseFrameId);
});
</script>

<template>
  <div class="min-h-screen w-full bg-[#F8F6F3] transition-colors duration-300 relative overflow-x-hidden">
    <!-- Global Premium Spotlight Glow follow -->
    <div class="spotlight-follow" :style="spotlightStyle"></div>

    <!-- Floating Active Premium Navigation bar (hidden when authenticated inside full-bleed Admin Dashboard) -->
    <header
      v-if="currentView !== 'dashboard' || !authState.user"
      class="floating-navbar"
      :class="{ 'navbar-hidden': !navbarVisible }"
    >
      <div class="navbar-wrapper">
        <!-- Mobile Menu button (only on mobile when signed in on Admin view) -->
        <button
          v-if="currentView === 'dashboard' && authState.user"
          type="button"
          class="nav-admin-menu-btn"
          :aria-expanded="isAdminDrawerOpen"
          :aria-label="t('dashboard.menu')"
          @click="isAdminDrawerOpen = !isAdminDrawerOpen"
        >
          <svg v-if="!isAdminDrawerOpen" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          <span>{{ t('dashboard.menu') }}</span>
        </button>

        <!-- Single Brand Logo & Name -->
        <button
          type="button"
          @click="navigateTo('website')"
          class="navbar-brand-group cursor-pointer bg-transparent border-none p-0 text-left shrink-0"
        >
          <svg class="brand-logo" viewBox="0 0 50 50">
            <path class="logo-path" d="M15 15 L25 35 L35 15" stroke="#F5A623" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <path class="logo-path-accent" d="M10 22 L25 40 L40 22" stroke="#E8951A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.7"/>
          </svg>
          <span class="brand-name text-xl font-extrabold tracking-tight">{{ t('nav.logo') }}</span>
        </button>

        <div class="nav-right-group">
          <!-- Language switcher on public website, programs, or unauthenticated /admin login -->
          <div v-if="currentView !== 'dashboard' || !authState.user" dir="ltr" class="lang-switcher">
            <button 
              @click="setLocale('en')" 
              :class="{ active: locale === 'en' }"
              class="lang-btn"
            >
              EN
            </button>
            <button 
              @click="setLocale('fr')" 
              :class="{ active: locale === 'fr' }"
              class="lang-btn"
            >
              FR
            </button>
            <button 
              @click="setLocale('ar')" 
              :class="{ active: locale === 'ar' }"
              class="lang-btn lang-btn-ar"
            >
              AR
            </button>
          </div>

          <div class="nav-cta-wrap flex items-center gap-2">
            <button
              v-if="currentView === 'programs' || currentView === 'team'"
              @click="navigateTo('website')"
              class="px-3.5 py-1.5 text-xs font-bold rounded-full transition-all duration-200 border border-[#E5E0D8] bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              ← {{ t('programs.backHome') }}
            </button>
            <button
              v-if="currentView === 'dashboard'"
              @click="navigateTo('website')"
              class="px-3.5 py-1.5 text-xs font-bold rounded-full transition-all duration-200 border bg-amber-400 border-amber-400 text-slate-900 hover:bg-amber-500 cursor-pointer whitespace-nowrap shrink-0"
            >
              🌐 {{ t('nav.website') }}
            </button>
            <a href="#contact" @click="smoothScrollTo('contact', $event)" class="nav-premium-btn nav-consult-desktop" v-if="currentView === 'website'">
              {{ t('nav.consult') }}
            </a>
          </div>
        </div>
      </div>
      <!-- Bottom line reading progress -->
      <div class="scroll-progress-bar" :style="{ width: scrollProgress + '%' }"></div>
    </header>

    <div v-if="currentView === 'website'" class="parent">
      <!-- Section 1: Our Team -->
      <div class="div1">
         <TeamSection />
      </div>

      <!-- Section 2: Hero Banner -->
      <div class="div2">
          <HeroSection />
      </div>

      <!-- Section 3: Our Programs -->
      <div class="div3">
        <ProgramSection />
      </div>

      <!-- Section 4: Top Destinations -->
      <div class="div4">
        <DestinationList />
      </div>

      <!-- Section 5: Our Services -->
      <div class="div5">
        <ServicesSection />
      </div>

      <!-- Section 6: Contact Info & Footer -->
      <div class="div6">
        <ContactSection />
      </div>
    </div>

    <AllProgramsView v-else-if="currentView === 'programs'" />

    <AllTeamView v-else-if="currentView === 'team'" />

    <div v-else :class="authState.user ? 'dashboard-shell-wrap dashboard-shell-wrap--full' : 'dashboard-shell-wrap'">
      <div v-if="authState.isLoading" class="flex-1 flex items-center justify-center py-20">
        <div class="flex flex-col items-center gap-3 text-slate-500">
          <div class="w-9 h-9 rounded-full border-3 border-amber-400 border-t-transparent animate-spin"></div>
          <span class="text-xs font-bold tracking-wide uppercase">{{ t('auth.checkingSession') }}</span>
        </div>
      </div>
      <AdminLogin v-else-if="!authState.user" @back-home="navigateTo('website')" />
      <Dashboard v-else v-model:drawer-open="isAdminDrawerOpen" @go-website="navigateTo('website')" class="flex-1 min-h-0" />
    </div>

    <!-- Animated Sponsors/Partners Section -->
    <SponsorsSection v-if="currentView === 'website' || currentView === 'programs' || currentView === 'team'" />

    <!-- Fullscreen GSAP Expansion Overlay detailed pages -->
    <ExpandedCardModal :activeCard="activeCard" @close="closeCard" />
  </div>
</template>

<style scoped>
/* Floating Navbar Stylings */
.floating-navbar {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: 95%;
  max-width: 1200px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(229, 224, 216, 0.75);
  border-radius: 30px;
  z-index: 900;
  padding: 10px 24px;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 0.3s, border-color 0.3s;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
  overflow: hidden; /* Clips the inner progress bar to match the rounded pill shape perfectly */
}

.floating-navbar.navbar-hidden {
  transform: translate(-50%, -100px);
}

.navbar-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.navbar-brand-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-admin-menu-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  border: none;
  box-shadow: 0 4px 12px rgba(245, 166, 35, 0.25);
  transition: transform 0.18s ease;
  flex-shrink: 0;
}

.nav-admin-menu-btn:active {
  transform: scale(0.96);
}

@media (min-width: 1024px) {
  .nav-admin-menu-btn {
    display: none;
  }
}

.brand-logo {
  width: 24px;
  height: 24px;
}

.brand-name {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: -0.5px;
  color: var(--color-dark);
}

.nav-links {
  display: flex;
  gap: 24px;
}

@media (max-width: 768px) {
  .nav-links {
    display: none; /* Hide on mobile/tablet */
  }
}

.nav-links a {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text-light);
  transition: color 0.2s, transform 0.2s;
  position: relative;
  padding: 4px 0;
}

.nav-links a:hover, .nav-links a.active {
  color: var(--color-dark);
}

.nav-links a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--color-primary);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.3s ease;
}

.nav-links a:hover::after, .nav-links a.active::after {
  transform: scaleX(1);
  transform-origin: left;
}

.nav-premium-btn {
  font-size: 0.8rem;
  font-weight: 700;
  background: var(--color-dark);
  color: white;
  padding: 8px 18px;
  border-radius: 20px;
  transition: background 0.2s, transform 0.2s;
}

.nav-premium-btn:hover {
  background: var(--color-primary);
  color: var(--color-dark);
  transform: translateY(-1px);
}

.scroll-progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--color-primary);
  transition: width 0.1s ease-out;
}

/* Mouse cursor Spotlight style */
.spotlight-follow {
  position: fixed;
  top: 0;
  left: 0;
  width: 240px;
  height: 240px;
  background: radial-gradient(circle, rgba(245, 166, 35, 0.08) 0%, rgba(245, 166, 35, 0) 70%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 850;
  mix-blend-mode: screen;
}

/* Base grid styling */
.parent {
  padding-top: 90px !important; /* Space for floating navbar */
  transition: filter 0.5s;
}

.dashboard-shell-wrap {
  width: 100%;
  min-height: 100vh;
  padding: 96px 16px 32px;
  display: flex;
  flex-direction: column;
}

.dashboard-shell-wrap--full {
  padding: 0;
  min-height: 100vh;
}

@media (min-width: 1024px) {
  .dashboard-shell-wrap--full {
    height: 100vh;
    overflow: hidden;
  }
}

/* Nav right group, Language Switcher & Buttons */
.nav-right-group {
  display: flex;
  align-items: center;
  gap: 16px;
}

.lang-switcher {
  display: flex;
  align-items: center;
  background: #F1EBE3;
  border: 1px solid rgba(229, 224, 216, 0.8);
  border-radius: 30px;
  padding: 3px;
  gap: 4px;
}

.lang-btn {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 700;
  color: var(--color-text-light);
  padding: 4px 12px;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  text-transform: uppercase;
  background: transparent;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.lang-btn:hover {
  color: var(--color-dark);
}

.lang-btn.active {
  background: var(--color-dark);
  color: var(--color-white);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.lang-btn-ar {
  font-family: sans-serif;
}

/* Responsive adjustments for narrow viewports */
@media (max-width: 640px) {
  .nav-consult-desktop {
    display: none;
  }
}

@media (max-width: 480px) {
  .parent {
    padding-top: 70px !important;
  }
  .floating-navbar {
    padding: 6px 10px;
    width: 96%;
    top: 8px;
  }
  .brand-name {
    font-size: 0.85rem;
  }
  .brand-logo {
    width: 18px;
    height: 18px;
  }
  .nav-right-group {
    gap: 6px;
  }
  .lang-switcher {
    padding: 1.5px;
    gap: 1.5px;
  }
  .lang-btn {
    padding: 2px 6px;
    font-size: 9px;
  }
}

/* Styling matches parent grids in style.css */
</style>
