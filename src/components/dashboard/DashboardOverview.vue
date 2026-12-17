<script setup lang="ts">
import { ref, computed } from 'vue';
import { store, getProgramReservationCount, type RandonneeProgram } from '../../store';
import { useI18n } from '../../i18n';
import heroAlpineImg from '../../assets/images/hero_dashboard_alpine_1797504557603.jpg';
import algeriaMapImg from '../../assets/images/algeria_trail_map_1797504559577.jpg';
import imgDjurdjura from '../../assets/images/trek_djurdjura_1796738248943.webp';

const { t, locale } = useI18n();

const emit = defineEmits<{
  (e: 'navigate', tab: 'overview' | 'users' | 'team' | 'programs' | 'sponsors'): void;
  (e: 'createProgram'): void;
}>();

const searchQuery = ref('');

const getLocName = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.nameAr || p.name;
  if (locale.value === 'fr') return p.nameFr || p.name;
  return p.name;
};

const getLocLocation = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.locationAr || p.location;
  if (locale.value === 'fr') return p.locationFr || p.location;
  return p.location;
};

const totalApplicants = computed(() => store.bookings.length);
const pendingApplicants = computed(() => store.bookings.filter(b => b.status === 'pending'));
const confirmedApplicants = computed(() => store.bookings.filter(b => b.status === 'approved' || b.status === 'completed'));

const activeProgramsCount = computed(() => store.packages.filter(p => p.showInPrograms).length);
const memoryHighlightsCount = computed(() => store.packages.filter(p => p.showInTopDestinations).length);

const programBreakdown = computed(() => {
  const maxReserved = Math.max(
    1,
    ...store.packages.map(p => getProgramReservationCount(p.id))
  );
  const q = searchQuery.value.trim().toLowerCase();

  return store.packages
    .filter((p) => {
      if (!q) return true;
      return (
        getLocName(p).toLowerCase().includes(q) ||
        getLocLocation(p).toLowerCase().includes(q) ||
        p.difficulty.toLowerCase().includes(q)
      );
    })
    .map(p => {
      const reserved = getProgramReservationCount(p.id);
      return {
        ...p,
        reserved,
        percent: Math.round((reserved / maxReserved) * 100)
      };
    });
});

// Interactive map trail markers anchored cleanly over Algeria geography
const mapPins = [
  { id: 'chrea', label: 'Chréa', top: '16%', left: '43%' },
  { id: 'djurdjura', label: 'Djurdjura', top: '15%', left: '53%' },
  { id: 'kherrata', label: 'Kherrata', top: '18%', left: '63%' },
  { id: 'tassili', label: 'Tassili', top: '66%', left: '62%' }
];

const handleHeroImgError = (e: Event) => {
  const img = e.target as HTMLImageElement | null;
  if (img && img.src !== imgDjurdjura) {
    img.src = imgDjurdjura;
  }
};

const handleThumbError = (e: Event) => {
  const img = e.target as HTMLImageElement | null;
  if (img && img.src !== imgDjurdjura) {
    img.src = imgDjurdjura;
  }
};
</script>

