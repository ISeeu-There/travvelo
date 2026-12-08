<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '../store';

import DashboardOverview from './dashboard/DashboardOverview.vue';
import DashboardBookings from './dashboard/DashboardBookings.vue';
import DashboardTeam     from './dashboard/DashboardTeam.vue';
import DashboardPackages from './dashboard/DashboardPackages.vue';
import DashboardPartners from './dashboard/DashboardPartners.vue';

export type DashboardTab = 'overview' | 'users' | 'team' | 'programs' | 'sponsors';

const activeTab = ref<DashboardTab>('overview');

const pendingUsersCount = computed(() => store.bookings.filter(b => b.status === 'pending').length);

const navItems: Array<{ id: DashboardTab; label: string; icon: string }> = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'users',    label: 'Users',    icon: '🥾' },
  { id: 'team',     label: 'Our Team', icon: '👥' },
  { id: 'programs', label: 'Programs', icon: '⛰️' },
  { id: 'sponsors', label: 'Sponsors', icon: '🤝' }
];

const getBadgeCount = (tabId: DashboardTab): number | null => {
  if (tabId === 'users') return pendingUsersCount.value;
  if (tabId === 'team') return store.teamMembers.length;
  if (tabId === 'programs') return store.packages.length;
  if (tabId === 'sponsors') return store.partners.length;
  return null;
};
</script>

<template>
  <div class="dash-shell flex-1 flex flex-col min-h-0 lg:overflow-hidden relative">
    <!-- Subtle warm radial dot pattern matching website surface -->
    <div class="dash-pattern-bg"></div>

    <div class="relative z-10 flex-1 flex flex-col min-h-0">
      <!-- Main Sidebar + Floating Workspace Layout -->
      <div class="dash-workspace-row flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        <!-- Floating Rounded 32px Sidebar Navigation Card -->
        <aside class="dash-sidebar scrollbar-none shrink-0" aria-label="Dashboard navigation">
          <div class="dash-sidebar-kicker hidden lg:block">Navigation</div>
          <nav class="dash-sidebar-nav">
            <button
              v-for="item in navItems"
              :key="item.id"
              type="button"
              @click="activeTab = item.id"
              class="dash-nav-btn"
              :class="activeTab === item.id ? 'dash-nav-btn--active' : 'dash-nav-btn--idle'"
            >
              <span class="dash-nav-left">
                <span class="dash-nav-icon">{{ item.icon }}</span>
                <span class="dash-nav-label">{{ item.label }}</span>
              </span>

              <span
                v-if="getBadgeCount(item.id) !== null"
                class="dash-nav-badge"
                :class="activeTab === item.id ? 'dash-nav-badge--active' : (item.id === 'users' && pendingUsersCount > 0 ? 'dash-nav-badge--alert' : '')"
              >
                {{ getBadgeCount(item.id) }}
              </span>
            </button>
          </nav>
        </aside>

        <!-- Main Content Workspace Card -->
        <main class="dash-main-panel flex-1 min-w-0 min-h-0 overflow-y-auto">
          <DashboardOverview v-if="activeTab === 'overview'" @navigate="(t: DashboardTab) => activeTab = t" />
          <DashboardBookings v-else-if="activeTab === 'users'" />
          <DashboardTeam     v-else-if="activeTab === 'team'" />
          <DashboardPackages v-else-if="activeTab === 'programs'" />
          <DashboardPartners v-else-if="activeTab === 'sponsors'" />
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dash-shell {
  width: 100%;
}

.dash-pattern-bg {
  position: absolute;
  inset: 0;
  opacity: 0.03;
  pointer-events: none;
  background-image: radial-gradient(var(--color-dark) 1px, transparent 0);
  background-size: 24px 24px;
}

/* Floating Rounded 32px Sidebar */
.dash-sidebar {
  background: #ffffff;
  border: 1px solid rgba(229, 224, 216, 0.85);
  border-radius: 32px;
  padding: 14px;
  box-shadow: 0 12px 32px rgba(26, 26, 26, 0.04);
  overflow-x: auto;
}

@media (min-width: 1024px) {
  .dash-sidebar {
    width: 268px;
    padding: 20px;
    overflow-y: auto;
    overflow-x: hidden;
  }
}

.dash-sidebar-kicker {
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #94a3b8;
  padding: 0 10px 12px;
}

.dash-sidebar-nav {
  display: flex;
  flex-direction: row;
  gap: 8px;
}

@media (min-width: 1024px) {
  .dash-sidebar-nav {
    flex-direction: column;
    gap: 10px;
  }
}

.dash-nav-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
  flex-shrink: 0;
}

@media (min-width: 1024px) {
  .dash-nav-btn {
    width: 100%;
    padding: 13px 18px;
  }
}

.dash-nav-btn--idle {
  background: transparent;
  color: #475569;
  border-color: rgba(229, 224, 216, 0.45);
}

.dash-nav-btn--idle:hover {
  background: #FFF8ED;
  color: #1A1A1A;
  border-color: rgba(245, 166, 35, 0.35);
  transform: translateX(3px);
}

.dash-nav-btn--active {
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-weight: 800;
  box-shadow: 0 8px 20px rgba(245, 166, 35, 0.28);
}

.dash-nav-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dash-nav-icon {
  font-size: 1.05rem;
  line-height: 1;
}

.dash-nav-badge {
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  padding: 2px 9px;
  border-radius: 9999px;
  background: #F1EBE3;
  color: #475569;
}

.dash-nav-badge--active {
  background: rgba(26, 26, 26, 0.16);
  color: #1A1A1A;
}

.dash-nav-badge--alert {
  background: rgba(245, 166, 35, 0.18);
  color: #D48212;
}

/* Main Content Floating Panel */
.dash-main-panel {
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(229, 224, 216, 0.75);
  border-radius: 32px;
  padding: 1.5rem;
  backdrop-filter: blur(16px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.03);
}

@media (min-width: 768px) {
  .dash-main-panel {
    padding: 2rem;
  }
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
