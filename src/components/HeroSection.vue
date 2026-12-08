<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, inject } from 'vue';
import { useI18n } from '../i18n';
import { store as globalStore, getProgramReservationCount, type RandonneeProgram } from '../store';
import heroRandonneeImg from '../assets/images/hero_randonnee_1796738248919.webp';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

const hikersCount = ref(100);
let counterTimer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  let current = 100;
  const target = 1450;
  const step = 45;
  counterTimer = setInterval(() => {
    if (current >= target) {
      hikersCount.value = target;
      if (counterTimer) clearInterval(counterTimer);
    } else {
      current += step;
      hikersCount.value = current;
    }
  }, 35);
});

onUnmounted(() => {
  if (counterTimer) clearInterval(counterTimer);
});

const showExplorerModal = ref(false);

const activePrograms = computed(() =>
  globalStore.packages.filter(p => p.showInPrograms)
);

const localizedTitle = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.nameAr || p.name;
  if (locale.value === 'fr') return p.nameFr || p.name;
  return p.name;
};

const localizedLocation = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.locationAr || p.location;
  if (locale.value === 'fr') return p.locationFr || p.location;
  return p.location;
};

const localizedTagline = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.taglineAr || p.tagline;
  if (locale.value === 'fr') return p.taglineFr || p.tagline;
  return p.tagline;
};

const localizedDuration = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.durationAr || p.duration;
  if (locale.value === 'fr') return p.durationFr || p.duration;
  return p.duration;
};

const openOfferDetails = (p: RandonneeProgram, event: MouseEvent) => {
  showExplorerModal.value = false;
  if (openCard) {
    openCard('program', p, event);
  }
};

const explorerTitle = computed(() => {
  if (locale.value === 'ar') return 'برامج المشي الجبلي النشطة 🥾';
  if (locale.value === 'fr') return 'Nos Expéditions Randonnée 🥾';
  return 'Active Randonnée Programs 🥾';
});

const explorerSubtitle = computed(() => {
  if (locale.value === 'ar') return 'اختر مسارك المفضل لعرض التفاصيل والحجز';
  if (locale.value === 'fr') return 'Sélectionnez un parcours pour consulter les détails et réserver';
  return 'Select any trail to inspect details and reserve your spot';
});
</script>