<template>
  <div class="ov-redesign animate-fade-in">
    <!-- Atmospheric Full-Bleed Hero Banner with Wavy Bottom Curve -->
    <section class="ov-hero">
      <img
        :src="heroAlpineImg"
        alt="Trevvelo mountain ridge sunrise"
        class="ov-hero-img"
        decoding="async"
        referrerpolicy="no-referrer"
        @error="handleHeroImgError"
      />
      <div class="ov-hero-scrim"></div>

      <div class="ov-hero-inner">
        <!-- Functional Search Input embedded in Hero -->
        <div class="ov-hero-search-row">
          <div class="ov-hero-search-wrap">
            <svg class="ov-hero-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('dashboard.hero.searchPlaceholder')"
              class="ov-hero-search-input"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="ov-hero-search-clear"
              aria-label="Clear search"
              @click="searchQuery = ''"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- Live Connection Chip (real state) -->
        <div class="ov-hero-status-chip">
          <span class="ov-status-indicator" :class="store.isSupabaseConnected ? 'is-online' : 'is-offline'"></span>
          <span>{{ store.isSupabaseConnected ? t('dashboard.hero.liveSync') : t('dashboard.hero.localMode') }}</span>
        </div>

        <h1 class="ov-hero-title">{{ t('dashboard.hero.welcome') }}</h1>
        <p class="ov-hero-subtitle">{{ t('dashboard.hero.subtitle') }}</p>

        <!-- Hand-drawn Warm Amber Wave Underline -->
        <svg class="ov-hero-squiggle" width="76" height="10" viewBox="0 0 76 10" fill="none" aria-hidden="true">
          <path d="M2 5 C 10 1, 18 9, 26 5 C 34 1, 42 9, 50 5 C 58 1, 66 9, 74 5" stroke="#F5A623" stroke-width="2.6" stroke-linecap="round" />
        </svg>
      </div>

      <!-- Smooth Wavy Bottom Cutout -->
      <svg class="ov-hero-wave" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,36 C320,82 620,6 980,32 C1200,48 1340,38 1440,20 L1440,72 L0,72 Z" fill="#F6F5F1" />
      </svg>
    </section>

    <!-- Main Content Container -->
    <div class="ov-body-wrap">
      <!-- 3 Pastel-Tinted Bento KPI Cards -->
      <div class="ov-kpi-grid">
        <!-- Card 1: Pending Confirmation (Mint Green) -->
        <button type="button" class="ov-kpi-card ov-kpi-card--mint" @click="emit('navigate', 'users')">
          <div class="ov-kpi-icon-circle ov-kpi-icon--mint" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </div>
          <div class="ov-kpi-content">
            <strong class="ov-kpi-number">{{ pendingApplicants.length }}</strong>
            <span class="ov-kpi-label">{{ t('dashboard.overview.awaitingTitle') }}</span>
          </div>
          <span class="ov-kpi-arrow" aria-hidden="true">→</span>
          <svg class="ov-kpi-deco" viewBox="0 0 140 70" fill="none" aria-hidden="true">
            <path d="M10 70 L55 24 L82 52 L106 32 L140 70 Z" fill="#16A34A" fill-opacity="0.08"/>
          </svg>
        </button>

        <!-- Card 2: Confirmed Participants (Warm Peach/Amber) -->
        <button type="button" class="ov-kpi-card ov-kpi-card--peach" @click="emit('navigate', 'users')">
          <div class="ov-kpi-icon-circle ov-kpi-icon--peach" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div class="ov-kpi-content">
            <strong class="ov-kpi-number">{{ confirmedApplicants.length }} / {{ totalApplicants }}</strong>
            <span class="ov-kpi-label">{{ t('dashboard.overview.confirmedTitle') }}</span>
          </div>
          <span class="ov-kpi-arrow" aria-hidden="true">→</span>
          <svg class="ov-kpi-deco" viewBox="0 0 140 70" fill="none" aria-hidden="true">
            <path d="M15 70 L65 20 L105 55 L140 30 L140 70 Z" fill="#EA580C" fill-opacity="0.09"/>
          </svg>
        </button>

        <!-- Card 3: Active Trails & Memories (Soft Lavender) -->
        <button type="button" class="ov-kpi-card ov-kpi-card--lavender" @click="emit('navigate', 'programs')">
          <div class="ov-kpi-icon-circle ov-kpi-icon--lavender" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <div class="ov-kpi-content">
            <strong class="ov-kpi-number ov-kpi-number--compact">{{ activeProgramsCount }} {{ t('dashboard.overview.live') }} · {{ memoryHighlightsCount }} {{ t('dashboard.overview.memories') }}</strong>
            <span class="ov-kpi-label">{{ t('dashboard.overview.trailsNote') }}</span>
          </div>
          <span class="ov-kpi-arrow" aria-hidden="true">→</span>
          <svg class="ov-kpi-deco" viewBox="0 0 140 70" fill="none" aria-hidden="true">
            <path d="M20 70 L70 18 L112 50 L140 28 L140 70 Z" fill="#7C3AED" fill-opacity="0.08"/>
          </svg>
        </button>
      </div>

      <!-- 2-Column Main Split: Left Program List & Hikers / Right Interactive Algeria Map & Primary CTA -->
      <div class="ov-main-split">
        <!-- Left Column -->
        <div class="ov-left-col">
          <!-- Programs & Reservations Card -->
          <section class="ov-card">
            <div class="ov-card-header">
              <div class="ov-card-title-group">
                <span class="ov-star-badge" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#F5A623"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </span>
                <h2 class="ov-card-title">{{ t('dashboard.overview.resPerProgram') }}</h2>
              </div>
              <button type="button" class="ov-view-all-link" @click="emit('navigate', 'programs')">
                <span>{{ t('dashboard.overview.configurePrograms') }}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div v-if="programBreakdown.length > 0" class="ov-prog-list">
              <div
                v-for="prog in programBreakdown"
                :key="prog.id"
                class="ov-prog-item"
                @click="emit('navigate', 'programs')"
              >
                <div class="ov-prog-main">
                  <img
                    :src="prog.image"
                    :alt="getLocName(prog)"
                    loading="lazy"
                    decoding="async"
                    class="ov-prog-thumb"
                    referrerpolicy="no-referrer"
                    @error="handleThumbError"
                  />
                  <div class="ov-prog-text">
                    <strong class="ov-prog-name">{{ getLocName(prog) }}</strong>
                    <div class="ov-prog-meta-row">
                      <span class="ov-tag ov-tag--neutral">{{ t('programs.difficulty.' + prog.difficulty) }}</span>
                      <span class="ov-tag ov-tag--amber">{{ prog.priceVal }}</span>
                      <span v-if="prog.showInPrograms" class="ov-tag ov-tag--mint">{{ t('dashboard.overview.nosProgrammes') }}</span>
                      <span v-if="prog.showInTopDestinations" class="ov-tag ov-tag--sky">{{ t('dashboard.overview.topDestination') }}</span>
                    </div>
                  </div>
                </div>

                <div class="ov-prog-stats">
                  <div class="ov-prog-progress-block">
                    <span class="ov-prog-reserved">{{ prog.reserved }} {{ t('dashboard.overview.reserved') }}</span>
                    <div class="ov-progress-track">
                      <div
                        class="ov-progress-fill"
                        :style="{ width: `${prog.reserved > 0 ? Math.max(14, prog.percent) : 0}%` }"
                      ></div>
                    </div>
                  </div>
                  <span class="ov-row-chevron" aria-hidden="true">›</span>
                </div>
              </div>
            </div>

            <div v-else class="ov-empty-box">
              <p>{{ searchQuery ? t('dashboard.overview.noMatchingPrograms') : t('dashboard.overview.noPrograms') }}</p>
              <button v-if="searchQuery" type="button" class="ov-reset-btn" @click="searchQuery = ''">
                {{ t('dashboard.overview.clearSearch') }}
              </button>
            </div>
          </section>

          <!-- Recent Hikers & Directory Strip -->
          <div class="ov-secondary-split">
            <section class="ov-card">
              <div class="ov-card-header">
                <h3 class="ov-card-subtitle">{{ t('dashboard.overview.recentHikers') }}</h3>
                <button type="button" class="ov-view-all-link" @click="emit('navigate', 'users')">
                  {{ t('dashboard.overview.openUsers') }} ({{ totalApplicants }}) →
                </button>
              </div>

              <div v-if="store.bookings.length > 0" class="ov-hikers-list">
                <div
                  v-for="u in store.bookings.slice(0, 4)"
                  :key="u.id"
                  class="ov-hiker-row"
                  @click="emit('navigate', 'users')"
                >
                  <div class="ov-hiker-left">
                    <div class="ov-hiker-avatar">{{ u.clientName.charAt(0).toUpperCase() }}</div>
                    <div class="ov-hiker-meta">
                      <strong class="ov-hiker-name">{{ u.clientName }}</strong>
                      <span class="ov-hiker-sub">{{ u.packageName }} · {{ u.clientPhone }}</span>
                    </div>
                  </div>
                  <span
                    class="bk-status-badge shrink-0"
                    :class="{
                      'bk-status--pending': u.status === 'pending',
                      'bk-status--approved': u.status === 'approved',
                      'bk-status--completed': u.status === 'completed',
                      'bk-status--cancelled': u.status === 'cancelled'
                    }"
                  >
                    {{ t('dashboard.status.' + u.status) }}
                  </span>
                </div>
              </div>
              <p v-else class="ov-empty-inline">{{ t('dashboard.overview.noBookings') }}</p>
            </section>

            <section class="ov-card">
              <div class="ov-card-header">
                <h3 class="ov-card-subtitle">{{ t('dashboard.overview.agencyDirectory') }}</h3>
              </div>
              <div class="ov-dir-grid">
                <button type="button" class="ov-dir-tile" @click="emit('navigate', 'team')">
                  <span class="ov-dir-kicker">{{ t('dashboard.overview.ourTeamGuides') }}</span>
                  <strong class="ov-dir-count">{{ store.teamMembers.length }}</strong>
                  <span class="ov-dir-hint">{{ t('dashboard.overview.teamSub') }}</span>
                </button>
                <button type="button" class="ov-dir-tile" @click="emit('navigate', 'sponsors')">
                  <span class="ov-dir-kicker">{{ t('dashboard.overview.sponsorsAlliances') }}</span>
                  <strong class="ov-dir-count">{{ store.partners.length }}</strong>
                  <span class="ov-dir-hint">{{ t('dashboard.overview.sponsorsSub') }}</span>
                </button>
              </div>
            </section>
          </div>
        </div>

        <!-- Right Column: Illustrated Algeria Map Card + Create Program CTA -->
        <aside class="ov-right-col">
          <div class="ov-map-card" @click="emit('navigate', 'programs')">
            <img
              :src="algeriaMapImg"
              :alt="t('dashboard.overview.exploreAlgeria')"
              class="ov-map-img"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
            />

            <!-- Interactive Trail Pin Markers -->
            <button
              v-for="pin in mapPins"
              :key="pin.id"
              type="button"
              class="ov-map-pin"
              :style="{ top: pin.top, left: pin.left }"
              :title="pin.label"
              @click.stop="emit('navigate', 'programs')"
            >
              <span class="ov-map-pin-dot"></span>
              <span class="ov-map-pin-tip">{{ pin.label }}</span>
            </button>

            <!-- Floating Glass Badge -->
            <div class="ov-map-floating-pill">
              <span class="ov-map-badge-icon" aria-hidden="true">⛰️</span>
              <span class="ov-map-badge-text">{{ t('dashboard.overview.exploreAlgeria') }}</span>
            </div>
          </div>

          <button type="button" class="ov-create-cta" @click="emit('createProgram')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>
            <span>{{ t('dashboard.overview.createProgramBtn') }}</span>
            <span aria-hidden="true">→</span>
          </button>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.ov-redesign {
  width: 100%;
  display: flex;
  flex-direction: column;
}

