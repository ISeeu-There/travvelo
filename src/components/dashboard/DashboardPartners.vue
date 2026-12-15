<script setup lang="ts">
import { ref } from 'vue';
import { store, addPartner, updatePartner, deletePartner, type Partner } from '../../store';
import { useI18n } from '../../i18n';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';

const { t, locale } = useI18n();

const getLoc = (p: Partner, field: 'name' | 'type' | 'desc') => {
  if (locale.value === 'ar') return p[`${field}Ar`] || p[field];
  if (locale.value === 'fr') return p[`${field}Fr`] || p[field];
  return p[field];
};

const showPartnerForm = ref(false);
const editingPartnerId = ref<string | null>(null);
const pendingDeletePartner = ref<Partner | null>(null);
const isDeletingPartner = ref(false);

const createEmptyPartner = () => ({
  name: '',
  nameFr: '',
  nameAr: '',
  type: 'Outdoor Gear Partner',
  typeFr: 'Partenaire Équipement Outdoor',
  typeAr: 'شريك المعدات الجبلية',
  desc: '',
  descFr: '',
  descAr: '',
  contractId: 'RND-' + Math.floor(1000 + Math.random() * 9000)
});

const form = ref(createEmptyPartner());

const openAddForm = () => {
  if (showPartnerForm.value && editingPartnerId.value === null) {
    showPartnerForm.value = false;
    return;
  }
  editingPartnerId.value = null;
  form.value = createEmptyPartner();
  showPartnerForm.value = true;
};

const openEditForm = (partner: Partner) => {
  editingPartnerId.value = partner.id;
  form.value = {
    name: partner.name,
    nameFr: partner.nameFr || partner.name,
    nameAr: partner.nameAr || '',
    type: partner.type,
    typeFr: partner.typeFr || partner.type,
    typeAr: partner.typeAr || '',
    desc: partner.desc,
    descFr: partner.descFr || partner.desc,
    descAr: partner.descAr || '',
    contractId: partner.contractId
  };
  showPartnerForm.value = true;
};

const closeForm = () => {
  showPartnerForm.value = false;
  editingPartnerId.value = null;
  form.value = createEmptyPartner();
};

const submitPartner = async () => {
  if (!form.value.name.trim()) return;

  const payload = {
    name: form.value.name.trim(),
    nameFr: form.value.nameFr.trim() || form.value.name.trim(),
    nameAr: form.value.nameAr.trim() || form.value.name.trim(),
    type: form.value.type.trim() || 'Expedition Partner',
    typeFr: form.value.typeFr.trim() || form.value.type.trim(),
    typeAr: form.value.typeAr.trim() || form.value.type.trim(),
    desc: form.value.desc.trim(),
    descFr: form.value.descFr.trim() || form.value.desc.trim(),
    descAr: form.value.descAr.trim() || form.value.desc.trim(),
    contractId: form.value.contractId.trim() || 'RND-2026'
  };

  if (editingPartnerId.value) {
    await updatePartner(editingPartnerId.value, payload);
  } else {
    await addPartner(payload);
  }

  closeForm();
};

const requestDeletePartner = (partner: Partner) => {
  pendingDeletePartner.value = partner;
};

const confirmDeletePartner = async () => {
  if (!pendingDeletePartner.value) return;
  isDeletingPartner.value = true;
  try {
    await deletePartner(pendingDeletePartner.value.id);
    pendingDeletePartner.value = null;
  } finally {
    isDeletingPartner.value = false;
  }
};
</script>

