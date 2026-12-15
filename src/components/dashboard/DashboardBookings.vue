<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { store, updateBookingStatus, deleteBooking, type Booking } from '../../store';
import { useI18n } from '../../i18n';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';

const { t, locale } = useI18n();

const searchQuery = ref('');
const statusFilter = ref<'all' | Booking['status']>('all');
const isFilterOpen = ref(false);
const filterDropdownRef = ref<HTMLElement | null>(null);
const pendingDeleteBooking = ref<Booking | null>(null);
const isDeletingBooking = ref(false);

const filterOptions = ['all', 'pending', 'approved', 'completed', 'cancelled'] as const;

const getFilterLabel = (f: 'all' | Booking['status']) =>
  f === 'all' ? `${t('dashboard.status.all')} (${store.bookings.length})` : t('dashboard.status.' + f);

const selectFilter = (f: 'all' | Booking['status']) => {
  statusFilter.value = f;
  isFilterOpen.value = false;
};

const handleOutsideClick = (e: MouseEvent) => {
  if (filterDropdownRef.value && !filterDropdownRef.value.contains(e.target as Node)) {
    isFilterOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});

const filteredUsers = computed(() => {
  return store.bookings.filter((b) => {
    const matchesStatus = statusFilter.value === 'all' || b.status === statusFilter.value;
    const q = searchQuery.value.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.clientName.toLowerCase().includes(q) ||
      b.clientPhone.toLowerCase().includes(q) ||
      b.packageName.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
});

const formatDate = (iso: string) => {
  if (!iso) return '—';
  try {
    const loc = locale.value === 'ar' ? 'ar-DZ' : locale.value === 'fr' ? 'fr-FR' : 'en-GB';
    return new Date(iso).toLocaleDateString(loc, {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return iso;
  }
};

const translateGender = (val?: string) => {
  if (!val) return '—';
  const low = val.toLowerCase();
  if (low === 'male') return t('reservation.male');
  if (low === 'female') return t('reservation.female');
  return val;
};

const translateMarital = (val?: string) => {
  const low = (val || 'single').toLowerCase();
  if (low === 'single') return t('reservation.single');
  if (low === 'married') return t('reservation.married');
  return val || t('reservation.single');
};

const requestDeleteBooking = (booking: Booking) => {
  pendingDeleteBooking.value = booking;
};

const confirmDeleteBooking = async () => {
  if (!pendingDeleteBooking.value) return;
  isDeletingBooking.value = true;
  try {
    await deleteBooking(pendingDeleteBooking.value.id);
    pendingDeleteBooking.value = null;
  } finally {
    isDeletingBooking.value = false;
  }
};
</script>

<template>
  <div class="bk-page animate-fade-in">
    <div class="pk-header">
      <div>
        <h2 class="bk-section-title">{{ t('dashboard.bookings.title') }}</h2>
        <p class="bk-section-subtitle">
          {{ t('dashboard.bookings.subtitle') }}
        </p>
      </div>
    </div>

    <!-- Search & Status Filter Dropdown Bar -->
    <div class="users-search-bar">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="t('dashboard.bookings.searchPlaceholder')"
        class="premium-input users-search-input"
      />

      <div ref="filterDropdownRef" class="users-filter-dropdown">
        <button
          type="button"
          class="users-filter-trigger"
          :class="{ 'is-active': statusFilter !== 'all' || isFilterOpen }"
          :aria-expanded="isFilterOpen"
          aria-haspopup="listbox"
          @click.stop="isFilterOpen = !isFilterOpen"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="7" y1="12" x2="17" y2="12" />
            <line x1="10" y1="17" x2="14" y2="17" />
          </svg>
          <span class="users-filter-label">{{ getFilterLabel(statusFilter) }}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="users-filter-chevron" :class="{ open: isFilterOpen }" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <Transition name="filter-pop">
          <div v-if="isFilterOpen" class="users-filter-menu" role="listbox">
            <button
              v-for="f in filterOptions"
              :key="f"
              type="button"
              role="option"
              :aria-selected="statusFilter === f"
              class="users-filter-option"
              :class="{ active: statusFilter === f }"
              @click="selectFilter(f)"
            >
              <span>{{ getFilterLabel(f) }}</span>
              <span v-if="statusFilter === f" class="users-filter-check">✓</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Applicants List -->
    <div class="bk-list">
      <div
        v-for="user in filteredUsers"
        :key="user.id"
        class="bk-card"
      >
        <div class="bk-card-body">
          <div class="bk-card-meta">
            <span class="bk-id-tag" dir="ltr">#{{ user.id }}</span>
            <span
              class="bk-status-badge"
              :class="{
                'bk-status--pending': user.status === 'pending',
                'bk-status--approved': user.status === 'approved',
                'bk-status--completed': user.status === 'completed',
                'bk-status--cancelled': user.status === 'cancelled'
              }"
            >
              {{ user.status === 'approved' ? t('dashboard.status.confirmed') : t('dashboard.status.' + user.status) }}
            </span>
            <span class="user-applied-date">{{ formatDate(user.createdAt) }}</span>
          </div>

          <div class="bk-client-row">
            <div class="bk-avatar">
              {{ user.clientName.charAt(0).toUpperCase() }}
            </div>
            <div>
              <h3 class="bk-client-name">{{ user.clientName }}</h3>
              <a :href="`tel:${user.clientPhone}`" class="bk-client-phone user-phone-link" dir="ltr">
                📞 {{ user.clientPhone }}
              </a>
            </div>
          </div>

          <!-- Applicant Profile & Program Info -->
          <div class="bk-details-grid">
            <p class="bk-detail-item">
              <strong>{{ t('dashboard.bookings.program') }}:</strong>
              <span class="bk-detail-value">{{ user.packageName }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>{{ t('dashboard.bookings.age') }}:</strong>
              <span class="bk-detail-value">{{ user.age ? `${user.age} ${t('dashboard.bookings.yrs')}` : '—' }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>{{ t('dashboard.bookings.gender') }}:</strong>
              <span class="bk-detail-value bk-capitalize">{{ translateGender(user.gender) }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>{{ t('dashboard.bookings.situation') }}:</strong>
              <span class="bk-detail-value bk-capitalize">{{ translateMarital(user.maritalStatus) }}</span>
            </p>
          </div>

          <p v-if="user.notes" class="bk-notes">
            📌 <strong>{{ t('dashboard.bookings.note') }}:</strong> {{ user.notes }}
          </p>
        </div>

        <!-- Team Contact & Confirmation Actions -->
        <div class="bk-actions">
          <a
            :href="`tel:${user.clientPhone}`"
            class="user-call-pill"
          >
            📞 {{ t('dashboard.bookings.callHiker') }}
          </a>
          <button
            v-if="user.status !== 'approved'"
            type="button"
            @click="updateBookingStatus(user.id, 'approved')"
            class="bk-btn-approve"
          >
            ✓ {{ t('dashboard.bookings.confirm') }}
          </button>
          <button
            v-if="user.status !== 'completed'"
            type="button"
            @click="updateBookingStatus(user.id, 'completed')"
            class="bk-btn-complete"
          >
            {{ t('dashboard.bookings.completed') }}
          </button>
          <div class="bk-actions-sub">
            <button
              v-if="user.status !== 'cancelled'"
              type="button"
              @click="updateBookingStatus(user.id, 'cancelled')"
              class="bk-btn-cancel"
            >
              {{ t('dashboard.bookings.cancel') }}
            </button>
            <button
              type="button"
              @click="requestDeleteBooking(user)"
              class="bk-btn-delete"
            >
              {{ t('dashboard.bookings.delete') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <p v-if="filteredUsers.length === 0" class="bk-empty">
      {{ t('dashboard.bookings.empty') }}
    </p>

    <ConfirmDeleteModal
      :open="pendingDeleteBooking !== null"
      :title="t('dashboard.bookings.deleteTitle')"
      :item-name="pendingDeleteBooking ? `${pendingDeleteBooking.clientName} (#${pendingDeleteBooking.id})` : ''"
      :message="t('dashboard.bookings.deleteMsg')"
      :is-deleting="isDeletingBooking"
      @cancel="pendingDeleteBooking = null"
      @confirm="confirmDeleteBooking"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.users-search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-bottom: 1rem;
}

.users-search-input {
  font-size: 0.78rem;
  flex: 1;
  min-width: 0;
  width: auto;
}

.users-filter-dropdown {
  position: relative;
  flex-shrink: 0;
}

.users-filter-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 44px;
  padding: 0 14px;
  border-radius: 9999px;
  background: #ffffff;
  border: 1.5px solid #E5E0D8;
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(26, 26, 26, 0.04);
  transition: all 0.2s ease;
}

.users-filter-trigger:hover {
  border-color: #F5A623;
}

.users-filter-trigger.is-active {
  background: #FFF8ED;
  border-color: #F5A623;
  color: #1A1A1A;
}

.users-filter-label {
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.users-filter-chevron {
  transition: transform 0.2s ease;
}

.users-filter-chevron.open {
  transform: rotate(180deg);
}

.users-filter-menu {
  position: absolute;
  top: calc(100% + 8px);
  inset-inline-end: 0;
  min-width: 180px;
  background: #ffffff;
  border: 1px solid #E5E0D8;
  border-radius: 20px;
  padding: 6px;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.12);
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.users-filter-option {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: #334155;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-align: start;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.users-filter-option:hover {
  background: #FFF8ED;
  color: #1A1A1A;
}

.users-filter-option.active {
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-weight: 800;
}

.users-filter-check {
  font-weight: 900;
  font-size: 12px;
}

.filter-pop-enter-active,
.filter-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.filter-pop-enter-from,
.filter-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}

.bk-notes {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.user-applied-date {
  font-size: 10px;
  color: #94a3b8;
  font-weight: 600;
}

.user-phone-link {
  display: inline-block;
  text-decoration: none;
}
.user-phone-link:hover {
  text-decoration: underline;
}

.user-call-pill {
  border-radius: 9999px;
  border: 1.5px solid #F5A623;
  background: #FFF8ED;
  color: #D48212;
  font-family: var(--font-sans, sans-serif);
  font-weight: 800;
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.625rem 0.75rem;
  text-align: center;
  text-decoration: none;
  flex: 1 1 calc(50% - 0.25rem);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.2s ease;
}
@media (min-width: 1024px) {
  .user-call-pill {
    letter-spacing: 0.1em;
    padding: 0.7rem 1.25rem;
    flex: initial;
  }
}
.user-call-pill:hover {
  background: #F5A623;
  color: #1A1A1A;
}
</style>