/* ============================================================
   Atmospheric Hero Banner with Wavy Cutout
   ============================================================ */
.ov-hero {
  position: relative;
  width: 100%;
  min-height: 270px;
  overflow: hidden;
  display: flex;
  align-items: center;
}

@media (min-width: 1024px) {
  .ov-hero {
    min-height: 310px;
  }
}

.ov-hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;
}

.ov-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(250, 248, 244, 0.94) 0%,
    rgba(250, 248, 244, 0.84) 48%,
    rgba(250, 248, 244, 0.28) 78%,
    rgba(250, 248, 244, 0.05) 100%
  );
}

html[dir="rtl"] .ov-hero-scrim {
  background: linear-gradient(
    270deg,
    rgba(250, 248, 244, 0.94) 0%,
    rgba(250, 248, 244, 0.84) 48%,
    rgba(250, 248, 244, 0.28) 78%,
    rgba(250, 248, 244, 0.05) 100%
  );
}

.ov-hero-inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 22px 16px 56px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

@media (min-width: 768px) {
  .ov-hero-inner {
    padding: 28px 32px 68px;
  }
}

.ov-hero-search-row {
  width: 100%;
  max-width: 340px;
  margin-bottom: 4px;
}

.ov-hero-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(229, 224, 216, 0.9);
  border-radius: 9999px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.ov-hero-search-icon {
  position: absolute;
  inset-inline-start: 14px;
  color: #64748b;
  pointer-events: none;
}

