<script setup lang="ts">
import { inject, computed } from 'vue';
import { useI18n } from '../i18n';
import { store, type TeamMember } from '../store';
import { createGuideAvatarSvg } from '../utils/imageOptimizer';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

const translatedMembers = computed(() => {
  return store.teamMembers.map((m: TeamMember) => ({
    ...m,
    role: locale.value === 'ar' ? (m.roleAr || m.role) : locale.value === 'fr' ? (m.roleFr || m.role) : m.role,
    bio: locale.value === 'ar' ? (m.bioAr || m.bio) : locale.value === 'fr' ? (m.bioFr || m.bio) : m.bio
  }));
});

const handleCardClick = (member: any, event: MouseEvent) => {
  if (openCard) {
    openCard('team', member, event);
  }
};

const handleImgError = (event: Event, name?: string) => {
  const img = event.target as HTMLImageElement | null;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = createGuideAvatarSvg(name || img.alt || 'Guide');
};
</script>

<template>
  <section class="team" id="team">
    <div class="team__header">
      <div class="team__title-wrapper">
        <h2 class="team__title">{{ t('team.title1') }}<br><span class="highlight-circle">{{ t('team.title2') }}</span></h2>
        <svg class="team__plane-path" viewBox="0 0 100 50" fill="none">
          <path d="M5 45 C 20 10, 60 10, 85 20" stroke="#1A1A1A" stroke-width="1.5" stroke-dasharray="4 3"/>
          <path d="M85 20 L 78 15 M 85 20 L 80 27" stroke="#1A1A1A" stroke-width="1.5"/>
        </svg>
      </div>
      <p class="team__subtitle">
        {{ t('team.subtitle') }}
      </p>
    </div>

    <div class="team__grid" v-if="translatedMembers.length > 0">
      <!-- Lead Guide / Founder -->
      <div class="team-card team-card--ceo cursor-pointer group float-ambient-1" @click="handleCardClick(translatedMembers[0], $event)">
        <div class="team-card__image-container overflow-hidden">
          <img :src="translatedMembers[0].image" :alt="translatedMembers[0].name" @error="handleImgError($event, translatedMembers[0].name)" loading="lazy" decoding="async" class="team-card__img transition-transform duration-500 group-hover:scale-110" referrerpolicy="no-referrer" />
        </div>
        <div class="team-card__info transition-transform duration-300 group-hover:-translate-y-1">
          <h3 class="team-card__name flex items-center justify-between">
            <span>{{ translatedMembers[0].name }}</span>
            <span class="text-[10px] bg-amber-500 text-dark px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold opacity-0 group-hover:opacity-100 transition-opacity">{{ t('nav.meet') }}</span>
          </h3>
          <p class="team-card__role">{{ translatedMembers[0].role }}</p>
          <span class="team-card__dot"></span>
        </div>
      </div>

      <!-- Grid for remaining team members -->
      <div class="team__subgrid" v-if="translatedMembers.length > 1">
        <div
          v-for="(m, idx) in translatedMembers.slice(1)"
          :key="m.id"
          :class="idx % 2 === 0 ? 'float-ambient-2' : 'float-ambient-1'"
          class="team-card cursor-pointer group"
          @click="handleCardClick(m, $event)"
        >
          <div class="team-card__image-container overflow-hidden">
            <img :src="m.image" :alt="m.name" @error="handleImgError($event, m.name)" loading="lazy" decoding="async" class="team-card__img transition-transform duration-500 group-hover:scale-110" referrerpolicy="no-referrer" />
          </div>
          <div class="team-card__info transition-transform duration-300 group-hover:-translate-y-1">
            <h3 class="team-card__name flex items-center justify-between">
              <span>{{ m.name }}</span>
              <span class="text-[9px] bg-amber-500 text-dark px-1.5 py-0.5 rounded-full uppercase tracking-wider font-semibold opacity-0 group-hover:opacity-100 transition-opacity">{{ t('nav.meet') }}</span>
            </h3>
            <p class="team-card__role">{{ m.role }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
