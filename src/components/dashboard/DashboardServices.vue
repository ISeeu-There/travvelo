<script setup lang="ts">
import { ref } from 'vue';
import { store, addService, deleteService } from '../../store';

const showAddServiceForm = ref(false);

const newService = ref({
  title: '',
  titleAr: '',
  titleFr: '',
  icon: '✈️',
  description: ''
});

const submitService = () => {
  if (!newService.value.title) return;
  addService({
    title: newService.value.title,
    titleAr: newService.value.titleAr || newService.value.title,
    titleFr: newService.value.titleFr || newService.value.title,
    icon: newService.value.icon,
    description: newService.value.description
  });
  newService.value = {
    title: '',
    titleAr: '',
    titleFr: '',
    icon: '✈️',
    description: ''
  };
  showAddServiceForm.value = false;
};
</script>

<template>
  <div class="sv-page animate-fade-in">
    <div class="sv-header">
      <div>
        <h2 class="sv-title">Our Value Propositions</h2>
        <p class="sv-subtitle">Configure high-priority agency services displayed on our portal.</p>
      </div>
      <button @click="showAddServiceForm = !showAddServiceForm" class="sv-btn-primary">
        <span>{{ showAddServiceForm ? '✕ Close Form' : '⚙️ Deploy Service' }}</span>
      </button>
    </div>

    <!-- Form -->
    <div v-if="showAddServiceForm" class="sv-form animate-slide-up">
      <h3 class="sv-form-title">Register Agency Value Service</h3>
      <div class="sv-form-grid">
        <div>
          <label class="sv-label">Service Title (EN)</label>
          <input v-model="newService.title" placeholder="e.g. VIP Lounge Access" class="premium-input sv-input" />
        </div>
        <div>
          <label class="sv-label">Service Title (AR)</label>
          <input v-model="newService.titleAr" placeholder="مثال: دخول مجاني لقاعات كبار الشخصيات" class="premium-input sv-input sv-rtl" dir="rtl" />
        </div>
        <div>
          <label class="sv-label">Icon Emoji</label>
          <input v-model="newService.icon" placeholder="👑" class="premium-input sv-input" />
        </div>
        <div>
          <label class="sv-label">Service description</label>
          <input v-model="newService.description" placeholder="Short value description" class="premium-input sv-input" />
        </div>
      </div>
      <div class="sv-form-actions">
        <button @click="showAddServiceForm = false" class="sv-btn-cancel">Cancel</button>
        <button @click="submitService" class="sv-btn-submit">Deploy Service</button>
      </div>
    </div>

    <!-- List -->
    <div class="sv-list">
      <div v-for="service in store.services" :key="service.id" class="sv-card group">
        <div class="sv-icon-wrap">{{ service.icon }}</div>
        <div class="sv-text">
          <h3 class="sv-service-title">{{ service.title }}</h3>
          <span class="sv-service-title-ar" dir="rtl" v-if="service.titleAr">{{ service.titleAr }}</span>
          <p class="sv-service-desc">{{ service.description || 'Premium luxury transport and guidance.' }}</p>
        </div>
        <button @click="deleteService(service.id)" class="sv-delete-btn">✕</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
