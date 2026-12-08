<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { store } from '../store';

import DashboardOverview     from './dashboard/DashboardOverview.vue';
import DashboardFinancials   from './dashboard/DashboardFinancials.vue';
import DashboardBookings     from './dashboard/DashboardBookings.vue';
import DashboardPackages     from './dashboard/DashboardPackages.vue';
import DashboardDestinations from './dashboard/DashboardDestinations.vue';
import DashboardTeam         from './dashboard/DashboardTeam.vue';
import DashboardServices     from './dashboard/DashboardServices.vue';
import DashboardPartners     from './dashboard/DashboardPartners.vue';

// Navigation
const activeTab = ref<'overview' | 'financials' | 'bookings' | 'packages' | 'destinations' | 'team' | 'services' | 'partners'>('overview');

// System clock
const currentTime = ref('');
let clockInterval: any = null;

const updateClock = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
};

onMounted(() => {
  updateClock();
  clockInterval = setInterval(updateClock, 1000);
});

onUnmounted(() => {
  if (clockInterval) clearInterval(clockInterval);
});

// Shared computed props passed down to Overview
const totalRevenue = computed(() =>
  store.moneyTransactions.filter(t => t.type === 'revenue').reduce((sum, item) => sum + item.amount, 0)
);
const totalExpenses = computed(() =>
  store.moneyTransactions.filter(t => t.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
);
const netProfit = computed(() => totalRevenue.value - totalExpenses.value);

const totalBookingsCount    = computed(() => store.bookings.length);
const pendingBookingsCount  = computed(() => store.bookings.filter(b => b.status === 'pending').length);
const approvedBookingsCount = computed(() => store.bookings.filter(b => b.status === 'approved').length);

const formatCurrency = (val: number) => new Intl.NumberFormat('en-US').format(val) + ' DZD';

const sparklinePath = computed(() => {
  const txns = [...store.moneyTransactions].reverse();
  if (txns.length < 2) return 'M 10,40 L 290,40';
  let bal = 0;
  const points = txns.map(t => {
    bal += t.type === 'revenue' ? t.amount : -t.amount;
    return bal;
  });
  const min = Math.min(...points, 0);
  const max = Math.max(...points, 100000);
  const range = max - min || 1;
  const w = 300, h = 60, pad = 5;
  return points.map((v, i) => {
    const x = pad + (i / (points.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
});
</script>

<template>
  <div class="dashboard-custom-container h-full flex flex-col pb-4 overflow-hidden">
    <!-- Outer decorative soft pattern wrapper -->
    <div class="absolute inset-0 bg-radial-gradient opacity-[0.03] pointer-events-none" style="background-image: radial-gradient(var(--color-dark) 1px, transparent 0); background-size: 24px 24px;"></div>

    <div class="relative z-10 space-y-6 flex-1 flex flex-col min-h-0">
      <!-- Premium Design Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#E5E0D8] dark:border-slate-800/80 pb-6 shrink-0">
        <div class="space-y-2" style="margin-bottom: 20px; margin-left: 20px;">
          <div class="inline-flex items-center gap-2 px-3 py-1 bg-[#FFF8ED] dark:bg-[#1C140A] border border-[#F5A623]/20 rounded-full" style="margin-bottom: 20px; margin-left: 20px;">
            <span class="w-1.5 h-1.5 rounded-full bg-[#F5A623] animate-pulse"></span>
            <span class="text-[10px] font-bold uppercase tracking-widest text-[#F5A623]" >Tripora Operations Terminal</span>
          </div>
          <h1 class="text-4xl md:text-5xl font-serif italic font-extrabold text-slate-900 dark:text-white tracking-tight">
            Agency <span class="text-[#F5A623] highlight-underline">Console</span>
          </h1>
          <p class="text-slate-500 dark:text-slate-400 text-sm max-w-xl font-sans font-medium">
            Manage your high-end destinations, pilgrimage programs, client queue pipelines, and luxury operations ledger.
          </p>
        </div>

        <!-- Clock & Security -->
        <div class="flex flex-wrap sm:flex-nowrap items-center gap-4 bg-white/90 dark:bg-slate-900/90 border border-[#E5E0D8]/80 dark:border-slate-800/80 p-4 rounded-[24px] shadow-sm w-full md:w-auto justify-between md:justify-start shrink-0" style="margin-bottom: 20px; margin-right: 20px;">
          <div class="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-800 flex-1 sm:flex-initial">
            <span class="text-lg flex items-center justify-center">⏱️</span>
            <div>
              <span class="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Clock Out</span>
              <span class="font-mono text-sm font-bold text-slate-950 dark:text-white">{{ currentTime || '00:00:00' }}</span>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-1 sm:flex-initial">
            <span class="text-lg flex items-center justify-center">🛡️</span>
            <div style="margin-right: 10px;">
              <span class="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Database Sync</span>
              <span v-if="store.isSupabaseConnected" class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                Supabase Live
              </span>
              <span v-else class="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                Local &amp; Cache Mode
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Core Operations Layout Grid -->
      <div class="flex gap-6 lg:h-full">

        <!-- Sidebar Navigation Card -->
        <aside class="lg:col-span-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-y-auto gap-2  rounded-[32px] bg-white dark:bg-[#1A1A1A] border border-[#E5E0D8]/60 dark:border-slate-800/80 shadow-md shadow-amber-900/[0.02] lg:sticky lg:top-0 scrollbar-none shrink-0 lg:h-full" style="margin-bottom: 20px; margin-left: 20px;padding: 20px; width: 350px; ">
          <button
            v-for="tab in ['overview', 'financials', 'bookings', 'packages', 'destinations', 'team', 'services', 'partners'] as const"
            :key="tab"
            @click="activeTab = tab"
            class="flex items-center justify-between gap-4 px-4.5 py-3.5 rounded-full font-sans font-bold text-[10px] tracking-widest uppercase transition-all duration-300 border cursor-pointer shrink-0 whitespace-nowrap lg:w-full relative group"
            :class="activeTab === tab
              ? 'sidebarbtn'
              : 'sidebarbtndiactive'"
          >
            <div class="flex items-center gap-3">
              <span class="text-base" v-if="tab === 'overview'">📊</span>
              <span class="text-base" v-else-if="tab === 'financials'">💸</span>
              <span class="text-base" v-else-if="tab === 'bookings'">📝</span>
              <span class="text-base" v-else-if="tab === 'packages'">🕋</span>
              <span class="text-base" v-else-if="tab === 'destinations'">📍</span>
              <span class="text-base" v-else-if="tab === 'team'">👥</span>
              <span class="text-base" v-else-if="tab === 'services'">⚙️</span>
              <span class="text-base" v-else-if="tab === 'partners'">🤝</span>

              <span>
                <span v-if="tab === 'overview'">Overview</span>
                <span v-else-if="tab === 'financials'">Cashflow Ledger</span>
                <span v-else-if="tab === 'bookings'">Pilgrim Queue</span>
                <span v-else-if="tab === 'packages'">Umrah Packages</span>
                <span v-else-if="tab === 'destinations'">Destinations</span>
                <span v-else-if="tab === 'team'">Experts Pool</span>
                <span v-else-if="tab === 'services'">Value Props</span>
                <span v-else-if="tab === 'partners'">Partners</span>
              </span>
            </div>

            <!-- Count badges -->
            <span
              v-if="tab === 'bookings' && pendingBookingsCount > 0"
              class="px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-normal"
              :class="activeTab === 'bookings' ? 'bg-slate-950/20 text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'"
              style="padding: 6px; font-size: 12px;"
            >
              {{ pendingBookingsCount }}
            </span>
            <span
              v-else-if="tab === 'packages' || tab === 'destinations'"
              class="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono"
              :class="activeTab === tab ? 'bg-slate-950/20 text-slate-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'"
              style="padding: 6px; font-size: 12px;"
            >
              {{ tab === 'packages' ? store.packages.length : store.destinations.length }}
            </span>
          </button>
        </aside>

        <!-- Main Workspace Card Wrapper -->
<main
  class="flex-1 min-w-0 bg-white/40 dark:bg-slate-900/30 rounded-[32px]
         border border-[#E5E0D8]/50 dark:border-slate-800/50
         p-6 md:p-8 shadow-sm relative overflow-auto backdrop-blur-md"
>
          <DashboardOverview
            v-if="activeTab === 'overview'"
            :totalRevenue="totalRevenue"
            :totalExpenses="totalExpenses"
            :netProfit="netProfit"
            :totalBookingsCount="totalBookingsCount"
            :pendingBookingsCount="pendingBookingsCount"
            :approvedBookingsCount="approvedBookingsCount"
            :sparklinePath="sparklinePath"
            :formatCurrency="formatCurrency"
          />

          <DashboardFinancials
            v-else-if="activeTab === 'financials'"
            :formatCurrency="formatCurrency"
          />

          <DashboardBookings     v-else-if="activeTab === 'bookings'" />
          <DashboardPackages     v-else-if="activeTab === 'packages'" />
          <DashboardDestinations v-else-if="activeTab === 'destinations'" />
          <DashboardTeam         v-else-if="activeTab === 'team'" />
          <DashboardServices     v-else-if="activeTab === 'services'" />
          <DashboardPartners     v-else-if="activeTab === 'partners'" />

        </main>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* Custom visual alignment spacing container to prevent navbar overlapping */
.dashboard-custom-container {
  width: 100%;
  margin-top: 80px;
}

/* Webkit scrollbar cleaner */
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
