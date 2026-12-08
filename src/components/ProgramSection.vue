<script setup lang="ts">
import { inject, computed } from 'vue';
import { useI18n } from '../i18n';
import { store, getProgramReservationCount, type RandonneeProgram } from '../store';
import imgDjurdjura from '../assets/images/trek_djurdjura_1796738248943.webp';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');
const openAllPrograms = inject<() => void>('openAllPrograms');

const activePrograms = computed(() => {
  return store.packages.filter(p => p.showInPrograms);
});

// Keep Bento row strictly capped at 4 cards so a 5th+ program never clips underneath;
// clicking "Nos Programmes" or "View All" redirects to the full AllProgramsView page.
const previewPrograms = computed(() => activePrograms.value.slice(0, 4));

const getLocalizedTitle = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.nameAr || p.name;
  if (locale.value === 'fr') return p.nameFr || p.name;
  return p.name;
};

const getPlaceLabel = (prog: RandonneeProgram): string => {
  const raw = (
    locale.value === 'ar'
      ? (prog.locationAr || prog.location)
      : locale.value === 'fr'
      ? (prog.locationFr || prog.location)
      : prog.location
  ) || '';

  const lower = raw.toLowerCase();
  if (lower.includes('chréa') || lower.includes('chrea')) return 'Chréa';
  if (raw.includes('الشريعة')) return 'الشريعة';
  if (lower.includes('tassili')) return 'Tassili';
  if (raw.includes('طاسيلي')) return 'طاسيلي';
  if (lower.includes('kherrata')) return 'Kherrata';
  if (raw.includes('خراطة')) return 'خراطة';
  if (lower.includes('djurdjura')) return 'Djurdjura';
  if (raw.includes('جرجرة')) return 'جرجرة';

  const parts = raw.split(/[,،-]/).map((s) => s.trim()).filter(Boolean);
  return parts[0] || raw || getLocalizedTitle(prog);
};

const handleCardClick = (program: RandonneeProgram, event: MouseEvent) => {
  if (openCard) {
    openCard('program', program, event);
  }
};

const handleViewAll = () => {
  if (openAllPrograms) {
    openAllPrograms();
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
  <section class="programs" id="programs">
    <div class="programs__header programs-header-row">
      <button
        type="button"
        @click="handleViewAll"
        class="programs__title-wrapper programs-title-trigger"
        :title="t('programs.viewAll')"
      >
        <h2 class="programs__title">{{ t('programs.title1') }}<br><span class="highlight-circle">{{ t('programs.title2') }}</span></h2>
        <svg class="programs__path-deco" viewBox="0 0 100 30" fill="none">
          <path d="M5 25 C 30 5, 70 5, 95 15" stroke="rgba(0,0,0,0.15)" stroke-width="1.5" stroke-dasharray="3 3"/>
        </svg>
      </button>

      <button
        type="button"
        @click="handleViewAll"
        class="programs-view-all-pill"
      >
        <span>{{ t('programs.viewAll') }} ({{ activePrograms.length }})</span>
        <span>→</span>
      </button>
    </div>

    <div v-if="previewPrograms.length > 0" class="programs__cards">
      <div
        v-for="(program, idx) in previewPrograms"
        :key="program.id"
        :class="idx % 2 === 0 ? 'float-ambient-1' : 'float-ambient-2'"
        class="program-card cursor-pointer group"
        @click="handleCardClick(program, $event)"
      >
        <img :src="program.image" :alt="getLocalizedTitle(program)" @error="handleImgError" loading="lazy" decoding="async" class="program-card__img transition-transform duration-700 group-hover:scale-110" referrerpolicy="no-referrer" />
        <div class="program-card__overlay transition-opacity duration-300 group-hover:opacity-40"></div>

        <!-- Top badge: Difficulty -->
        <div class="program-card__top-badges">
          <span class="program-diff-pill">{{ t('programs.difficulty.' + program.difficulty) }}</span>
        </div>

        <div class="program-card__content transition-transform duration-300 group-hover:-translate-y-1">
          <div class="program-card__meta-row">
            <div class="program-card__icon-badge transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
              <span class="program-card__icon">🥾</span>
            </div>
            <span class="program-reserved-count">
              {{ getProgramReservationCount(program.id) }} {{ t('programs.reservedLabel') }}
            </span>
          </div>
          <h3 class="program-card__title flex items-center justify-between gap-2 mt-2">
            <span class="truncate">{{ getPlaceLabel(program) }}</span>
            <span class="text-[10px] bg-amber-400 text-dark px-2.5 py-0.5 rounded-full font-bold uppercase opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0 shrink-0">
              {{ t('nav.open') }}
            </span>
          </h3>
        </div>
      </div>
    </div>

    <div v-else class="programs__empty">
      {{ t('programs.empty') }}
    </div>

    <div class="programs__footer">
      <div class="programs__stamp">
        <span class="programs__stamp-text">{{ t('programs.timeToTravel') }}</span>
      </div>
      <button type="button" @click="handleViewAll" class="programs-footer-link">
        {{ t('programs.allProgramsTitle') }} →
      </button>
    </div>
  </section>
</template>

<style scoped>
.programs-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.programs-title-trigger {
  background: transparent;
  border: none;
  padding: 0;
  text-align: start;
  cursor: pointer;
}

.programs-view-all-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  box-shadow: 0 4px 12px rgba(245, 166, 35, 0.25);
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.programs-view-all-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(245, 166, 35, 0.35);
}

.programs-footer-link {
  background: transparent;
  border: none;
  color: var(--color-primary-dark);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
}

.programs-footer-link:hover {
  text-decoration: underline;
}

.program-card__top-badges {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.program-diff-pill {
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 3px 8px;
  border-radius: 9999px;
}

.program-card__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.program-reserved-count {
  font-size: 9px;
  font-weight: 700;
  color: #FFD580;
  font-variant-numeric: tabular-nums;
}

.programs__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--color-text-muted);
  text-align: center;
  padding: 16px;
}
</style>
