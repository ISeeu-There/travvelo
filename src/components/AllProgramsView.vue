<script setup lang="ts">
import { ref, computed, inject } from 'vue';
import { useI18n } from '../i18n';
import {
  store,
  getProgramReservationCount,
  type RandonneeProgram,
  type ProgramDifficulty
} from '../store';
import imgDjurdjura from '../assets/images/trek_djurdjura_1796738248943.webp';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

const searchQuery = ref('');
const selectedDifficulty = ref<'all' | ProgramDifficulty>('all');

const difficultyLevels: Array<'all' | ProgramDifficulty> = [
  'all',
  'Easy',
  'Moderate',
  'Challenging',
  'Expert'
];

const activePrograms = computed(() => {
  return store.packages.filter((p) => p.showInPrograms);
});

const getLoc = (p: RandonneeProgram, field: 'name' | 'location' | 'tagline' | 'duration') => {
  if (locale.value === 'ar') return p[`${field}Ar`] || p[field];
  if (locale.value === 'fr') return p[`${field}Fr`] || p[field];
  return p[field];
};

const filteredPrograms = computed(() => {
  return activePrograms.value.filter((p) => {
    const matchesDiff =
      selectedDifficulty.value === 'all' || p.difficulty === selectedDifficulty.value;
    const q = searchQuery.value.trim().toLowerCase();
    const matchesSearch =
      !q ||
      getLoc(p, 'name').toLowerCase().includes(q) ||
      getLoc(p, 'location').toLowerCase().includes(q) ||
      getLoc(p, 'tagline').toLowerCase().includes(q);
    return matchesDiff && matchesSearch;
  });
});

const handleProgramClick = (program: RandonneeProgram, event: MouseEvent) => {
  if (openCard) {
    openCard('program', program, event);
  }
};

const handleImgError = (event: Event) => {
  const img = event.target as HTMLImageElement | null;
  if (img && img.src !== imgDjurdjura) {
    img.src = imgDjurdjura;
  }
};
</script>

