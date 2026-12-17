<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { store } from '../store';
import { authState, signOutAdmin } from '../auth';
import { useI18n } from '../i18n';

import DashboardOverview from './dashboard/DashboardOverview.vue';
import DashboardBookings from './dashboard/DashboardBookings.vue';
import DashboardTeam     from './dashboard/DashboardTeam.vue';
import DashboardPackages from './dashboard/DashboardPackages.vue';
import DashboardPartners from './dashboard/DashboardPartners.vue';

export type DashboardTab = 'overview' | 'users' | 'team' | 'programs' | 'sponsors';

const props = withDefaults(
  defineProps<{
    drawerOpen?: boolean;
  }>(),
  {
    drawerOpen: false
  }
);

const emit = defineEmits<{
  (e: 'update:drawerOpen', value: boolean): void;
}>();

const { t, locale, setLocale } = useI18n();

const activeTab = ref<DashboardTab>('overview');
const isDrawerOpen = computed({
  get: () => props.drawerOpen,
  set: (val: boolean) => emit('update:drawerOpen', val)
});

const pendingUsersCount = computed(() => store.bookings.filter(b => b.status === 'pending').length);

const navItems = computed<Array<{ id: DashboardTab; label: string; icon: string }>>(() => [
  { id: 'overview', label: t('dashboard.tabs.overview'), icon: '📊' },
  { id: 'users',    label: t('dashboard.tabs.users'),    icon: '🥾' },
  { id: 'team',     label: t('dashboard.tabs.team'),     icon: '👥' },
  { id: 'programs', label: t('dashboard.tabs.programs'), icon: '⛰️' },
  { id: 'sponsors', label: t('dashboard.tabs.sponsors'), icon: '🤝' }
]);

const getBadgeCount = (tabId: DashboardTab): number | null => {
  if (tabId === 'users') return pendingUsersCount.value;
  if (tabId === 'team') return store.teamMembers.length;
  if (tabId === 'programs') return store.packages.length;
  if (tabId === 'sponsors') return store.partners.length;
  return null;
};

const selectTab = (tabId: DashboardTab) => {
  activeTab.value = tabId;
  isDrawerOpen.value = false;
};

const handleSignOut = async () => {
  isDrawerOpen.value = false;
  await signOutAdmin();
};

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isDrawerOpen.value) {
    isDrawerOpen.value = false;
  }
};

watch(isDrawerOpen, (open) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open ? 'hidden' : '';
  }
});

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <div class="dash-shell flex-1 flex flex-col min-h-0 overflow-x-hidden lg:overflow-hidden relative">
    <!-- Subtle warm radial dot pattern matching website surface -->
    <div class="dash-pattern-bg"></div>

    <div class="relative z-10 flex-1 flex flex-col min-h-0">
      <!-- Mobile Slide-Out Sidebar Drawer (triggered by Menu button in top navbar) -->
      <Teleport to="body">
        <Transition name="drawer-fade">
          <div
            v-if="isDrawerOpen"
            class="dash-drawer-backdrop lg:hidden"
            @click.self="isDrawerOpen = false"
          >
            <aside class="dash-drawer" aria-label="Dashboard navigation drawer">
              <div class="dash-drawer-header">
                <span class="dash-drawer-title">{{ t('dashboard.menu') }}</span>
                <button
                  type="button"
                  class="dash-drawer-close"
                  aria-label="Close navigation menu"
                  @click="isDrawerOpen = false"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <nav class="dash-drawer-nav">
                <button
                  v-for="item in navItems"
                  :key="item.id"
                  type="button"
                  @click="selectTab(item.id)"
                  class="dash-nav-btn dash-nav-btn--drawer"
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

              <!-- Language Switcher inside Drawer -->
              <div class="dash-lang-box">
                <span class="dash-lang-label">{{ t('dashboard.language') }}</span>
                <div dir="ltr" class="dash-lang-switcher">
                  <button
                    type="button"
                    @click="setLocale('en')"
                    class="dash-lang-btn"
                    :class="{ active: locale === 'en' }"
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    @click="setLocale('fr')"
                    class="dash-lang-btn"
                    :class="{ active: locale === 'fr' }"
                  >
                    FR
                  </button>
                  <button
                    type="button"
                    @click="setLocale('ar')"
                    class="dash-lang-btn"
                    :class="{ active: locale === 'ar' }"
                  >
                    AR
                  </button>
                </div>
              </div>

              <!-- Admin Account & Sign Out inside Drawer -->
              <div class="dash-account-box">
                <div v-if="authState.user?.email" class="dash-account-email" :title="authState.user.email">
                  <span class="dash-account-label">{{ t('dashboard.signedInAs') }}</span>
                  <span class="dash-account-value" dir="ltr">{{ authState.user.email }}</span>
                </div>
                <button type="button" class="dash-signout-btn" @click="handleSignOut">
                  <span>🚪</span>
                  <span>{{ t('dashboard.signOut') }}</span>
                </button>
              </div>
            </aside>
          </div>
        </Transition>
      </Teleport>

      <!-- Main Sidebar + Workspace Layout -->
      <div class="dash-workspace-row flex-1 flex flex-col lg:flex-row gap-4 lg:gap-6 min-h-0">
        <!-- Desktop Docked Sidebar Card -->
        <aside class="dash-sidebar hidden lg:block shrink-0" aria-label="Dashboard navigation">
          <div class="dash-sidebar-kicker">{{ t('dashboard.navigation') }}</div>
          <nav class="dash-sidebar-nav">
            <button
              v-for="item in navItems"
              :key="item.id"
              type="button"
              @click="selectTab(item.id)"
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

          <!-- Language Switcher inside Desktop Sidebar -->
          <div class="dash-lang-box">
            <span class="dash-lang-label">{{ t('dashboard.language') }}</span>
            <div dir="ltr" class="dash-lang-switcher">
              <button
                type="button"
                @click="setLocale('en')"
                class="dash-lang-btn"
                :class="{ active: locale === 'en' }"
              >
                EN
              </button>
              <button
                type="button"
                @click="setLocale('fr')"
                class="dash-lang-btn"
                :class="{ active: locale === 'fr' }"
              >
                FR
              </button>
              <button
                type="button"
                @click="setLocale('ar')"
                class="dash-lang-btn"
                :class="{ active: locale === 'ar' }"
              >
                AR
              </button>
            </div>
          </div>

          <!-- Admin Account & Sign Out inside Desktop Sidebar -->
          <div class="dash-account-box">
            <div v-if="authState.user?.email" class="dash-account-email" :title="authState.user.email">
              <span class="dash-account-label">{{ t('dashboard.signedInAs') }}</span>
              <span class="dash-account-value" dir="ltr">{{ authState.user.email }}</span>
            </div>
            <button type="button" class="dash-signout-btn" @click="handleSignOut">
              <span>🚪</span>
              <span>{{ t('dashboard.signOut') }}</span>
            </button>
          </div>
        </aside>

        <!-- Main Content Workspace Panel (full width on mobile) -->
        <main class="dash-main-panel flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden">
          <DashboardOverview v-if="activeTab === 'overview'" @navigate="(t: DashboardTab) => selectTab(t)" />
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

