<script setup lang="ts">
import { inject, computed } from 'vue';
import { useI18n } from '../i18n';
import { store } from '../store';
import imgGorges from '../assets/images/trek_gorges_1796738250838.webp';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

const randonneeService = computed(() => {
  const s = store.services[0] || {
    id: 1,
    title: 'Guided Randonnée',
    titleAr: 'رحلات المشي الجبلي المؤطرة',
    titleFr: 'Randonnée Guidée',
    icon: '🥾',
    key: 'randonnee',
    description: t('services.randonneeDesc')
  };
  return {
    ...s,
    displayTitle: locale.value === 'ar' ? (s.titleAr || s.title) : locale.value === 'fr' ? (s.titleFr || s.title) : s.title,
    displayDesc: locale.value === 'ar' ? (s.descriptionAr || t('services.randonneeDesc')) : locale.value === 'fr' ? (s.descriptionFr || t('services.randonneeDesc')) : (s.description || t('services.randonneeDesc'))
  };
});

const handleCardClick = (event: MouseEvent) => {
  if (openCard) {
    openCard('service', randonneeService.value, event);
  }
};
</script>

<template>
  <section class="services" id="services">
    <!-- Scenic mountain canyon background with dark overlay -->
    <div class="services__bg">
      <img :src="imgGorges" alt="Mountain canyon hiking trail" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
      <div class="services__overlay"></div>
    </div>

    <div class="services__content">
      <div class="services__header">
        <div>
          <span class="services-focus-badge">{{ t('services.badge') }}</span>
          <h2 class="services__title">{{ t('services.title1') }}<br><em>{{ t('services.title2') }}</em></h2>
        </div>
        <div class="services__paraglider">🥾</div>
      </div>

      <!-- Single Randonnée Service Showcase Card -->
      <div
        class="rando-service-card cursor-pointer group float-ambient-1"
        @click="handleCardClick($event)"
      >
        <div class="rando-service-left">
          <div class="service-item__icon-wrapper rando-icon-lg transition-all duration-300 group-hover:bg-amber-400 group-hover:scale-110 group-hover:rotate-6">
            <span class="text-xl">{{ randonneeService.icon }}</span>
          </div>
          <div class="rando-service-text">
            <h3 class="rando-service-title">{{ randonneeService.displayTitle }}</h3>
            <p class="rando-service-desc">{{ randonneeService.displayDesc }}</p>
          </div>
        </div>
        <span class="rando-service-cta">
          {{ t('services.cta') }} →
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.services-focus-badge {
  display: inline-block;
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #1A1A1A;
  background: var(--color-primary);
  padding: 3px 10px;
  border-radius: 9999px;
  margin-bottom: 8px;
}

.rando-service-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 20px;
  padding: 18px 20px;
  backdrop-filter: blur(12px);
  transition: transform 0.3s ease, background-color 0.3s ease, border-color 0.3s ease;
}

.rando-service-card:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--color-primary);
  transform: translateY(-3px);
}

.rando-service-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.rando-icon-lg {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
}

.rando-service-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rando-service-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.25rem;
  color: #ffffff;
}

.rando-service-desc {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.45;
}

.rando-service-cta {
  align-self: flex-start;
  padding: 8px 16px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: transform 0.2s ease;
}

.rando-service-card:hover .rando-service-cta {
  transform: translateX(4px);
}
</style>