.ov-hero-search-input {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  padding: 10px 36px 10px 38px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
}

html[dir="rtl"] .ov-hero-search-input {
  padding: 10px 38px 10px 36px;
}

.ov-hero-search-clear {
  position: absolute;
  inset-inline-end: 10px;
  width: 22px;
  height: 22px;
  border-radius: 9999px;
  border: none;
  background: #F1EFEA;
  color: #475569;
  font-size: 11px;
  cursor: pointer;
}

.ov-hero-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 9999px;
  background: rgba(220, 252, 231, 0.92);
  color: #166534;
  font-size: 11px;
  font-weight: 700;
  margin-top: 2px;
}

.ov-status-indicator {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
}
.ov-status-indicator.is-online { background: #16A34A; }
.ov-status-indicator.is-offline { background: #D97706; }

.ov-hero-title {
  font-family: var(--font-sans);
  font-size: clamp(1.6rem, 3vw, 2.35rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.12;
  color: #0f172a;
  max-width: 580px;
  text-wrap: balance;
}

.ov-hero-subtitle {
  font-size: 0.95rem;
  font-weight: 500;
  color: #334155;
  max-width: 500px;
  line-height: 1.45;
}

.ov-hero-squiggle {
  margin-top: 2px;
}

.ov-hero-wave {
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 44px;
  z-index: 2;
  pointer-events: none;
}

/* ============================================================
   Main Body Container + 3 Pastel KPI Cards
   ============================================================ */
.ov-body-wrap {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 1280px;
  margin: -34px auto 0;
  padding: 0 14px 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (min-width: 768px) {
  .ov-body-wrap {
    padding: 0 32px 48px;
    gap: 24px;
  }
}

.ov-kpi-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 768px) {
  .ov-kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }
}

.ov-kpi-card {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  text-align: start;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease;
}

.ov-kpi-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.08);
}