/* Mobile Menu Bar */
.dash-mobile-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #ffffff;
  border: 1px solid rgba(229, 224, 216, 0.85);
  border-radius: 20px;
  padding: 10px 14px;
  margin-bottom: 14px;
  box-shadow: 0 8px 24px rgba(26, 26, 26, 0.04);
}

.dash-menu-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  border: none;
  box-shadow: 0 6px 16px rgba(245, 166, 35, 0.25);
  transition: transform 0.2s ease;
}

.dash-menu-btn:active {
  transform: scale(0.96);
}

.dash-mobile-active {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 800;
  color: #1A1A1A;
}

.dash-mobile-active-label {
  letter-spacing: -0.01em;
}

/* Mobile Slide-Out Sidebar Drawer */
.dash-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: flex-start;
}

.dash-drawer {
  width: min(290px, 82vw);
  height: 100%;
  background: #ffffff;
  padding: 20px 16px;
  box-shadow: 12px 0 40px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
  animation: drawerSlideIn 0.24s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes drawerSlideIn {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.22s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.dash-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid #E5E0D8;
}

.dash-drawer-title {
  font-family: var(--font-sans);
  font-size: 1rem;
  font-weight: 800;
  color: #1A1A1A;
  letter-spacing: -0.01em;
}

.dash-drawer-close {
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  background: #F5F2ED;
  color: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #E5E0D8;
  cursor: pointer;
}

.dash-drawer-nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dash-nav-btn--drawer {
  width: 100%;
  padding: 13px 18px;
}

/* Desktop Floating Rounded 32px Sidebar */
.dash-sidebar {
  background: #ffffff;
  border: 1px solid rgba(229, 224, 216, 0.85);
  border-radius: 32px;
  width: 268px;
  padding: 20px;
  box-shadow: 0 12px 32px rgba(26, 26, 26, 0.04);
  overflow-y: auto;
  overflow-x: hidden;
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
  flex-direction: column;
  gap: 10px;
}

.dash-nav-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 13px 18px;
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

/* Main Content Panel — flush full-width cards on mobile, frosted panel on desktop */
.dash-main-panel {
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
}

@media (min-width: 1024px) {
  .dash-main-panel {
    background: rgba(255, 255, 255, 0.72);
    border: 1px solid rgba(229, 224, 216, 0.75);
    border-radius: 32px;
    padding: 2rem;
    backdrop-filter: blur(16px);
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.03);
  }
}

.dash-lang-box {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #E5E0D8;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dash-lang-label {
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #94a3b8;
  padding: 0 4px;
}

.dash-lang-switcher {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  background: #F1EBE3;
  border: 1px solid rgba(229, 224, 216, 0.85);
  border-radius: 9999px;
  padding: 4px;
}

.dash-lang-btn {
  padding: 8px 10px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dash-lang-btn.active {
  background: #1A1A1A;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
}

.dash-account-box {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #E5E0D8;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dash-account-email {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 4px;
}

.dash-account-label {
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94a3b8;
}

.dash-account-value {
  font-size: 11px;
  font-weight: 700;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dash-signout-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px 14px;
  border-radius: 9999px;
  border: 1px solid rgba(244, 63, 94, 0.25);
  background: #fff1f2;
  color: #e11d48;
  font-family: var(--font-sans);
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.dash-signout-btn:hover {
  background: #e11d48;
  color: #ffffff;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
