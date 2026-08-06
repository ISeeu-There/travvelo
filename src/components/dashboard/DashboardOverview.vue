<script setup lang="ts">
import { computed } from 'vue';
import { store } from '../../store';

const props = defineProps<{
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  totalBookingsCount: number;
  pendingBookingsCount: number;
  approvedBookingsCount: number;
  sparklinePath: string;
  formatCurrency: (v: number) => string;
}>();
</script>

<template>
  <div class="ov-page animate-fade-in">

    <!-- Statistics Bento Grid -->
    <div class="ov-stat-grid">

      <!-- Card 1: Gross Revenue -->
      <div class="ov-stat-card ov-stat-card--revenue group">
        <div class="ov-stat-accent ov-stat-accent--green"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">Gross Revenue</span>
          <span class="ov-badge ov-badge--green">Inflow</span>
        </div>
        <h3 class="ov-stat-value">{{ formatCurrency(totalRevenue) }}</h3>
        <p class="ov-stat-note">
          <span class="ov-pulse ov-pulse--green"></span>
          Deposits secured &amp; validated
        </p>
      </div>

      <!-- Card 2: Operating Expenses -->
      <div class="ov-stat-card ov-stat-card--expenses group">
        <div class="ov-stat-accent ov-stat-accent--rose"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">Operating Expenses</span>
          <span class="ov-badge ov-badge--rose">Outflow</span>
        </div>
        <h3 class="ov-stat-value">{{ formatCurrency(totalExpenses) }}</h3>
        <p class="ov-stat-note">
          <span class="ov-pulse ov-pulse--rose"></span>
          Hotel &amp; Flight procurement cost
        </p>
      </div>

      <!-- Card 3: Net Profit Margin -->
      <div class="ov-stat-card ov-stat-card--profit group ov-span-profit">
        <div class="ov-stat-accent ov-stat-accent--gold"></div>
        <div class="ov-stat-header">
          <span class="ov-stat-label">Net Profit Yield</span>
          <span class="ov-badge ov-badge--gold">Margin</span>
        </div>
        <h3 class="ov-stat-value">{{ formatCurrency(netProfit) }}</h3>
        <!-- Dynamic Sparkline Visualization -->
        <div class="ov-sparkline-wrap">
          <svg viewBox="0 0 300 60" class="ov-sparkline-svg">
            <path :d="sparklinePath" stroke="#F5A623" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        </div>
      </div>

    </div>

    <!-- Capital Ratio Allocation Graph -->
    <div class="ov-ratio-card">
      <div class="ov-ratio-header">
        <span>Capital Distribution Ratio</span>
        <span class="ov-ratio-margin">{{ totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '100.0' }}% Net margin yield</span>
      </div>
      <div class="ov-ratio-bar-track">
        <div
          :style="{ width: `${totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0}%` }"
          class="ov-ratio-bar-expense"
          title="Expenses"
        ></div>
        <div
          :style="{ width: `${totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 100}%` }"
          class="ov-ratio-bar-profit"
          title="Net Profit"
        ></div>
      </div>
      <div class="ov-ratio-legend">
        <div class="ov-ratio-legend-item">
          <span class="ov-legend-dot ov-legend-dot--rose"></span>
          <span>Expenses ({{ totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(0) : 0 }}%)</span>
        </div>
        <div class="ov-ratio-legend-item">
          <span class="ov-legend-dot ov-legend-dot--green"></span>
          <span>Net Yield Profit ({{ totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(0) : 100 }}%)</span>
        </div>
      </div>
    </div>

    <!-- General Pipeline Counters -->
    <div class="ov-pipeline-grid">

      <div class="ov-pipeline-card">
        <div>
          <span class="ov-pipeline-label">Total Bookings</span>
          <strong class="ov-pipeline-value ov-pipeline-value--dark">{{ totalBookingsCount }}</strong>
        </div>
        <div class="ov-pipeline-icon ov-pipeline-icon--amber">📝</div>
      </div>

      <div class="ov-pipeline-card">
        <div>
          <span class="ov-pipeline-label">Pending Queue</span>
          <strong class="ov-pipeline-value ov-pipeline-value--gold">{{ pendingBookingsCount }}</strong>
        </div>
        <div class="ov-pipeline-icon ov-pipeline-icon--amber">🕒</div>
      </div>

      <div class="ov-pipeline-card">
        <div>
          <span class="ov-pipeline-label">Approved Pipeline</span>
          <strong class="ov-pipeline-value ov-pipeline-value--green">{{ approvedBookingsCount }}</strong>
        </div>
        <div class="ov-pipeline-icon ov-pipeline-icon--green">✓</div>
      </div>

    </div>

    <!-- Central Core Entities Summary -->
    <div class="ov-registry-card">
      <h4 class="ov-registry-title">Core Registry Counters</h4>
      <div class="ov-registry-grid">
        <div class="ov-registry-item">
          <span class="ov-registry-label">Packages</span>
          <strong class="ov-registry-value">{{ store.packages.length }}</strong>
        </div>
        <div class="ov-registry-item">
          <span class="ov-registry-label">Destinations</span>
          <strong class="ov-registry-value">{{ store.destinations.length }}</strong>
        </div>
        <div class="ov-registry-item">
          <span class="ov-registry-label">Guides Pool</span>
          <strong class="ov-registry-value">{{ store.teamMembers.length }}</strong>
        </div>
        <div class="ov-registry-item">
          <span class="ov-registry-label">Services</span>
          <strong class="ov-registry-value">{{ store.services.length }}</strong>
        </div>
        <div class="ov-registry-item">
          <span class="ov-registry-label">Partners</span>
          <strong class="ov-registry-value">{{ store.partners.length }}</strong>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
