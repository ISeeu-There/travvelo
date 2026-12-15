<script setup lang="ts">
import { computed } from 'vue';
import { store, getProgramReservationCount, type RandonneeProgram } from '../../store';
import { useI18n } from '../../i18n';

const { t, locale } = useI18n();

const getLocName = (p: RandonneeProgram) => {
  if (locale.value === 'ar') return p.nameAr || p.name;
  if (locale.value === 'fr') return p.nameFr || p.name;
  return p.name;
};

const emit = defineEmits<{
  (e: 'navigate', tab: 'overview' | 'users' | 'team' | 'programs' | 'sponsors'): void;
}>();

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
  return store.packages.map(p => {
    const reserved = getProgramReservationCount(p.id);
    return {
      ...p,
      reserved,
      percent: Math.round((reserved / maxReserved) * 100)
    };
  });
});
</script>

<template>
  <div class="ov-page animate-fade-in">
    <!-- Top Bento Highlight Cards -->
    <div class="ov-stat-grid">
      <!-- Card 1: Pending Applicants -->
      <div class="ov-stat-card group cursor-pointer" @click="emit('navigate', 'users')">
        <div class="ov-stat-accent ov-stat-accent--gold"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">{{ t('dashboard.overview.awaitingTitle') }}</span>
          <span class="ov-badge ov-badge--gold">{{ t('dashboard.overview.callQueue') }}</span>
        </div>
        <h3 class="ov-stat-value">{{ pendingApplicants.length }} {{ t('dashboard.overview.hikers') }}</h3>
        <p class="ov-stat-note">
          <span class="ov-pulse ov-pulse--gold"></span>
          {{ t('dashboard.overview.awaitingNote') }}
        </p>
      </div>

      <!-- Card 2: Confirmed Hikers -->
      <div class="ov-stat-card group cursor-pointer" @click="emit('navigate', 'users')">
        <div class="ov-stat-accent ov-stat-accent--green"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">{{ t('dashboard.overview.confirmedTitle') }}</span>
          <span class="ov-badge ov-badge--green">{{ t('dashboard.overview.ready') }}</span>
        </div>
        <h3 class="ov-stat-value">{{ confirmedApplicants.length }} / {{ totalApplicants }}</h3>
        <p class="ov-stat-note">
          <span class="ov-pulse ov-pulse--green"></span>
          {{ t('dashboard.overview.confirmedNote') }}
        </p>
      </div>

      <!-- Card 3: Active Hiking Programs -->
      <div class="ov-stat-card group cursor-pointer ov-span-profit" @click="emit('navigate', 'programs')">
        <div class="ov-stat-accent ov-stat-accent--gold"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">{{ t('dashboard.overview.trailsTitle') }}</span>
          <span class="ov-badge ov-badge--gold">{{ store.packages.length }} {{ t('dashboard.overview.total') }}</span>
        </div>
        <h3 class="ov-stat-value">{{ activeProgramsCount }} {{ t('dashboard.overview.live') }} · {{ memoryHighlightsCount }} {{ t('dashboard.overview.memories') }}</h3>
        <p class="ov-stat-note">
          {{ t('dashboard.overview.trailsNote') }}
        </p>
      </div>
    </div>

    <!-- Program Demand Breakdown -->
    <div class="ov-ratio-card">
      <div class="ov-ratio-header">
        <span>{{ t('dashboard.overview.resPerProgram') }}</span>
        <button type="button" @click="emit('navigate', 'programs')" class="ov-link-btn">
          {{ t('dashboard.overview.configurePrograms') }}
        </button>
      </div>

      <div v-if="programBreakdown.length > 0" class="ov-prog-list">
        <div v-for="prog in programBreakdown" :key="prog.id" class="ov-prog-row">
          <div class="ov-prog-info">
            <img :src="prog.image" :alt="getLocName(prog)" loading="lazy" decoding="async" class="ov-prog-thumb" />
            <div class="min-w-0 flex-1">
              <strong class="ov-prog-name">{{ getLocName(prog) }}</strong>
              <div class="ov-prog-tags">
                <span class="ov-mini-tag">{{ t('programs.difficulty.' + prog.difficulty) }}</span>
                <span class="ov-mini-tag ov-mini-tag--amber">{{ prog.priceVal }}</span>
                <span v-if="prog.showInPrograms" class="ov-mini-tag ov-mini-tag--green">{{ t('dashboard.overview.nosProgrammes') }}</span>
                <span v-if="prog.showInTopDestinations" class="ov-mini-tag ov-mini-tag--sky">{{ t('dashboard.overview.topDestination') }}</span>
              </div>
            </div>
          </div>

          <div class="ov-prog-bar-col">
            <div class="ov-prog-count-row">
              <span class="ov-prog-count">{{ prog.reserved }} {{ t('dashboard.overview.reserved') }}</span>
            </div>
            <div class="ov-ratio-bar-track">
              <div class="ov-prog-bar-fill" :style="{ width: `${prog.reserved > 0 ? Math.max(12, prog.percent) : 0}%` }"></div>
            </div>
          </div>
        </div>
      </div>

      <p v-else class="ov-empty-inline">{{ t('dashboard.overview.noPrograms') }}</p>
    </div>

    <!-- Quick Snapshot Counters & Recent Users -->
    <div class="ov-bottom-split">
      <!-- Pending Users Preview -->
      <div class="ov-registry-card">
        <div class="ov-ratio-header">
          <span>{{ t('dashboard.overview.recentHikers') }}</span>
          <button type="button" @click="emit('navigate', 'users')" class="ov-link-btn">
            {{ t('dashboard.overview.openUsers') }} ({{ totalApplicants }}) →
          </button>
        </div>

        <div v-if="store.bookings.length > 0" class="ov-recent-users">
          <div v-for="u in store.bookings.slice(0, 4)" :key="u.id" class="ov-recent-user-row">
            <div class="ov-recent-user-left">
              <div class="ov-mini-avatar">{{ u.clientName.charAt(0) }}</div>
              <div class="ov-recent-user-meta">
                <strong class="ov-recent-name">{{ u.clientName }}</strong>
                <span class="ov-recent-sub">{{ u.packageName }} · {{ u.clientPhone }}</span>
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
      </div>

      <!-- Team & Sponsors Snapshot -->
      <div class="ov-registry-card">
        <h4 class="ov-registry-title">{{ t('dashboard.overview.agencyDirectory') }}</h4>
        <div class="ov-dir-grid">
          <div class="ov-registry-item cursor-pointer" @click="emit('navigate', 'team')">
            <span class="ov-registry-label">{{ t('dashboard.overview.ourTeamGuides') }}</span>
            <strong class="ov-registry-value">{{ store.teamMembers.length }}</strong>
            <span class="ov-dir-sub">{{ t('dashboard.overview.teamSub') }}</span>
          </div>
          <div class="ov-registry-item cursor-pointer" @click="emit('navigate', 'sponsors')">
            <span class="ov-registry-label">{{ t('dashboard.overview.sponsorsAlliances') }}</span>
            <strong class="ov-registry-value">{{ store.partners.length }}</strong>
            <span class="ov-dir-sub">{{ t('dashboard.overview.sponsorsSub') }}</span>
          </div>
          <div class="ov-registry-item cursor-pointer" @click="emit('navigate', 'programs')">
            <span class="ov-registry-label">{{ t('dashboard.overview.programsShown') }}</span>
            <strong class="ov-registry-value">{{ activeProgramsCount }}</strong>
            <span class="ov-dir-sub">{{ t('dashboard.overview.programsShownSub') }}</span>
          </div>
          <div class="ov-registry-item cursor-pointer" @click="emit('navigate', 'programs')">
            <span class="ov-registry-label">{{ t('dashboard.overview.topMemories') }}</span>
            <strong class="ov-registry-value">{{ memoryHighlightsCount }}</strong>
            <span class="ov-dir-sub">{{ t('dashboard.overview.topMemoriesSub') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.ov-pulse--gold { background: #F5A623; }

.ov-link-btn {
  background: transparent;
  border: none;
  color: #E8951A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
}
.ov-link-btn:hover {
  text-decoration: underline;
}

.ov-prog-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.ov-prog-row {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 14px;
  border-radius: 20px;
  background: rgba(248, 246, 243, 0.65);
  border: 1px solid rgba(229, 224, 216, 0.7);
}
@media (min-width: 768px) {
  .ov-prog-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.ov-prog-info {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  width: 100%;
  min-width: 0;
}

.ov-prog-thumb {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  object-fit: cover;
  flex-shrink: 0;
}

.ov-prog-name {
  display: block;
  font-family: var(--font-sans);
  letter-spacing: -0.015em;
  font-size: 0.95rem;
  font-weight: 800;
  color: #1A1A1A;
}

.ov-prog-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.ov-mini-tag {
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 9999px;
  background: #F1EBE3;
  color: #475569;
}
.ov-mini-tag--amber { background: rgba(245, 166, 35, 0.14); color: #D48212; }
.ov-mini-tag--green { background: rgba(16, 185, 129, 0.14); color: #059669; }
.ov-mini-tag--sky { background: rgba(14, 165, 233, 0.14); color: #0284c7; }

.ov-prog-bar-col {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
@media (min-width: 768px) {
  .ov-prog-bar-col {
    width: 220px;
    flex-shrink: 0;
  }
}

.ov-prog-count-row {
  display: flex;
  justify-content: flex-end;
}

.ov-prog-count {
  font-size: 11px;
  font-weight: 800;
  color: #E8951A;
}

.ov-prog-bar-fill {
  height: 100%;
  background: linear-gradient(to right, #F5A623, #E8951A);
  border-radius: 9999px;
  transition: width 0.5s ease;
}

.ov-bottom-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}
@media (min-width: 1024px) {
  .ov-bottom-split {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  }
}

.ov-recent-users {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.ov-recent-user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  padding: 10px 14px;
  border-radius: 18px;
  background: rgba(248, 246, 243, 0.65);
  border: 1px solid rgba(229, 224, 216, 0.7);
}

.ov-recent-user-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.ov-recent-user-meta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.ov-mini-avatar {
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #F5A623, #E8951A);
  color: #1A1A1A;
  font-weight: 900;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ov-recent-name {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: #1A1A1A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ov-recent-sub {
  display: block;
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ov-dir-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.ov-dir-sub {
  display: block;
  font-size: 10px;
  color: #64748b;
  margin-top: 4px;
  word-break: break-word;
}

.ov-empty-inline {
  font-size: 12px;
  color: #94a3b8;
  text-align: center;
  padding: 1.5rem 0;
}
</style>
