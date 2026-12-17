<script setup lang="ts">
import { inject, computed } from 'vue';
import { useI18n } from '../i18n';
import { store, type TeamMember } from '../store';
import { createGuideAvatarSvg } from '../utils/imageOptimizer';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');
const openAllTeam = inject<() => void>('openAllTeam');

const translatedMembers = computed(() => {
  return store.teamMembers.map((m: TeamMember) => ({
    ...m,
    role: locale.value === 'ar' ? (m.roleAr || m.role) : locale.value === 'fr' ? (m.roleFr || m.role) : m.role,
    bio: locale.value === 'ar' ? (m.bioAr || m.bio) : locale.value === 'fr' ? (m.bioFr || m.bio) : m.bio
  }));
});

// Keep Bento tile strictly capped at 5 members (1 lead + 4 subgrid cards) so it never clips or scrolls;
// clicking the title or "View All" opens the full AllTeamView directory.
const previewSubMembers = computed(() => translatedMembers.value.slice(1, 5));

const handleCardClick = (member: any, event: MouseEvent) => {
  if (openCard) {
    openCard('team', member, event);
  }
};

const handleViewAll = () => {
  if (openAllTeam) {
    openAllTeam();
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
    <div class="team__header team-header-row">
      <button
        type="button"
        @click="handleViewAll"
        class="team__title-wrapper team-title-trigger"
        :title="t('programs.viewAll')"
      >
        <h2 class="team__title">{{ t('team.title1') }}<br><span class="highlight-circle">{{ t('team.title2') }}</span></h2>
        <svg class="team__plane-path" viewBox="0 0 100 50" fill="none">
          <path d="M5 45 C 20 10, 60 10, 85 20" stroke="#1A1A1A" stroke-width="1.5" stroke-dasharray="4 3"/>
          <path d="M85 20 L 78 15 M 85 20 L 80 27" stroke="#1A1A1A" stroke-width="1.5"/>
        </svg>
      </button>

      <button
        type="button"
        @click="handleViewAll"
        class="team-view-all-pill"
      >
        <span>{{ t('programs.viewAll') }} ({{ translatedMembers.length }})</span>
        <span>→</span>
      </button>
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

      <!-- Grid for remaining team members (capped at 4 in Bento tile) -->
      <div class="team__subgrid" v-if="previewSubMembers.length > 0">
        <div
          v-for="(m, idx) in previewSubMembers"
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

<style scoped>
.team-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.team-title-trigger {
  background: transparent;
  border: none;
  padding: 0;
  text-align: start;
  cursor: pointer;
}

.team-view-all-pill {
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

.team-view-all-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(245, 166, 35, 0.35);
}
</style>
