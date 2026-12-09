<script setup lang="ts">
import { ref } from 'vue';
import { store, addDestination, deleteDestination, type Destination } from '../../store';
import ImageUpload from '../common/ImageUpload.vue';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';

const showAddDestForm = ref(false);
const pendingDeleteDest = ref<Destination | null>(null);
const isDeletingDest = ref(false);

const newDest = ref({
  name: '',
  nameAr: '',
  nameFr: '',
  image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80',
  location: 'Europe',
  locationAr: 'أوروبا',
  locationFr: 'Europe'
});

const submitDest = () => {
  if (!newDest.value.name) return;
  addDestination({
    name: newDest.value.name,
    nameAr: newDest.value.nameAr || newDest.value.name,
    nameFr: newDest.value.nameFr || newDest.value.name,
    image: newDest.value.image,
    location: newDest.value.location,
    locationAr: newDest.value.locationAr || newDest.value.location,
    locationFr: newDest.value.locationFr || newDest.value.location
  });
  newDest.value = {
    name: '',
    nameAr: '',
    nameFr: '',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80',
    location: 'Europe',
    locationAr: 'أوروبا',
    locationFr: 'Europe'
  };
  showAddDestForm.value = false;
};

const requestDeleteDest = (dest: Destination) => {
  pendingDeleteDest.value = dest;
};

const confirmDeleteDest = async () => {
  if (!pendingDeleteDest.value) return;
  isDeletingDest.value = true;
  try {
    await deleteDestination(pendingDeleteDest.value.id);
    pendingDeleteDest.value = null;
  } finally {
    isDeletingDest.value = false;
  }
};
</script>

<template>
  <div class="de-page animate-fade-in">
    <div class="de-header">
      <div>
        <h2 class="de-title">Active Destinations</h2>
        <p class="de-subtitle">Manage high-end, visual destination cards shown on our landing page.</p>
      </div>
      <button @click="showAddDestForm = !showAddDestForm" class="de-btn-primary">
        <span>{{ showAddDestForm ? '✕ Close Form' : '📍 Deploy Destination' }}</span>
      </button>
    </div>

    <!-- Form -->
    <div v-if="showAddDestForm" class="de-form animate-slide-up">
      <h3 class="de-form-title">Configure Visual Destination</h3>
      <div class="de-form-grid">
        <div>
          <label class="de-label">Destination Name (EN)</label>
          <input v-model="newDest.name" placeholder="e.g. Bali" class="premium-input de-input" />
        </div>
        <div>
          <label class="de-label">Destination Name (AR)</label>
          <input v-model="newDest.nameAr" placeholder="مثال: جزيرة بالي" class="premium-input de-input de-rtl" dir="rtl" />
        </div>
        <div>
          <label class="de-label">Region (e.g. Indonesia, Middle East, Europe)</label>
          <input v-model="newDest.location" placeholder="e.g. Indonesia" class="premium-input de-input" />
        </div>
        <div>
          <label class="de-label">Region (AR)</label>
          <input v-model="newDest.locationAr" placeholder="إندونيسيا" class="premium-input de-input de-rtl" dir="rtl" />
        </div>
        <div class="de-span-2">
          <ImageUpload
            v-model="newDest.image"
            label="Destination Cover Image"
            shape="rectangle"
            folder="destinations"
            placeholder="Drop destination photo here or click to browse"
          />
        </div>
      </div>
      <div class="de-form-actions">
        <button @click="showAddDestForm = false" class="de-btn-cancel">Cancel</button>
        <button @click="submitDest" class="de-btn-submit">Save Destination</button>
      </div>
    </div>

    <!-- Grid -->
    <div class="de-grid">
      <div v-for="dest in store.destinations" :key="dest.id" class="de-card group">
        <img :src="dest.image" :alt="dest.name" loading="lazy" decoding="async" class="de-img group-hover:scale-105" />
        <div class="de-overlay">
          <span class="de-location-badge">📍 {{ dest.location }}</span>
          <h3 class="de-card-name">{{ dest.name }}</h3>
          <span class="de-card-name-ar" dir="rtl" v-if="dest.nameAr">{{ dest.nameAr }}</span>
        </div>
        <button type="button" @click.stop="requestDeleteDest(dest)" class="de-delete-btn" title="Delete destination">✕</button>
      </div>
    </div>

    <ConfirmDeleteModal
      :open="pendingDeleteDest !== null"
      title="Delete Destination?"
      :item-name="pendingDeleteDest?.name"
      message="Are you sure you want to delete this destination?"
      :is-deleting="isDeletingDest"
      @cancel="pendingDeleteDest = null"
      @confirm="confirmDeleteDest"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
