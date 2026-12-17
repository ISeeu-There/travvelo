<script setup lang="ts">
import { ref, computed, inject } from 'vue';
import { useI18n } from '../i18n';
import { store, type TeamMember } from '../store';
import { createGuideAvatarSvg } from '../utils/imageOptimizer';

const { t, locale } = useI18n();
const openCard = inject<(type: string, data: any, event: MouseEvent) => void>('openCard');

const searchQuery = ref('');

const translatedMembers = computed(() => {
  return store.teamMembers.map((m: TeamMember) => ({
    ...m,
    role: locale.value === 'ar' ? (m.roleAr || m.role) : locale.value === 'fr' ? (m.roleFr || m.role) : m.role,
    bio: locale.value === 'ar' ? (m.bioAr || m.bio) : locale.value === 'fr' ? (m.bioFr || m.bio) : m.bio
  }));
});

const filteredMembers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return translatedMembers.value;

  return translatedMembers.value.filter((m) => {
    return (
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.bio && m.bio.toLowerCase().includes(q)) ||
      (m.languages && m.languages.toLowerCase().includes(q)) ||
      (m.favDest && m.favDest.toLowerCase().includes(q)) ||
      (m.experienceYears && m.experienceYears.toLowerCase().includes(q))
    );
  });
});

const handleMemberClick = (member: any, event: MouseEvent) => {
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
  <section class="all-team-page" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <div class="all-team-container">
      <!-- Top Title Header -->
      <div class="at-header">
        <div class="at-title-group">
          <span class="at-kicker">🧭 {{ translatedMembers.length }} {{ t('team.guidesBadge') }}</span>
          <h1 class="at-title">{{ t('team.allTeamTitle') }}</h1>
          <p class="at-subtitle">{{ t('team.allTeamSubtitle') }}</p>
        </div>
      </div>

      <!-- Search Bar -->
      <div class="at-controls">
        <div class="at-count-meta">
          <strong>{{ filteredMembers.length }}</strong>
          <span>/ {{ translatedMembers.length }} {{ t('team.guidesBadge') }}</span>
        </div>

        <div class="at-search-wrap">
          <span class="at-search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t('team.searchPlaceholder')"
            class="at-search-input"
          />
        </div>
      </div>

      <!-- Responsive Team Grid -->
      <div v-if="filteredMembers.length > 0" class="at-grid">
        <article
          v-for="member in filteredMembers"
          :key="member.id"
          class="at-card group"
          @click="handleMemberClick(member, $event)"
        >
          <div class="at-card-media">
            <img
              :src="member.image"
              :alt="member.name"
              @error="handleImgError($event, member.name)"
              loading="lazy"
              decoding="async"
              class="at-card-img"
              referrerpolicy="no-referrer"
            />
            <div class="at-card-overlay"></div>

            <div class="at-card-top-pills">
              <span v-if="member.experienceYears" class="at-exp-badge">
                🏅 {{ member.experienceYears }}
              </span>
              <span v-if="member.countriesVisited" class="at-summits-badge">
                ⛰ {{ member.countriesVisited }}
              </span>
            </div>
          </div>

          <div class="at-card-body">
            <span class="at-role">{{ member.role }}</span>
            <h2 class="at-card-title">{{ member.name }}</h2>
            <p class="at-card-desc">{{ member.bio }}</p>

            <div v-if="member.languages || member.favDest" class="at-specs-row">
              <span v-if="member.languages" class="at-spec-item">🗣️ {{ member.languages }}</span>
              <span v-if="member.favDest" class="at-spec-item">📍 {{ member.favDest }}</span>
            </div>

            <div class="at-card-footer">
              <span class="at-contact-hint">
                {{ member.phone || member.email || t('modal.teamExpert') }}
              </span>
              <span class="at-open-btn">
                {{ t('nav.meet') }} →
              </span>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="at-empty">
        <p>{{ t('team.empty') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.all-team-page {
  min-height: 100vh;
  width: 100%;
  padding: 108px 16px 64px;
}

@media (min-width: 768px) {
  .all-team-page {
    padding: 120px 32px 80px;
  }
}

.all-team-container {
  max-width: 1240px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.at-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.at-title-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.at-kicker {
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

.at-title {
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: -0.025em;
  font-size: clamp(2rem, 4.5vw, 3rem);
  line-height: 1.1;
  color: var(--color-dark);
}

.at-subtitle {
  font-size: 0.95rem;
  color: var(--color-text-light);
  max-width: 680px;
  line-height: 1.55;
}

.at-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 24px;
  background: var(--color-white);
  border: 1px solid var(--color-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.03);
}

@media (min-width: 640px) {
  .at-controls {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.at-count-meta {
  font-size: 12.5px;
  color: var(--color-text-light);
  display: flex;
  align-items: center;
  gap: 4px;
}

.at-count-meta strong {
  color: var(--color-dark);
  font-weight: 800;
}

.at-search-wrap {
  position: relative;
  width: 100%;
}

@media (min-width: 640px) {
  .at-search-wrap {
    width: 300px;
    flex-shrink: 0;
  }
}

.at-search-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  font-size: 13px;
  pointer-events: none;
}

html[dir="rtl"] .at-search-icon {
  left: auto;
  right: 14px;
}

.at-search-input {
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

html[dir="rtl"] .at-search-input {
  padding: 10px 38px 10px 14px;
}

.at-search-input:focus {
  border-color: var(--color-primary);
}

.at-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
}

@media (min-width: 640px) {
  .at-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .at-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.at-card {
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

.at-card:hover {
  transform: translateY(-6px);
  border-color: var(--color-primary);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.1);
}

.at-card-media {
  position: relative;
  height: 240px;
  overflow: hidden;
  background: var(--color-bg-card);
}

.at-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  transition: transform 0.6s ease;
}

.at-card:hover .at-card-img {
  transform: scale(1.06);
}

.at-card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.05) 55%, transparent 100%);
}

.at-card-top-pills {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.at-exp-badge {
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 4px 12px;
  border-radius: 9999px;
}

.at-summits-badge {
  background: rgba(15, 23, 42, 0.78);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
  backdrop-filter: blur(6px);
}

.at-card-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.at-role {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-primary-dark);
}

.at-card-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.25rem;
  line-height: 1.25;
  color: var(--color-dark);
}

.at-card-desc {
  font-size: 13px;
  color: var(--color-text-light);
  line-height: 1.55;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.at-specs-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-text-muted);
  padding-top: 10px;
  border-top: 1px dashed var(--color-border);
}

.at-spec-item {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.at-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
}

.at-contact-hint {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--color-text-light);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.at-open-btn {
  padding: 9px 18px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  box-shadow: 0 4px 14px rgba(245, 166, 35, 0.25);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.at-card:hover .at-open-btn {
  transform: translateX(3px);
}

.at-empty {
  text-align: center;
  padding: 64px 20px;
  color: var(--color-text-muted);
  font-size: 14px;
}
</style>
