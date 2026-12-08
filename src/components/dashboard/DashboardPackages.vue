<script setup lang="ts">
import { ref } from 'vue';
import { store, addUmrahPackage, deleteUmrahPackage } from '../../store';
import ImageUpload from '../common/ImageUpload.vue';

const showAddPkgForm = ref(false);

const newPkg = ref({
  name: '',
  nameAr: '',
  nameFr: '',
  tagline: '',
  taglineAr: '',
  taglineFr: '',
  priceVal: '',
  duration: '15 Days / 14 Nights',
  durationAr: '15 يومًا / 14 ليلة',
  durationFr: '15 Jours / 14 Nuits',
  image: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=600&q=80',
  makkahHotel: '',
  makkahHotelAr: '',
  makkahHotelFr: '',
  makkahDist: '',
  makkahDistAr: '',
  makkahDistFr: '',
  madinahHotel: '',
  madinahHotelAr: '',
  madinahHotelFr: '',
  madinahDist: '',
  madinahDistAr: '',
  madinahDistFr: '',
  flight: 'Air Algérie (Direct Flight Algiers - Jeddah)',
  flightAr: 'الخطوط الجوية الجزائرية (رحلة مباشرة: الجزائر - جدة)',
  flightFr: 'Air Algérie (Vol Direct Alger - Djeddah)'
});

const submitPkg = () => {
  if (!newPkg.value.name || !newPkg.value.priceVal) return;
  addUmrahPackage({
    name: newPkg.value.name,
    nameAr: newPkg.value.nameAr || newPkg.value.name,
    nameFr: newPkg.value.nameFr || newPkg.value.name,
    tagline: newPkg.value.tagline || 'Experience a premium peaceful pilgrimage',
    taglineAr: newPkg.value.taglineAr || 'عمرة ميسرة مع خدمات راقية ومميزة',
    taglineFr: newPkg.value.taglineFr || 'Voyage spirituel de haute qualité',
    price: `${newPkg.value.priceVal} DZD`,
    priceVal: `${newPkg.value.priceVal} DZD`,
    duration: newPkg.value.duration,
    durationAr: newPkg.value.durationAr,
    durationFr: newPkg.value.durationFr,
    rating: '5.0',
    reviews: '1',
    image: newPkg.value.image,
    makkahHotel: newPkg.value.makkahHotel,
    makkahHotelAr: newPkg.value.makkahHotelAr || newPkg.value.makkahHotel,
    makkahHotelFr: newPkg.value.makkahHotelFr || newPkg.value.makkahHotel,
    makkahDist: newPkg.value.makkahDist,
    makkahDistAr: newPkg.value.makkahDistAr || newPkg.value.makkahDist,
    makkahDistFr: newPkg.value.makkahDistFr || newPkg.value.makkahDist,
    madinahHotel: newPkg.value.madinahHotel,
    madinahHotelAr: newPkg.value.madinahHotelAr || newPkg.value.madinahHotel,
    madinahHotelFr: newPkg.value.madinahHotelFr || newPkg.value.madinahHotel,
    madinahDist: newPkg.value.madinahDist,
    madinahDistAr: newPkg.value.madinahDistAr || newPkg.value.madinahDist,
    madinahDistFr: newPkg.value.madinahDistFr || newPkg.value.madinahDist,
    flight: newPkg.value.flight,
    flightAr: newPkg.value.flightAr || newPkg.value.flight,
    flightFr: newPkg.value.flightFr || newPkg.value.flight,
    itinerary: [
      {
        day: 'Day 1',
        dayAr: 'اليوم 1',
        dayFr: 'Jour 1',
        title: 'Arrival & Welcome',
        titleAr: 'الوصول والاستقبال',
        titleFr: 'Arrivée & Installation',
        desc: 'Meet delegates and transfer to premium accommodation.',
        descAr: 'الوصول بمشيئة الله والاستقبال المريح بالباص السياحي المتميز.',
        descFr: "Accueil à l'aéroport et transfert vers votre hôtel."
      }
    ]
  });
  newPkg.value = {
    name: '',
    nameAr: '',
    nameFr: '',
    tagline: '',
    taglineAr: '',
    taglineFr: '',
    priceVal: '',
    duration: '15 Days / 14 Nights',
    durationAr: '15 يومًا / 14 ليلة',
    durationFr: '15 Jours / 14 Nuits',
    image: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&w=600&q=80',
    makkahHotel: '',
    makkahHotelAr: '',
    makkahHotelFr: '',
    makkahDist: '',
    makkahDistAr: '',
    makkahDistFr: '',
    madinahHotel: '',
    madinahHotelAr: '',
    madinahHotelFr: '',
    madinahDist: '',
    madinahDistAr: '',
    madinahDistFr: '',
    flight: 'Air Algérie (Direct Flight Algiers - Jeddah)',
    flightAr: 'الخطوط الجوية الجزائرية (رحلة مباشرة: الجزائر - جدة)',
    flightFr: 'Air Algérie (Vol Direct Alger - Djeddah)'
  };
  showAddPkgForm.value = false;
};
</script>