.ov-kpi-card--mint {
  background: linear-gradient(135deg, #E5F8EC 0%, #F4FCF7 100%);
}
.ov-kpi-card--peach {
  background: linear-gradient(135deg, #FFEFDA 0%, #FFF8EE 100%);
}
.ov-kpi-card--lavender {
  background: linear-gradient(135deg, #EFEAFF 0%, #F7F5FF 100%);
}

.ov-kpi-icon-circle {
  width: 46px;
  height: 46px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ffffff;
  position: relative;
  z-index: 2;
}
.ov-kpi-icon--mint     { background: #22C55E; box-shadow: 0 6px 14px rgba(34, 197, 94, 0.25); }
.ov-kpi-icon--peach    { background: #F59E0B; box-shadow: 0 6px 14px rgba(245, 158, 11, 0.25); }
.ov-kpi-icon--lavender { background: #8B5CF6; box-shadow: 0 6px 14px rgba(139, 92, 246, 0.25); }

.ov-kpi-content {
  position: relative;
  z-index: 2;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ov-kpi-number {
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0f172a;
  line-height: 1.15;
}

.ov-kpi-number--compact {
  font-size: 1.1rem;
}

.ov-kpi-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  line-height: 1.3;
}

.ov-kpi-arrow {
  position: relative;
  z-index: 2;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.9);
  color: #1e293b;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
}

.ov-kpi-deco {
  position: absolute;
  inset-inline-end: 0;
  bottom: 0;
  width: 130px;
  height: 64px;
  pointer-events: none;
}

/* ============================================================
   2-Column Main Split
   ============================================================ */
.ov-main-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

@media (min-width: 1120px) {
  .ov-main-split {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 22px;
  }
}

.ov-left-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.ov-card {
  background: #ffffff;
  border: 1px solid #EAE6DF;
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.03);
}

.ov-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.ov-card-title-group {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.ov-star-badge {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: #FFF7E6;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ov-card-title {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: #0f172a;
}

.ov-card-subtitle {
  font-family: var(--font-sans);
  font-size: 0.92rem;
  font-weight: 800;
  color: #0f172a;
}

.ov-view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: color 0.18s ease;
}

.ov-view-all-link:hover {
  color: #D48212;
}

/* Program List Rows */
.ov-prog-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ov-prog-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-radius: 18px;
  background: #FAF9F6;
  border: 1px solid #EFECE5;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.ov-prog-item:hover {
  border-color: rgba(245, 166, 35, 0.5);
  background: #ffffff;
  transform: translateY(-1px);
}

@media (min-width: 768px) {
  .ov-prog-item {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.ov-prog-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.ov-prog-thumb {
  width: 82px;
  height: 54px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  background: #EAE6DF;
}

.ov-prog-text {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ov-prog-name {
  font-size: 0.95rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ov-prog-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.ov-tag {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 7px;
  white-space: nowrap;
}

.ov-tag--neutral { background: #EFECE6; color: #475569; }
.ov-tag--amber   { background: #FFF2DC; color: #B45309; font-variant-numeric: tabular-nums; }
.ov-tag--mint    { background: #DCFCE7; color: #15803D; }
.ov-tag--sky     { background: #E0F2FE; color: #0369A1; }

.ov-prog-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.ov-prog-progress-block {
  flex: 1;
  min-width: 115px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.ov-prog-reserved {
  font-size: 11.5px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #D97706;
}

.ov-progress-track {
  width: 100%;
  height: 7px;
  border-radius: 9999px;
  background: #ECEAE3;
  overflow: hidden;
}

.ov-progress-fill {
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  transition: width 0.45s ease;
}

.ov-row-chevron {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background: #F1EFEA;
  color: #334155;
  font-size: 16px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* Secondary Split: Recent Hikers & Directory */
.ov-secondary-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

@media (min-width: 768px) {
  .ov-secondary-split {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  }
}

.ov-hikers-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ov-hiker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 14px;
  background: #FAF9F6;
  border: 1px solid #EFECE5;
  cursor: pointer;
  min-width: 0;
}

.ov-hiker-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.ov-hiker-avatar {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #F5A623, #E8951A);
  color: #1A1A1A;
  font-weight: 800;
  font-size: 12.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ov-hiker-meta {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.ov-hiker-name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ov-hiker-sub {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ov-dir-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.ov-dir-tile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 14px;
  border-radius: 16px;
  background: #FAF9F6;
  border: 1px solid #EFECE5;
  cursor: pointer;
  text-align: start;
  transition: border-color 0.2s ease;
}

.ov-dir-tile:hover {
  border-color: #F5A623;
}

.ov-dir-kicker {
  font-size: 10px;
  font-weight: 700;
  color: #64748b;
}

.ov-dir-count {
  font-size: 1.45rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
  margin: 4px 0 2px;
}

.ov-dir-hint {
  font-size: 10.5px;
  color: #64748b;
  line-height: 1.3;
}

/* ============================================================
   Right Column: Illustrated Algeria Map Card & CTA
   ============================================================ */
.ov-right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ov-map-card {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: #E8EFE6;
  border: 1px solid #EAE6DF;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
}

.ov-map-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.ov-map-card:hover .ov-map-img {
  transform: scale(1.03);
}

.ov-map-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.ov-map-pin-dot {
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  background: #F59E0B;
  border: 2.5px solid #ffffff;
  box-shadow: 0 4px 10px rgba(217, 119, 6, 0.45);
  transition: transform 0.2s ease;
}

.ov-map-pin:hover .ov-map-pin-dot {
  transform: scale(1.22);
}

.ov-map-pin-tip {
  margin-top: 4px;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.85);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity 0.18s ease, transform 0.18s ease;
  pointer-events: none;
}

.ov-map-pin:hover .ov-map-pin-tip {
  opacity: 1;
  transform: translateY(0);
}

.ov-map-floating-pill {
  position: absolute;
  top: 50%;
  inset-inline-end: 16px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.95);
}

.ov-map-badge-icon {
  font-size: 15px;
}

.ov-map-badge-text {
  font-size: 12.5px;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
}

.ov-create-cta {
  width: 100%;
  padding: 14px 20px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 800;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 10px 22px rgba(245, 166, 35, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.ov-create-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 28px rgba(245, 166, 35, 0.36);
}

.ov-empty-box {
  text-align: center;
  padding: 28px 16px;
  color: #64748b;
  font-size: 13px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.ov-reset-btn {
  padding: 6px 14px;
  border-radius: 9999px;
  border: 1px solid #E5E0D8;
  background: #FAF9F6;
  color: #1e293b;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.ov-empty-inline {
  font-size: 12px;
  color: #94a3b8;
  text-align: center;
  padding: 1.5rem 0;
}
</style>