<template>
  <div class="pt-page animate-fade-in">
    <div class="pt-header">
      <div>
        <h2 class="pt-title">{{ t('dashboard.partners.title') }}</h2>
        <p class="pt-subtitle">{{ t('dashboard.partners.subtitle') }}</p>
      </div>
      <button type="button" @click="openAddForm" class="pt-btn-primary">
        <span>{{ showPartnerForm && !editingPartnerId ? `✕ ${t('common.closeForm')}` : t('dashboard.partners.addBtn') }}</span>
      </button>
    </div>

    <!-- Add / Edit Form -->
    <div v-if="showPartnerForm" class="pt-form animate-slide-up">
      <h3 class="pt-form-title">
        {{ editingPartnerId ? `${t('dashboard.partners.editTitle')}: ${form.name}` : t('dashboard.partners.addTitle') }}
      </h3>
      <div class="pt-form-grid">
        <div>
          <label class="pt-label">{{ t('dashboard.partners.nameEn') }}</label>
          <input v-model="form.name" placeholder="e.g. Quechua Outdoor Gear" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.nameFr') }}</label>
          <input v-model="form.nameFr" placeholder="ex. Quechua Équipement Outdoor" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.nameAr') }}</label>
          <input v-model="form.nameAr" placeholder="مثال: كيتشوا للمعدات" class="premium-input pt-input fi-rtl" dir="rtl" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.contractId') }}</label>
          <input v-model="form.contractId" placeholder="RND-1025" class="premium-input pt-input" dir="ltr" />
        </div>

        <div>
          <label class="pt-label">{{ t('dashboard.partners.typeEn') }}</label>
          <input v-model="form.type" placeholder="Technical Gear Partner" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.typeFr') }}</label>
          <input v-model="form.typeFr" placeholder="Partenaire Équipement Technique" class="premium-input pt-input" />
        </div>

        <div class="pk-span-2">
          <label class="pt-label">{{ t('dashboard.partners.descEn') }}</label>
          <input v-model="form.desc" placeholder="20% club member discount on hiking boots and backpacks" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.descFr') }}</label>
          <input v-model="form.descFr" placeholder="20% de remise pour nos randonneurs..." class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">{{ t('dashboard.partners.descAr') }}</label>
          <input v-model="form.descAr" placeholder="خصم 20% لأعضاء النادي..." class="premium-input pt-input fi-rtl" dir="rtl" />
        </div>
      </div>

      <div class="pt-form-actions">
        <button type="button" @click="closeForm" class="pt-btn-cancel">{{ t('common.cancel') }}</button>
        <button type="button" @click="submitPartner" class="pt-btn-submit">
          {{ editingPartnerId ? t('common.saveChanges') : t('dashboard.partners.saveBtn') }}
        </button>
      </div>
    </div>

    <!-- Sponsors List -->
    <div class="pt-list">
      <div v-for="partner in store.partners" :key="partner.id" class="pt-card group">
        <div class="pt-card-body">
          <div class="pt-card-top">
            <div class="pt-initials">{{ partner.initials || 'PR' }}</div>
            <div class="pt-top-right">
              <span class="pt-contract-id" dir="ltr">{{ partner.contractId }}</span>
              <div class="dash-inline-actions">
                <button type="button" @click="openEditForm(partner)" class="dash-btn-edit-sm">
                  ✏️ {{ t('common.edit') }}
                </button>
                <button type="button" @click="requestDeletePartner(partner)" class="dash-btn-del-sm" :title="t('common.delete')">
                  ✕
                </button>
              </div>
            </div>
          </div>

          <div>
            <h3 class="pt-partner-name">{{ getLoc(partner, 'name') }}</h3>
            <span class="pt-partner-type">{{ getLoc(partner, 'type') }}</span>
          </div>

          <p class="pt-partner-desc">
            {{ getLoc(partner, 'desc') || t('dashboard.partners.defaultDesc') }}
          </p>
        </div>

        <div class="pt-card-footer">
          <span>{{ t('dashboard.partners.visibleIn') }}</span>
          <span class="pt-active-deed">
            <span class="pt-active-dot"></span>
            {{ t('dashboard.partners.activePartner') }}
          </span>
        </div>
      </div>
    </div>

    <p v-if="store.partners.length === 0" class="pk-empty">
      {{ t('dashboard.partners.empty') }}
    </p>

    <ConfirmDeleteModal
      :open="pendingDeletePartner !== null"
      :title="t('dashboard.partners.deleteTitle')"
      :item-name="pendingDeletePartner ? getLoc(pendingDeletePartner, 'name') : ''"
      :message="t('dashboard.partners.deleteMsg')"
      :is-deleting="isDeletingPartner"
      @cancel="pendingDeletePartner = null"
      @confirm="confirmDeletePartner"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.pt-top-right {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
</style>
