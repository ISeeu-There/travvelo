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
  (e: 'goWebsite'): void;
}>();

const { t, locale, setLocale } = useI18n();

const activeTab = ref<DashboardTab>('overview');
const createProgramSignal = ref(0);

const isDrawerOpen = computed({
  get: () => props.drawerOpen,
  set: (val: boolean) => emit('update:drawerOpen', val)
});

const pendingUsersCount = computed(() => store.bookings.filter(b => b.status === 'pending').length);

const adminDisplayName = computed(() => {
  const email = authState.user?.email || '';
  if (!email) return 'Admin';
  const localPart = email.split('@')[0] || 'Admin';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
});

const adminInitial = computed(() => adminDisplayName.value.charAt(0).toUpperCase() || 'A');

const navItems = computed<Array<{ id: DashboardTab; label: string }>>(() => [
  { id: 'overview', label: t('dashboard.tabs.overview') },
  { id: 'users',    label: t('dashboard.tabs.users') },
  { id: 'team',     label: t('dashboard.tabs.team') },
  { id: 'programs', label: t('dashboard.tabs.programs') },
  { id: 'sponsors', label: t('dashboard.tabs.sponsors') }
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

const handleCreateProgram = () => {
  createProgramSignal.value += 1;
  activeTab.value = 'programs';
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

const handleResize = () => {
  if (typeof window !== 'undefined' && window.innerWidth >= 1024 && isDrawerOpen.value) {
    isDrawerOpen.value = false;
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('resize', handleResize);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <div class="dash-shell flex-1 flex flex-col lg:flex-row min-h-0 overflow-x-hidden lg:overflow-hidden relative" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
    <!-- Mobile Compact Top Header (< lg) -->
    <header class="dash-mobile-topbar lg:hidden">
      <button
        type="button"
        class="dash-mobile-menu-trigger"
        :aria-expanded="isDrawerOpen"
        :aria-label="t('dashboard.menu')"
        @click="isDrawerOpen = true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <span>{{ t('dashboard.menu') }}</span>
      </button>

      <button type="button" class="dash-brand-inline" @click="selectTab('overview')">
        <svg class="dash-mountain-mark" viewBox="0 0 48 34" fill="none" aria-hidden="true">
          <path d="M4 30 L17 8 L26 22 L33 13 L44 30 Z" fill="#10B981" fill-opacity="0.22"/>
          <path d="M4 30 L17 8 L26 22 L33 13 L44 30" stroke="#059669" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13 15 L17 8 L21 15" stroke="#F5A623" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="dash-brand-wordmark">{{ t('nav.logo') }}</span>
      </button>

      <button type="button" class="dash-mobile-web-btn" @click="emit('goWebsite')">
        🌐 {{ t('nav.website') }}
      </button>
    </header>

    <!-- Mobile Slide-Out Navigation Drawer -->
    <Teleport to="body">
      <Transition name="drawer-fade">
        <div
          v-if="isDrawerOpen"
          class="dash-drawer-backdrop lg:hidden"
          :dir="locale === 'ar' ? 'rtl' : 'ltr'"
          @click.self="isDrawerOpen = false"
        >
          <aside class="dash-drawer" aria-label="Dashboard navigation drawer">
            <div class="dash-drawer-header">
              <div class="dash-brand-inline">
                <svg class="dash-mountain-mark" viewBox="0 0 48 34" fill="none" aria-hidden="true">
                  <path d="M4 30 L17 8 L26 22 L33 13 L44 30 Z" fill="#10B981" fill-opacity="0.22"/>
                  <path d="M4 30 L17 8 L26 22 L33 13 L44 30" stroke="#059669" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M13 15 L17 8 L21 15" stroke="#F5A623" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span class="dash-brand-wordmark">{{ t('nav.logo') }}</span>
              </div>

              <button
                type="button"
                class="dash-drawer-close"
                aria-label="Close navigation menu"
                @click="isDrawerOpen = false"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <nav class="dash-nav-list">
              <button
                v-for="item in navItems"
                :key="item.id"
                type="button"
                @click="selectTab(item.id)"
                class="dash-nav-btn"
                :class="activeTab === item.id ? 'dash-nav-btn--active' : 'dash-nav-btn--idle'"
              >
                <span class="dash-nav-left">
                  <span class="dash-nav-svg" aria-hidden="true">
                    <svg v-if="item.id === 'overview'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
                    <svg v-else-if="item.id === 'users'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <svg v-else-if="item.id === 'team'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"/></svg>
                    <svg v-else-if="item.id === 'programs'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                    <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  </span>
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

            <!-- Language Switcher -->
            <div class="dash-lang-box">
              <div class="dash-lang-title-row">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                <span class="dash-lang-label">{{ t('dashboard.language') }}</span>
              </div>
              <div dir="ltr" class="dash-lang-switcher">
                <button type="button" @click="setLocale('en')" class="dash-lang-btn" :class="{ active: locale === 'en' }">EN</button>
                <button type="button" @click="setLocale('fr')" class="dash-lang-btn" :class="{ active: locale === 'fr' }">FR</button>
                <button type="button" @click="setLocale('ar')" class="dash-lang-btn" :class="{ active: locale === 'ar' }">AR</button>
              </div>
            </div>

            <!-- Profile + Website + Sign Out -->
            <div class="dash-sidebar-footer">
              <div class="dash-profile-pill">
                <div class="dash-profile-avatar">{{ adminInitial }}</div>
                <div class="dash-profile-meta">
                  <strong class="dash-profile-name">{{ adminDisplayName }}</strong>
                  <span class="dash-profile-role">{{ t('dashboard.roleAdmin') }}</span>
                </div>
              </div>

              <div class="dash-footer-actions">
                <button type="button" class="dash-footer-btn dash-footer-btn--web" @click="emit('goWebsite'); isDrawerOpen = false">
                  🌐 <span>{{ t('nav.website') }}</span>
                </button>
                <button type="button" class="dash-footer-btn dash-footer-btn--logout" @click="handleSignOut" :title="t('dashboard.signOut')">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  <span>{{ t('dashboard.signOut') }}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <!-- Desktop Docked Full-Height Sidebar -->
    <aside class="dash-sidebar hidden lg:flex flex-col shrink-0" aria-label="Dashboard navigation">
      <!-- Top Brand Mark -->
      <button type="button" class="dash-sidebar-brand" @click="selectTab('overview')">
        <svg class="dash-mountain-mark dash-mountain-mark--lg" viewBox="0 0 48 34" fill="none" aria-hidden="true">
          <path d="M4 30 L17 8 L26 22 L33 13 L44 30 Z" fill="#10B981" fill-opacity="0.2"/>
          <path d="M4 30 L17 8 L26 22 L33 13 L44 30" stroke="#059669" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13 15 L17 8 L21 15" stroke="#F5A623" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="dash-brand-wordmark dash-brand-wordmark--lg">{{ t('nav.logo') }}</span>
      </button>

      <!-- Navigation Links -->
      <nav class="dash-nav-list">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          @click="selectTab(item.id)"
          class="dash-nav-btn"
          :class="activeTab === item.id ? 'dash-nav-btn--active' : 'dash-nav-btn--idle'"
        >
          <span class="dash-nav-left">
            <span class="dash-nav-svg" aria-hidden="true">
              <svg v-if="item.id === 'overview'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
              <svg v-else-if="item.id === 'users'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <svg v-else-if="item.id === 'team'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"/></svg>
              <svg v-else-if="item.id === 'programs'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </span>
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

      <!-- Language Switcher -->
      <div class="dash-lang-box">
        <div class="dash-lang-title-row">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          <span class="dash-lang-label">{{ t('dashboard.language') }}</span>
        </div>
        <div dir="ltr" class="dash-lang-switcher">
          <button type="button" @click="setLocale('en')" class="dash-lang-btn" :class="{ active: locale === 'en' }">EN</button>
          <button type="button" @click="setLocale('fr')" class="dash-lang-btn" :class="{ active: locale === 'fr' }">FR</button>
          <button type="button" @click="setLocale('ar')" class="dash-lang-btn" :class="{ active: locale === 'ar' }">AR</button>
        </div>
      </div>

      <!-- Bottom Admin Profile Card + Website & Sign Out -->
      <div class="dash-sidebar-footer">
        <div class="dash-profile-pill" :title="authState.user?.email || ''">
          <div class="dash-profile-avatar">{{ adminInitial }}</div>
          <div class="dash-profile-meta">
            <strong class="dash-profile-name">{{ adminDisplayName }}</strong>
            <span class="dash-profile-role">{{ t('dashboard.roleAdmin') }}</span>
          </div>
        </div>

        <div class="dash-footer-actions">
          <button type="button" class="dash-footer-btn dash-footer-btn--web" @click="emit('goWebsite')">
            🌐 <span>{{ t('nav.website') }}</span>
          </button>
          <button type="button" class="dash-footer-btn dash-footer-btn--logout" @click="handleSignOut" :title="t('dashboard.signOut')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>{{ t('dashboard.signOut') }}</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Full-Bleed Workspace Viewport -->
    <main class="dash-main-panel flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden">
      <DashboardOverview
        v-if="activeTab === 'overview'"
        @navigate="(tab: DashboardTab) => selectTab(tab)"
        @create-program="handleCreateProgram"
      />
      <div v-else class="dash-subpage-pad">
        <DashboardBookings v-if="activeTab === 'users'" />
        <DashboardTeam     v-else-if="activeTab === 'team'" />
        <DashboardPackages v-else-if="activeTab === 'programs'" :open-create-signal="createProgramSignal" />
        <DashboardPartners v-else-if="activeTab === 'sponsors'" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.dash-shell {
  width: 100%;
  background: #F6F5F1;
}

/* Mobile Compact Header Bar */
.dash-mobile-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 60px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid #EAE6DF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

@media (min-width: 1024px) {
  .dash-mobile-topbar {
    display: none;
  }
}

.dash-mobile-menu-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 9999px;
  background: linear-gradient(90deg, #F5A623 0%, #FFE0AC 100%);
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 800;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}

.dash-mobile-web-btn {
  padding: 7px 12px;
  border-radius: 9999px;
  border: 1px solid #E5E0D8;
  background: #ffffff;
  color: #1e293b;
  font-family: var(--font-sans);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}

.dash-brand-inline {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
}

.dash-mountain-mark {
  width: 28px;
  height: 20px;
  flex-shrink: 0;
}

.dash-mountain-mark--lg {
  width: 36px;
  height: 26px;
}

.dash-brand-wordmark {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #0f172a;
  white-space: nowrap;
}

.dash-brand-wordmark--lg {
  font-size: 1.35rem;
}

/* Desktop Full-Height Sidebar */
.dash-sidebar {
  display: none;
  width: 252px;
  height: 100%;
  background: #ffffff;
  border-inline-end: 1px solid #EAE6DF;
  padding: 24px 16px 20px;
  gap: 20px;
  overflow-y: auto;
  overflow-x: hidden;
}

@media (min-width: 1024px) {
  .dash-sidebar {
    display: flex;
    flex-direction: column;
  }
}

.dash-sidebar-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 8px 14px;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.dash-sidebar-brand:hover {
  transform: translateY(-1px);
}

.dash-nav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dash-nav-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 11px 14px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
}

.dash-nav-btn--idle {
  background: transparent;
  color: #334155;
}

.dash-nav-btn--idle:hover {
  background: #FAF6F0;
  color: #0f172a;
}

.dash-nav-btn--active {
  background: linear-gradient(90deg, #F5A623 0%, #FFE4B8 100%);
  color: #1A1A1A;
  font-weight: 800;
  box-shadow: 0 6px 16px rgba(245, 166, 35, 0.2);
}

.dash-nav-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dash-nav-svg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.85;
}

.dash-nav-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-nav-badge {
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  padding: 2px 8px;
  border-radius: 9999px;
  background: #F1EFEA;
  color: #475569;
  flex-shrink: 0;
}

.dash-nav-badge--active {
  background: rgba(26, 26, 26, 0.12);
  color: #1A1A1A;
}

.dash-nav-badge--alert {
  background: rgba(245, 166, 35, 0.18);
  color: #B45309;
}

/* Language Switcher */
.dash-lang-box {
  padding-top: 14px;
  border-top: 1px solid #F1EFEA;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dash-lang-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  padding: 0 4px;
}

.dash-lang-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}

.dash-lang-switcher {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3px;
  background: #F4F2EE;
  border: 1px solid #E8E4DC;
  border-radius: 9999px;
  padding: 3px;
}

.dash-lang-btn {
  padding: 6px 8px;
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
  background: #0f172a;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
}

/* Sidebar Footer: Admin Profile & Quick Actions */
.dash-sidebar-footer {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid #F1EFEA;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dash-profile-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 20px;
  background: #FAF8F5;
  border: 1px solid #EAE6DF;
}

.dash-profile-avatar {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #F5A623, #E8951A);
  color: #1A1A1A;
  font-weight: 800;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dash-profile-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dash-profile-name {
  font-size: 12.5px;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-profile-role {
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
}

.dash-footer-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.dash-footer-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.dash-footer-btn--web {
  background: #FAF8F5;
  border: 1px solid #EAE6DF;
  color: #1e293b;
}

.dash-footer-btn--web:hover {
  border-color: #F5A623;
  background: #FFF8ED;
}

.dash-footer-btn--logout {
  background: #fff1f2;
  border: 1px solid rgba(244, 63, 94, 0.2);
  color: #e11d48;
}

.dash-footer-btn--logout:hover {
  background: #e11d48;
  color: #ffffff;
}

/* Main Content Area */
.dash-main-panel {
  width: 100%;
  background: #F6F5F1;
}

.dash-subpage-pad {
  padding: 20px 14px 36px;
  max-width: 1280px;
  margin: 0 auto;
}

@media (min-width: 768px) {
  .dash-subpage-pad {
    padding: 28px 28px 44px;
  }
}

/* Mobile Slide-Out Drawer */
.dash-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: flex-start;
}

@media (min-width: 1024px) {
  .dash-drawer-backdrop {
    display: none;
  }
}

.dash-drawer {
  width: min(290px, 84vw);
  height: 100%;
  background: #ffffff;
  padding: 20px 16px;
  box-shadow: 12px 0 40px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
  animation: drawerSlideIn 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes drawerSlideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.dash-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid #F1EFEA;
}

.dash-drawer-close {
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  background: #F6F5F1;
  color: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #E5E0D8;
  cursor: pointer;
}
</style>
