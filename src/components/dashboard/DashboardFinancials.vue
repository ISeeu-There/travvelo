<script setup lang="ts">
import { ref } from 'vue';
import { store, addTransaction, deleteTransaction } from '../../store';

const props = defineProps<{
  formatCurrency: (v: number) => string;
}>();

const showAddTxnForm = ref(false);

const newTxn = ref({
  description: '',
  descriptionAr: '',
  type: 'revenue' as 'revenue' | 'expense',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  category: 'Umrah Package',
  dealReference: ''
});

const submitTxn = () => {
  if (!newTxn.value.description || newTxn.value.amount <= 0) return;
  addTransaction({
    description: newTxn.value.description,
    descriptionAr: newTxn.value.descriptionAr || newTxn.value.description,
    type: newTxn.value.type,
    amount: newTxn.value.amount,
    date: newTxn.value.date,
    category: newTxn.value.category,
    dealReference: newTxn.value.dealReference || undefined
  });
  newTxn.value = {
    description: '',
    descriptionAr: '',
    type: 'revenue',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    category: 'Umrah Package',
    dealReference: ''
  };
  showAddTxnForm.value = false;
};
</script>

<template>
  <div class="fi-page animate-fade-in">
    <div class="fi-header">
      <div>
        <h2 class="fi-title">Cashflow Ledger</h2>
        <p class="fi-subtitle">Bookkeeping journal of all travel deposits and logistics expenses.</p>
      </div>
      <button
        @click="showAddTxnForm = !showAddTxnForm"
        class="fi-btn-primary"
      >
        <span>{{ showAddTxnForm ? '✕ Close Form' : '➕ Create Voucher' }}</span>
      </button>
    </div>

    <!-- Form -->
    <div v-if="showAddTxnForm" class="fi-form animate-slide-up">
      <h3 class="fi-form-title">Record Log Voucher</h3>
      <div class="fi-form-grid">
        <div>
          <label class="fi-label">Voucher Label (EN)</label>
          <input v-model="newTxn.description" placeholder="e.g. Flight ticket procurement Air Algérie" class="premium-input fi-input" />
        </div>
        <div>
          <label class="fi-label">Voucher Label (AR)</label>
          <input v-model="newTxn.descriptionAr" placeholder="مثال: دفع تكاليف تذاكر طيران الخطوط الجزائرية" class="premium-input fi-input fi-rtl" dir="rtl" />
        </div>
        <div>
          <label class="fi-label">Category</label>
          <select v-model="newTxn.category" class="premium-input fi-input fi-select">
            <option value="Umrah Package">🕋 Umrah Package Sales</option>
            <option value="Flight booking">✈️ Flight Procurement</option>
            <option value="Hotel Renting">🏨 Hotels Lodging Cost</option>
            <option value="Visas">🛂 Visa Procurement</option>
            <option value="Operations & Salaries">💼 Operations &amp; Salaries</option>
            <option value="Other">⚓ General Operating</option>
          </select>
        </div>
        <div class="fi-form-subgrid">
          <div>
            <label class="fi-label">Inflow / Outflow</label>
            <select v-model="newTxn.type" class="premium-input fi-input fi-select">
              <option value="revenue">🟢 Revenue (Inflow)</option>
              <option value="expense">🔴 Expense (Outflow)</option>
            </select>
          </div>
          <div>
            <label class="fi-label">Amount (DZD)</label>
            <input type="number" v-model.number="newTxn.amount" class="premium-input fi-input" />
          </div>
        </div>
        <div>
          <label class="fi-label">Posting Date</label>
          <input type="date" v-model="newTxn.date" class="premium-input fi-input" />
        </div>
        <div>
          <label class="fi-label">Audit Phone Link (Optional)</label>
          <input v-model="newTxn.dealReference" placeholder="e.g. 0552148769" class="premium-input fi-input" />
        </div>
      </div>
      <div class="fi-form-actions">
        <button @click="showAddTxnForm = false" class="fi-btn-cancel">Cancel</button>
        <button @click="submitTxn" class="fi-btn-submit">Save Posting</button>
      </div>
    </div>

    <!-- Ledger Table -->
    <div class="fi-table-wrap">
      <div class="fi-table-scroll">
        <table class="fi-table">
          <thead>
            <tr class="fi-thead-row">
              <th class="thTable">Voucher No / Date</th>
              <th class="thTable">Account Label / Audit trail</th>
              <th class="thTable">Allocation Line</th>
              <th class="thTable">Inflow/Outflow</th>
              <th class="thTable">Posting Amount</th>
              <th class="thTable fi-th-right">Operation</th>
            </tr>
          </thead>
          <tbody class="fi-tbody">
            <tr v-for="txn in store.moneyTransactions" :key="txn.id" class="fi-tr">
              <td class="tdTable">
                <span class="fi-txn-id">#{{ txn.id }}</span>
                <span class="fi-txn-date">{{ txn.date }}</span>
              </td>
              <td class="tdTable">
                <div class="fi-txn-desc">{{ txn.description }}</div>
                <div class="fi-txn-desc-ar" dir="rtl" v-if="txn.descriptionAr">{{ txn.descriptionAr }}</div>
                <span v-if="txn.dealReference" class="tagRef">
                  Dossier Ref: {{ txn.dealReference }}
                </span>
              </td>
              <td class="tdTable fi-txn-category">{{ txn.category }}</td>
              <td class="tdTable fi-txn-type-cell">
                <span class="fi-type-badge"
                  :class="txn.type === 'revenue' ? 'fi-type-badge--revenue' : 'fi-type-badge--expense'">
                  {{ txn.type }}
                </span>
              </td>
              <td class="tdTable fi-txn-amount" :class="txn.type === 'revenue' ? 'fi-amount--revenue' : 'fi-amount--expense'">
                {{ txn.type === 'revenue' ? '+' : '-' }} {{ formatCurrency(txn.amount) }}
              </td>
              <td class="tdTable fi-td-right">
                <button @click="deleteTransaction(txn.id)" class="deletebtn">
                  ✕ Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p v-if="store.moneyTransactions.length === 0" class="fi-empty">No transaction records present.</p>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
