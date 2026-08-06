<script setup lang="ts">
import { store, updateBookingStatus, deleteBooking, addTransaction } from '../../store';

const handleApprove = (booking: any) => {
  updateBookingStatus(booking.id, 'approved');
  let amt = 165000;
  const pkg = store.packages.find(p => p.id === booking.packageId);
  if (pkg) {
    const raw = pkg.priceVal.replace(/[^0-9]/g, '');
    if (raw) amt = Number(raw);
  }
  const total = amt * booking.pilgrimsCount;

  const alreadyLogged = store.moneyTransactions.some(t => t.dealReference === booking.clientPhone);
  if (!alreadyLogged) {
    addTransaction({
      description: `Approved Booking - ${booking.clientName}`,
      descriptionAr: `حجز معتمد - ${booking.clientName}`,
      type: 'revenue',
      amount: total,
      date: new Date().toISOString().split('T')[0],
      category: 'Umrah Package',
      dealReference: booking.clientPhone
    });
  }
};
</script>

<template>
  <div class="bk-page animate-fade-in">
    <div>
      <h2 class="bk-section-title">Pilgrim Queue</h2>
      <p class="bk-section-subtitle">Verify and approve reservations. Approved reservations automatically log package revenue.</p>
    </div>

    <div class="bk-list">
      <div
        v-for="booking in store.bookings"
        :key="booking.id"
        class="bk-card"
      >
        <div class="bk-card-body">
          <div class="bk-card-meta">
            <span class="bk-id-tag">#{{ booking.id }}</span>

            <!-- Status Badge -->
            <span class="bk-status-badge"
              :class="{
                'bk-status--pending': booking.status === 'pending',
                'bk-status--approved': booking.status === 'approved',
                'bk-status--completed': booking.status === 'completed',
                'bk-status--cancelled': booking.status === 'cancelled'
              }"
            >
              {{ booking.status }}
            </span>
          </div>

          <div class="bk-client-row">
            <div class="bk-avatar">
              {{ booking.clientName.charAt(0) }}
            </div>
            <div>
              <h3 class="bk-client-name">{{ booking.clientName }}</h3>
              <p class="bk-client-phone">📞 {{ booking.clientPhone }}</p>
            </div>
          </div>

          <div class="bk-details-grid">
            <p class="bk-detail-item"><strong>Package:</strong> <span class="bk-detail-value">{{ booking.packageName }}</span></p>
            <p class="bk-detail-item"><strong>Room Setup:</strong> <span class="bk-detail-value bk-capitalize">{{ booking.roomPreference }} Setup</span></p>
            <p class="bk-detail-item"><strong>Pax Count:</strong> <span class="bk-detail-value">{{ booking.pilgrimsCount }} Pax</span></p>
            <p class="bk-detail-item"><strong>Departure:</strong> <span class="bk-detail-value bk-mono">{{ booking.departureDate }}</span></p>
          </div>

          <p v-if="booking.notes" class="bk-notes">
            📌 <strong>Agent Remarks:</strong> {{ booking.notes }}
          </p>
        </div>

        <!-- Operations action buttons -->
        <div class="bk-actions">
          <button
            v-if="booking.status !== 'approved'"
            @click="handleApprove(booking)"
            class="bk-btn-approve"
          >
            ✓ Approve Deal
          </button>
          <button
            v-if="booking.status !== 'completed'"
            @click="updateBookingStatus(booking.id, 'completed')"
            class="bk-btn-complete"
          >
            Mark Complete
          </button>
          <div class="bk-actions-sub">
            <button
              v-if="booking.status !== 'cancelled'"
              @click="updateBookingStatus(booking.id, 'cancelled')"
              class="bk-btn-cancel"
            >
              Cancel
            </button>
            <button @click="deleteBooking(booking.id)" class="bk-btn-delete">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
    <p v-if="store.bookings.length === 0" class="bk-empty">No applicant booking requests in queue.</p>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
