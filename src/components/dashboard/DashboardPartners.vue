<script setup lang="ts">
import { ref } from 'vue';
import { store, addPartner, deletePartner } from '../../store';

const showAddPartnerForm = ref(false);

const newPartner = ref({
  name: '',
  nameAr: '',
  nameFr: '',
  type: 'Luxury Travel Partner',
  typeAr: 'شريك إقامة فاخرة',
  typeFr: 'Partenaire Voyage de Luxe',
  desc: '',
  descAr: '',
  descFr: '',
  contractId: 'TRV-' + Math.floor(1000 + Math.random() * 9000)
});

const submitPartner = () => {
  if (!newPartner.value.name) return;
  addPartner({
    name: newPartner.value.name,
    nameAr: newPartner.value.nameAr || newPartner.value.name,
    nameFr: newPartner.value.nameFr || newPartner.value.name,
    type: newPartner.value.type,
    typeAr: newPartner.value.typeAr || newPartner.value.type,
    typeFr: newPartner.value.typeFr || newPartner.value.type,
    desc: newPartner.value.desc,
    descAr: newPartner.value.descAr || newPartner.value.desc,
    descFr: newPartner.value.descFr || newPartner.value.desc,
    contractId: newPartner.value.contractId
  });
  newPartner.value = {
    name: '',
    nameAr: '',
    nameFr: '',
    type: 'Luxury Travel Partner',
    typeAr: 'شريك إقامة فاخرة',
    typeFr: 'Partenaire Voyage de Luxe',
    desc: '',
    descAr: '',
    descFr: '',
    contractId: 'TRV-' + Math.floor(1000 + Math.random() * 9000)
  };
  showAddPartnerForm.value = false;
};
</script>

<template>
  <div class="pt-page animate-fade-in">
    <div class="pt-header">
      <div>
        <h2 class="pt-title">Allied Global Partners</h2>
        <p class="pt-subtitle">Active collaborations with international carriers and luxury lodging chains.</p>
      </div>
      <button @click="showAddPartnerForm = !showAddPartnerForm" class="pt-btn-primary">
        <span>{{ showAddPartnerForm ? '✕ Close Form' : '🤝 Form Partnership' }}</span>
      </button>
    </div>

    <!-- Form -->
    <div v-if="showAddPartnerForm" class="pt-form animate-slide-up">
      <h3 class="pt-form-title">Record Partnership Agreement</h3>
      <div class="pt-form-grid">
        <div>
          <label class="pt-label">Partner Name</label>
          <input v-model="newPartner.name" placeholder="Saudia Airlines" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">Partner Type</label>
          <input v-model="newPartner.type" placeholder="Elite Airline Carrier" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">Agreement Description</label>
          <input v-model="newPartner.desc" placeholder="Details of direct flights or discounts" class="premium-input pt-input" />
        </div>
        <div>
          <label class="pt-label">Contract Reference ID</label>
          <input v-model="newPartner.contractId" class="premium-input pt-input" />
        </div>
      </div>
      <div class="pt-form-actions">
        <button @click="showAddPartnerForm = false" class="pt-btn-cancel">Cancel</button>
        <button @click="submitPartner" class="pt-btn-submit">Save Partnership</button>
      </div>
    </div>

    <!-- List -->
    <div class="pt-list">
      <div v-for="partner in store.partners" :key="partner.id" class="pt-card group">
        <div class="pt-card-body">
          <div class="pt-card-top">
            <div class="pt-initials">{{ partner.initials || 'TR' }}</div>
            <span class="pt-contract-id">ID: {{ partner.contractId }}</span>
          </div>
          <div>
            <h3 class="pt-partner-name">{{ partner.name }}</h3>
            <span class="pt-partner-type">{{ partner.type }}</span>
          </div>
          <p class="pt-partner-desc">
            {{ partner.desc || 'Provides priority services and tailored VIP access for Tripora pilgrim squads.' }}
          </p>
        </div>

        <div class="pt-card-footer">
          <span>Agreement status</span>
          <span class="pt-active-deed">
            <span class="pt-active-dot"></span>
            ACTIVE DEED
          </span>
        </div>

        <button @click="deletePartner(partner.id)" class="pt-delete-btn">✕</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
