<script setup lang="ts">
import { ref, computed } from 'vue';
import { store, updateBookingStatus, deleteBooking, type Booking } from '../../store';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';

const searchQuery = ref('');
const statusFilter = ref<'all' | Booking['status']>('all');
const pendingDeleteBooking = ref<Booking | null>(null);
const isDeletingBooking = ref(false);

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
    return new Date(iso).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return iso;
  }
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
        <h2 class="bk-section-title">Users &amp; Reservations</h2>
        <p class="bk-section-subtitle">
          Review hikers who applied through Nos Programmes, call them directly, and confirm their reservation.
        </p>
      </div>
    </div>

    <!-- Search & Status Filter Bar -->
    <div class="dash-toolbar">
      <div class="dash-filter-pills">
        <button
          v-for="f in ['all', 'pending', 'approved', 'completed', 'cancelled'] as const"
          :key="f"
          type="button"
          @click="statusFilter = f"
          class="dash-filter-pill"
          :class="{ active: statusFilter === f }"
        >
          {{ f === 'all' ? `All (${store.bookings.length})` : f }}
        </button>
      </div>

      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by name, phone, or program..."
        class="premium-input users-search-input"
      />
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
            <span class="bk-id-tag">#{{ user.id }}</span>
            <span
              class="bk-status-badge"
              :class="{
                'bk-status--pending': user.status === 'pending',
                'bk-status--approved': user.status === 'approved',
                'bk-status--completed': user.status === 'completed',
                'bk-status--cancelled': user.status === 'cancelled'
              }"
            >
              {{ user.status === 'approved' ? 'confirmed' : user.status }}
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
              <strong>Program:</strong>
              <span class="bk-detail-value">{{ user.packageName }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>Age:</strong>
              <span class="bk-detail-value">{{ user.age ? `${user.age} yrs` : '—' }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>Gender:</strong>
              <span class="bk-detail-value bk-capitalize">{{ user.gender || '—' }}</span>
            </p>
            <p class="bk-detail-item">
              <strong>Situation:</strong>
              <span class="bk-detail-value bk-capitalize">{{ user.maritalStatus || 'single' }}</span>
            </p>
          </div>

          <p v-if="user.notes" class="bk-notes">
            📌 <strong>Note:</strong> {{ user.notes }}
          </p>
        </div>

        <!-- Team Contact & Confirmation Actions -->
        <div class="bk-actions">
          <a
            :href="`tel:${user.clientPhone}`"
            class="user-call-pill"
          >
            📞 Call Hiker
          </a>
          <button
            v-if="user.status !== 'approved'"
            type="button"
            @click="updateBookingStatus(user.id, 'approved')"
            class="bk-btn-approve"
          >
            ✓ Confirm
          </button>
          <button
            v-if="user.status !== 'completed'"
            type="button"
            @click="updateBookingStatus(user.id, 'completed')"
            class="bk-btn-complete"
          >
            Completed
          </button>
          <div class="bk-actions-sub">
            <button
              v-if="user.status !== 'cancelled'"
              type="button"
              @click="updateBookingStatus(user.id, 'cancelled')"
              class="bk-btn-cancel"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="requestDeleteBooking(user)"
              class="bk-btn-delete"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <p v-if="filteredUsers.length === 0" class="bk-empty">
      No user applications match the current filter.
    </p>

    <ConfirmDeleteModal
      :open="pendingDeleteBooking !== null"
      title="Delete Reservation?"
      :item-name="pendingDeleteBooking ? `${pendingDeleteBooking.clientName} (#${pendingDeleteBooking.id})` : ''"
      message="Are you sure you want to permanently delete this hiker reservation?"
      :is-deleting="isDeletingBooking"
      @cancel="pendingDeleteBooking = null"
      @confirm="confirmDeleteBooking"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.users-search-input {
  font-size: 0.75rem;
  width: 100%;
  max-width: 300px;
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
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.7rem 1.25rem;
  text-align: center;
  text-decoration: none;
  transition: all 0.2s ease;
}
.user-call-pill:hover {
  background: #F5A623;
  color: #1A1A1A;
}
</style>
