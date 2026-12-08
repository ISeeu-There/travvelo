<script setup lang="ts">
import { inject, computed } from 'vue';
import { useI18n } from '../i18n';
import { store, type RandonneeProgram } from '../store';
import imgDjurdjura from '../assets/images/trek_djurdjura_1796738248943.webp';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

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
  return parts[0] || raw || (locale.value === 'ar' ? (prog.nameAr || prog.name) : locale.value === 'fr' ? (prog.nameFr || prog.name) : prog.name);
};

// Populated directly from programs where admin selected "Top Destination (Memories)"
const memoryDestinations = computed(() => {
  return store.packages
    .filter(p => p.showInTopDestinations)
    .map((prog: RandonneeProgram) => ({
      ...prog,
      displayName: locale.value === 'ar' ? (prog.nameAr || prog.name) : locale.value === 'fr' ? (prog.nameFr || prog.name) : prog.name,
      displayLocation: locale.value === 'ar' ? (prog.locationAr || prog.location) : locale.value === 'fr' ? (prog.locationFr || prog.location) : prog.location,
      placeLabel: getPlaceLabel(prog)
    }));
});

const handleCardClick = (memory: any, event: MouseEvent) => {
  if (openCard) {
    openCard('destination', memory, event);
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
  <section class="top-destinations" id="destinations">
    <div class="top-destinations__header flex items-center justify-between gap-2">
      <h2 class="top-destinations__title">{{ t('destinations.title') }}</h2>
      <span class="memories-subtitle-pill">📸 {{ t('destinations.subtitle') }}</span>
    </div>

    <div class="view-container">
      <div v-if="memoryDestinations.length > 0" class="top-destinations__list flex-1">
        <div
          v-for="(dest, idx) in memoryDestinations"
          :key="dest.id"
          :class="idx % 2 === 0 ? 'float-ambient-1' : 'float-ambient-2'"
          class="dest-card cursor-pointer group"
          @click="handleCardClick(dest, $event)"
        >
          <img :src="dest.image" :alt="dest.displayName" @error="handleImgError" loading="lazy" decoding="async" class="dest-card__img transition-transform duration-700 group-hover:scale-110" referrerpolicy="no-referrer" />
          <div class="dest-card__tag transition-all duration-300 group-hover:bg-amber-400 group-hover:text-dark" :title="dest.displayLocation">
            <span class="dest-card__pin">📍</span>
            <span class="dest-card__name font-semibold">{{ dest.placeLabel }}</span>
          </div>
          <span class="absolute top-3 right-3 text-[9px] bg-amber-400 text-dark font-bold px-2.5 py-0.5 rounded-full uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">{{ t('destinations.memoryTag') }}</span>
        </div>
      </div>

      <div v-else class="memories-empty">
        {{ t('destinations.empty') }}
      </div>
    </div>
  </section>
</template>

<style scoped>
.top-destinations {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.top-destinations__header {
  margin-bottom: 16px;
}

.memories-subtitle-pill {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 9999px;
  background: rgba(245, 166, 35, 0.12);
  border: 1px solid rgba(245, 166, 35, 0.25);
  color: var(--color-primary-dark);
}

.view-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  min-height: 0;
}

.memories-empty {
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