<template>
  <section class="all-programs-page" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="all-programs-container">
      <!-- Top Title Header -->
      <div class="ap-header">
        <div class="ap-header-left">
          <div class="ap-title-group">
            <span class="ap-kicker">🥾 {{ activePrograms.length }} {{ t('programs.title2') }}</span>
            <h1 class="ap-title">{{ t('programs.allProgramsTitle') }}</h1>
            <p class="ap-subtitle">{{ t('programs.allProgramsSubtitle') }}</p>
          </div>
        </div>
      </div>

      <!-- Search + Difficulty Filter Bar -->
      <div class="ap-controls">
        <div class="ap-filters">
          <button
            v-for="diff in difficultyLevels"
            :key="diff"
            type="button"
            @click="selectedDifficulty = diff"
            class="ap-filter-pill"
            :class="{ active: selectedDifficulty === diff }"
          >
            {{ diff === 'all' ? t('programs.filterAll') : t('programs.difficulty.' + diff) }}
          </button>
        </div>

        <div class="ap-search-wrap">
          <span class="ap-search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t('programs.searchPlaceholder')"
            class="ap-search-input"
          />
        </div>
      </div>

      <!-- Responsive Programs Grid -->
      <div v-if="filteredPrograms.length > 0" class="ap-grid">
        <article
          v-for="program in filteredPrograms"
          :key="program.id"
          class="ap-card group"
          @click="handleProgramClick(program, $event)"
        >
          <div class="ap-card-media">
            <img
              :src="program.image"
              :alt="getLoc(program, 'name')"
              @error="handleImgError"
              loading="lazy"
              decoding="async"
              class="ap-card-img"
              referrerpolicy="no-referrer"
            />
            <div class="ap-card-overlay"></div>

            <div class="ap-card-top-pills">
              <span class="ap-diff-badge">
                {{ t('programs.difficulty.' + (program.difficulty || 'Moderate')) }}
              </span>
              <span class="ap-reserved-badge">
                🥾 {{ getProgramReservationCount(program.id) }} {{ t('programs.reservedLabel') }}
              </span>
            </div>

            <span class="ap-duration-chip">⏱ {{ getLoc(program, 'duration') }}</span>
          </div>

          <div class="ap-card-body">
            <span class="ap-location">📍 {{ getLoc(program, 'location') }}</span>
            <h2 class="ap-card-title">{{ getLoc(program, 'name') }}</h2>
            <p class="ap-card-desc">{{ getLoc(program, 'tagline') }}</p>

            <div class="ap-specs-row">
              <span>⛰ {{ program.elevation || '1,800 m' }}</span>
              <span>🥾 {{ program.distanceKm || '12 km' }}</span>
            </div>

            <div class="ap-card-footer">
              <div class="ap-price-block">
                <strong class="ap-price">{{ program.priceVal || program.price }}</strong>
              </div>
              <span class="ap-open-btn">
                {{ t('nav.open') }} →
              </span>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="ap-empty">
        <p>{{ t('programs.empty') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.all-programs-page {
  min-height: 100vh;
  width: 100%;
  padding: 108px 16px 64px;
}

@media (min-width: 768px) {
  .all-programs-page {
    padding: 120px 32px 80px;
  }
}

.all-programs-container {
  max-width: 1240px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.ap-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ap-header-left {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ap-title-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ap-kicker {
  align-self: flex-start;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 5px 14px;
  border-radius: 9999px;
  background: rgba(245, 166, 35, 0.15);
  color: var(--color-primary-dark);
  border: 1px solid rgba(245, 166, 35, 0.28);
}

.ap-title {
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: -0.025em;
  font-size: clamp(2rem, 4.5vw, 3rem);
  line-height: 1.1;
  color: var(--color-dark);
}

.ap-subtitle {
  font-size: 0.95rem;
  color: var(--color-text-light);
  max-width: 680px;
  line-height: 1.55;
}

.ap-controls {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border-radius: 24px;
  background: var(--color-white);
  border: 1px solid var(--color-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.03);
}

@media (min-width: 768px) {
  .ap-controls {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
  }
}

.ap-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ap-filter-pill {
  padding: 8px 16px;
  border-radius: 9999px;
  border: 1px solid var(--color-border);
  background: var(--color-off-white);
  color: var(--color-text-light);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ap-filter-pill:hover {
  border-color: var(--color-primary);
  color: var(--color-dark);
}

.ap-filter-pill.active {
  background: linear-gradient(to right, #F5A623, #E8951A);
  border-color: #F5A623;
  color: #1A1A1A;
  box-shadow: 0 4px 14px rgba(245, 166, 35, 0.25);
}

.ap-search-wrap {
  position: relative;
  width: 100%;
}

@media (min-width: 768px) {
  .ap-search-wrap {
    width: 280px;
    flex-shrink: 0;
  }
}

.ap-search-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  font-size: 13px;
  pointer-events: none;
}

html[dir="rtl"] .ap-search-icon {
  left: auto;
  right: 14px;
}

.ap-search-input {
  width: 100%;
  padding: 10px 14px 10px 38px;
  border-radius: 9999px;
  border: 1.5px solid var(--color-border);
  background: var(--color-off-white);
  color: var(--color-dark);
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease;
}

html[dir="rtl"] .ap-search-input {
  padding: 10px 38px 10px 14px;
}

.ap-search-input:focus {
  border-color: var(--color-primary);
}

.ap-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
}

@media (min-width: 640px) {
  .ap-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .ap-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.ap-card {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 28px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease, border-color 0.3s ease;
}

.ap-card:hover {
  transform: translateY(-6px);
  border-color: var(--color-primary);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.1);
}

.ap-card-media {
  position: relative;
  height: 220px;
  overflow: hidden;
}

.ap-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.ap-card:hover .ap-card-img {
  transform: scale(1.07);
}

.ap-card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.15) 55%, transparent 100%);
}

.ap-card-top-pills {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ap-diff-badge {
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 12px;
  border-radius: 9999px;
}

.ap-reserved-badge {
  background: rgba(16, 185, 129, 0.92);
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 9999px;
  font-variant-numeric: tabular-nums;
}

.ap-duration-chip {
  position: absolute;
  bottom: 12px;
  left: 14px;
  background: rgba(15, 23, 42, 0.75);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 9999px;
  backdrop-filter: blur(6px);
}

.ap-card-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.ap-location {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-primary-dark);
}

.ap-card-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.25rem;
  line-height: 1.25;
  color: var(--color-dark);
}

.ap-card-desc {
  font-size: 13px;
  color: var(--color-text-light);
  line-height: 1.55;
  flex: 1;
}

.ap-specs-row {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-text-muted);
  padding-top: 10px;
  border-top: 1px dashed var(--color-border);
}

.ap-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
}

.ap-price {
  font-family: monospace;
  font-size: 1.15rem;
  font-weight: 900;
  color: var(--color-primary-dark);
}

.ap-open-btn {
  padding: 9px 18px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  box-shadow: 0 4px 14px rgba(245, 166, 35, 0.25);
  transition: transform 0.2s ease;
}

.ap-card:hover .ap-open-btn {
  transform: translateX(3px);
}

.ap-empty {
  text-align: center;
  padding: 64px 20px;
  color: var(--color-text-muted);
  font-size: 14px;
}
</style>