<template>
  <section class="hero" id="hero">
    <!-- Background Image with Ken Burns animation class -->
    <div class="hero__bg overflow-hidden">
      <img
        :src="heroRandonneeImg"
        alt="Mountain ridge randonnée trail at golden hour"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        class="animate-ken-burns scale-105 filter brightness-95"
      />
      <div class="hero__overlay"></div>
    </div>

    <!-- Hero Content -->
    <div class="hero__content">
      <div class="hero__text">
        <!-- Mountain / Compass Decorative Icon -->
        <div class="hero__deco-plane">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M3 20h18L14 6l-3.5 6.5L8 8 3 20z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-amber-400"/>
          </svg>
        </div>
        <div class="hero__deco-x">✕</div>

        <h1 class="hero__title">
          <span class="hero__title-line">{{ t('hero.title1') }}</span>
          <span class="hero__title-line"><em>{{ t('hero.title2') }}</em></span>
          <span class="hero__title-line"><em>{{ t('hero.title3') }}</em></span>
        </h1>
        <p class="hero__desc">
          {{ t('hero.subtitle') }}
        </p>
        <div class="hero__actions">
          <button @click="showExplorerModal = true" class="hero__btn hero__btn--primary transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer">
            <span>{{ t('hero.exploreBtn') }}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="animate-pulse">
              <path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="hero__stats">
        <div class="hero__avatars">
          <div class="hero__avatar" style="background: #E5A93C; border: 1.5px solid white;"></div>
          <div class="hero__avatar" style="background: #F0B343; border: 1.5px solid white;"></div>
          <div class="hero__avatar" style="background: #C48520; border: 1.5px solid white;"></div>
          <div class="hero__avatar" style="background: #915F11; border: 1.5px solid white;"></div>
        </div>
        <div class="hero__rating">
          <div class="hero__stars">
            <span class="hero__rating-value">4.9/5</span>
            <span class="hero__stars-icons">★★★★★</span>
          </div>
          <span class="hero__travelers">{{ hikersCount }}+ {{ t('hero.travelers') }}</span>
        </div>
      </div>
    </div>

    <!-- Dashed path decoration -->
    <svg class="hero__deco-path" viewBox="0 0 200 100" fill="none">
      <path d="M10 80 Q 60 10, 120 50 T 190 20" stroke="white" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.4" fill="none"/>
      <polygon points="188,18 192,24 185,22" fill="white" opacity="0.4"/>
    </svg>

    <!-- Randonnée Programs Explorer Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showExplorerModal" class="rando-modal-backdrop" @click.self="showExplorerModal = false">
          <div class="rando-modal-card" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
            <div class="rando-modal-header">
              <div>
                <h2>{{ explorerTitle }}</h2>
                <p>{{ explorerSubtitle }}</p>
              </div>
              <button @click="showExplorerModal = false" class="rando-close-btn">✕</button>
            </div>

            <div class="rando-modal-body">
              <div class="rando-programs-grid">
                <article v-for="prog in activePrograms" :key="prog.id" class="rando-card">
                  <div class="rando-card-img-wrap">
                    <img :src="prog.image" :alt="localizedTitle(prog)" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
                    <span class="rando-diff-chip">{{ t('programs.difficulty.' + prog.difficulty) }}</span>
                    <span class="rando-dur-chip">⏱ {{ localizedDuration(prog) }}</span>
                  </div>
                  <div class="rando-card-body">
                    <div class="rando-card-top">
                      <span class="rando-loc">📍 {{ localizedLocation(prog) }}</span>
                      <span class="rando-reserved">{{ getProgramReservationCount(prog.id) }} {{ t('programs.reservedLabel') }}</span>
                    </div>
                    <h3 class="rando-card-title">{{ localizedTitle(prog) }}</h3>
                    <p class="rando-card-desc">{{ localizedTagline(prog) }}</p>
                    <div class="rando-specs">
                      <span>⛰ {{ prog.elevation }}</span>
                      <span>🥾 {{ prog.distanceKm }}</span>
                    </div>
                    <div class="rando-card-footer">
                      <strong class="rando-price">{{ prog.priceVal || prog.price }}</strong>
                      <button @click="openOfferDetails(prog, $event)" class="rando-reserve-btn">
                        {{ t('nav.open') }} →
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.rando-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(12, 12, 12, 0.55);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.rando-modal-card {
  width: 100%;
  max-width: 1060px;
  max-height: 90vh;
  background: var(--color-off-white);
  color: var(--color-dark);
  border: 1px solid var(--color-border);
  border-radius: 32px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.22);
}

.rando-modal-header {
  padding: 24px 28px;
  background: var(--color-white);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.rando-modal-header h2 {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-weight: 800;
  font-size: 1.65rem;
  margin: 0;
}

.rando-modal-header p {
  font-size: 13px;
  color: var(--color-text-light);
  margin: 4px 0 0;
}

.rando-close-btn {
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  background: var(--color-bg-card);
  color: var(--color-dark);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.rando-close-btn:hover {
  background: var(--color-primary);
  color: #1A1A1A;
  transform: rotate(90deg);
}

.rando-modal-body {
  padding: 24px 28px;
  overflow-y: auto;
}

.rando-programs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 20px;
}

.rando-card {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.rando-card:hover {
  transform: translateY(-4px);
  border-color: var(--color-primary);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.08);
}

.rando-card-img-wrap {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.rando-card-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.rando-card:hover .rando-card-img-wrap img {
  transform: scale(1.06);
}

.rando-diff-chip {
  position: absolute;
  top: 12px;
  right: 12px;
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 9999px;
}

.rando-dur-chip {
  position: absolute;
  bottom: 12px;
  left: 12px;
  background: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 9999px;
  backdrop-filter: blur(6px);
}

.rando-card-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.rando-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--color-text-light);
}

.rando-reserved {
  font-weight: 700;
  color: #10b981;
  font-variant-numeric: tabular-nums;
}

.rando-card-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.15rem;
  color: var(--color-dark);
}

.rando-card-desc {
  font-size: 12.5px;
  color: var(--color-text-light);
  line-height: 1.45;
  flex: 1;
}

.rando-specs {
  display: flex;
  gap: 14px;
  font-size: 11px;
  font-weight: 700;
  color: var(--color-text-muted);
  padding-top: 8px;
  border-top: 1px dashed var(--color-border);
}

.rando-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
}

.rando-price {
  font-family: monospace;
  font-size: 1.1rem;
  font-weight: 900;
  color: var(--color-primary-dark);
}

.rando-reserve-btn {
  padding: 9px 16px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.rando-reserve-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(245, 166, 35, 0.28);
}
</style>