<template>
  <div class="pk-page animate-fade-in">
    <div class="pk-header">
      <div>
        <h2 class="pk-title">Active Umrah Programs</h2>
        <p class="pk-subtitle">Deploy or remove active luxury and comfort spiritual travel offers.</p>
      </div>
      <button @click="showAddPkgForm = !showAddPkgForm" class="pk-btn-primary">
        <span>{{ showAddPkgForm ? '✕ Close Form' : '🕋 Deploy New Program' }}</span>
      </button>
    </div>

    <!-- Add Program form -->
    <div v-if="showAddPkgForm" class="pk-form animate-slide-up">
      <h3 class="pk-form-title">Formulate Spiritual Travel Program</h3>
      <div class="pk-form-grid">
        <div>
          <label class="pk-label">Program Name (EN)</label>
          <input v-model="newPkg.name" placeholder="e.g. Deluxe Golden Umrah" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">Program Name (AR)</label>
          <input v-model="newPkg.nameAr" placeholder="مثال: باقة العمرة الذهبية الفاخرة" class="premium-input pk-input pk-rtl" dir="rtl" />
        </div>
        <div>
          <label class="pk-label">Program Price (DZD value only)</label>
          <input v-model="newPkg.priceVal" placeholder="e.g. 240,000" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">Duration (English / Arabic / French)</label>
          <div class="pk-duration-grid">
            <input v-model="newPkg.duration" placeholder="15 Days / 14 Nights" class="premium-input pk-input-sm" />
            <input v-model="newPkg.durationAr" placeholder="15 يومًا / 14 ليلة" class="premium-input pk-input-sm pk-rtl" dir="rtl" />
            <input v-model="newPkg.durationFr" placeholder="15 Jours / 14 Nuits" class="premium-input pk-input-sm" />
          </div>
        </div>
        <div>
          <label class="pk-label">Makkah Hotel &amp; Stars (e.g. Anjum Makkah (★★★★))</label>
          <input v-model="newPkg.makkahHotel" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">Makkah Distance from Haram (e.g. 350m, shuttle details)</label>
          <input v-model="newPkg.makkahDist" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">Madinah Hotel &amp; Stars (e.g. Saja Al Madinah (★★★★))</label>
          <input v-model="newPkg.madinahHotel" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">Madinah Distance from Masjid an-Nabawi</label>
          <input v-model="newPkg.madinahDist" class="premium-input pk-input" />
        </div>
        <div class="pk-span-2">
          <ImageUpload
            v-model="newPkg.image"
            label="Program Cover Illustration"
            shape="rectangle"
            folder="packages"
            placeholder="Drop package photo here or click to browse"
          />
        </div>
      </div>
      <div class="pk-form-actions">
        <button @click="showAddPkgForm = false" class="pk-btn-cancel">Cancel</button>
        <button @click="submitPkg" class="pk-btn-submit">Deploy Program</button>
      </div>
    </div>

    <!-- Programs list -->
    <div class="pk-list">
      <div v-for="pkg in store.packages" :key="pkg.id" class="pk-card group">
        <!-- Top Image + Gradient bottom overlay -->
        <div class="pk-card-image">
          <img :src="pkg.image" :alt="pkg.name" class="pk-img group-hover:scale-105" />
          <div class="pk-img-overlay">
            <span class="pk-duration-badge">{{ pkg.duration }}</span>
            <h3 class="pk-card-name">{{ pkg.name }}</h3>
            <p class="pk-card-name-ar" dir="rtl">{{ pkg.nameAr }}</p>
          </div>
          <!-- Trash button absolute -->
          <button @click="deleteUmrahPackage(pkg.id)" class="pk-delete-btn">✕</button>
        </div>

        <!-- Info panel -->
        <div class="pk-info-panel">
          <div class="pk-details">
            <div class="pk-detail-row">
              <span class="pk-detail-icon">🕋</span>
              <div>
                <strong class="pk-detail-label">Makkah Accommodation</strong>
                <span class="pk-detail-sub">{{ pkg.makkahHotel }}</span>
                <span class="pk-detail-meta">📍 {{ pkg.makkahDist }}</span>
              </div>
            </div>
            <div class="pk-divider"></div>
            <div class="pk-detail-row">
              <span class="pk-detail-icon">🕌</span>
              <div>
                <strong class="pk-detail-label">Madinah Accommodation</strong>
                <span class="pk-detail-sub">{{ pkg.madinahHotel }}</span>
                <span class="pk-detail-meta">📍 {{ pkg.madinahDist }}</span>
              </div>
            </div>
            <div class="pk-divider"></div>
            <div class="pk-detail-row">
              <span class="pk-detail-icon">✈️</span>
              <div>
                <strong class="pk-detail-label">Flight Support</strong>
                <span class="pk-detail-sub">{{ pkg.flight }}</span>
              </div>
            </div>
          </div>

          <!-- Price + badge -->
          <div class="pk-price-row">
            <div>
              <span class="pk-price-label">Premium Rate</span>
              <strong class="pk-price-value">{{ pkg.priceVal }}</strong>
            </div>
            <span class="pk-vip-badge">VIP Approved</span>
          </div>
        </div>
      </div>
    </div>
    <p v-if="store.packages.length === 0" class="pk-empty">No spiritual packages listed.</p>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
