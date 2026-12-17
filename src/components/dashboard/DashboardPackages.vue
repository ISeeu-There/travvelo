<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  store,
  addProgram,
  updateProgram,
  deleteProgram,
  getProgramReservationCount,
  type ProgramDifficulty,
  type RandonneeProgram
} from '../../store';
import { useI18n } from '../../i18n';
import ImageUpload from '../common/ImageUpload.vue';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';
import imgDjurdjura from '../../assets/images/trek_djurdjura_1796738248943.webp';

const props = withDefaults(
  defineProps<{
    openCreateSignal?: number;
  }>(),
  {
    openCreateSignal: 0
  }
);

const { t, locale } = useI18n();

const getLoc = (p: RandonneeProgram, field: 'name' | 'location' | 'duration') => {
  if (locale.value === 'ar') return p[`${field}Ar`] || p[field];
  if (locale.value === 'fr') return p[`${field}Fr`] || p[field];
  return p[field];
};

const showProgramForm = ref(false);
const editingProgramId = ref<number | null>(null);
const pendingDeleteProgram = ref<RandonneeProgram | null>(null);
const isDeletingProgram = ref(false);

const difficultyOptions: ProgramDifficulty[] = ['Easy', 'Moderate', 'Challenging', 'Expert'];

const createEmptyProgram = () => ({
  name: '',
  nameFr: '',
  nameAr: '',
  location: '',
  locationFr: '',
  locationAr: '',
  priceVal: '4,500 DZD',
  difficulty: 'Moderate' as ProgramDifficulty,
  duration: '1 Day',
  durationFr: '1 Journée',
  durationAr: 'يوم واحد',
  elevation: '1,800 m',
  distanceKm: '12 km',
  tagline: '',
  taglineFr: '',
  taglineAr: '',
  image: '',
  showInTopDestinations: false,
  showInPrograms: true
});

const form = ref(createEmptyProgram());

watch(
  () => props.openCreateSignal,
  (val) => {
    if (val > 0) {
      editingProgramId.value = null;
      form.value = createEmptyProgram();
      showProgramForm.value = true;
    }
  },
  { immediate: true }
);

const openAddForm = () => {
  if (showProgramForm.value && editingProgramId.value === null) {
    showProgramForm.value = false;
    return;
  }
  editingProgramId.value = null;
  form.value = createEmptyProgram();
  showProgramForm.value = true;
};

const openEditForm = (prog: RandonneeProgram) => {
  editingProgramId.value = prog.id;
  form.value = {
    name: prog.name,
    nameFr: prog.nameFr || prog.name,
    nameAr: prog.nameAr || '',
    location: prog.location || '',
    locationFr: prog.locationFr || prog.location || '',
    locationAr: prog.locationAr || '',
    priceVal: prog.priceVal || prog.price,
    difficulty: prog.difficulty || 'Moderate',
    duration: prog.duration || '1 Day',
    durationFr: prog.durationFr || prog.duration || '1 Journée',
    durationAr: prog.durationAr || 'يوم واحد',
    elevation: prog.elevation || '1,800 m',
    distanceKm: prog.distanceKm || '12 km',
    tagline: prog.tagline || '',
    taglineFr: prog.taglineFr || prog.tagline || '',
    taglineAr: prog.taglineAr || '',
    image: prog.image || '',
    showInTopDestinations: Boolean(prog.showInTopDestinations),
    showInPrograms: Boolean(prog.showInPrograms)
  };
  showProgramForm.value = true;
};

const closeForm = () => {
  showProgramForm.value = false;
  editingProgramId.value = null;
  form.value = createEmptyProgram();
};

const submitProgram = async () => {
  if (!form.value.name.trim() || !form.value.priceVal.trim()) return;

  const formattedPrice = form.value.priceVal.trim().toUpperCase().includes('DZD')
    ? form.value.priceVal.trim()
    : `${form.value.priceVal.trim()} DZD`;

  const payload = {
    name: form.value.name.trim(),
    nameFr: form.value.nameFr.trim() || form.value.name.trim(),
    nameAr: form.value.nameAr.trim() || form.value.name.trim(),
    location: form.value.location.trim() || 'Atlas Mountains',
    locationFr: form.value.locationFr.trim() || form.value.location.trim() || 'Montagnes de l\'Atlas',
    locationAr: form.value.locationAr.trim() || form.value.location.trim() || 'جبال الأطلس',
    price: formattedPrice,
    priceVal: formattedPrice,
    difficulty: form.value.difficulty,
    duration: form.value.duration.trim() || '1 Day',
    durationFr: form.value.durationFr.trim() || form.value.duration.trim(),
    durationAr: form.value.durationAr.trim() || form.value.duration.trim(),
    elevation: form.value.elevation.trim() || '1,800 m',
    distanceKm: form.value.distanceKm.trim() || '12 km',
    tagline: form.value.tagline.trim() || 'Guided alpine hike with certified mountain leaders.',
    taglineFr: form.value.taglineFr.trim() || form.value.tagline.trim() || 'Randonnée guidée en montagne avec encadrement certifié.',
    taglineAr: form.value.taglineAr.trim() || form.value.tagline.trim() || 'رحلة مشي جبلي مؤطرة برفقة مرشدين محترفين.',
    image: form.value.image || imgDjurdjura,
    showInTopDestinations: form.value.showInTopDestinations,
    showInPrograms: form.value.showInPrograms,
    rating: '4.9',
    reviews: '12',
    itinerary: editingProgramId.value
      ? (store.packages.find(p => p.id === editingProgramId.value)?.itinerary || [])
      : [
          {
            day: '07:00',
            dayFr: '07:00',
            dayAr: '07:00',
            title: 'Trailhead Briefing & Departure',
            titleFr: 'Briefing & Départ du Sentier',
            titleAr: 'التجمع والانطلاق',
            desc: 'Gear check, group warm-up, and safety orientation with our mountain leader.',
            descFr: 'Vérification de l\'équipement, échauffement et consignes de sécurité.',
            descAr: 'فحص المعدات، الإحماء الجماعي، وتوجيهات السلامة الجبلية.'
          }
        ]
  };

  if (editingProgramId.value !== null) {
    await updateProgram(editingProgramId.value, payload);
  } else {
    await addProgram(payload);
  }

  closeForm();
};

const requestDeleteProgram = (pkg: RandonneeProgram) => {
  pendingDeleteProgram.value = pkg;
};

const confirmDeleteProgram = async () => {
  if (!pendingDeleteProgram.value) return;
  isDeletingProgram.value = true;
  try {
    await deleteProgram(pendingDeleteProgram.value.id);
    pendingDeleteProgram.value = null;
  } finally {
    isDeletingProgram.value = false;
  }
};
</script>

<template>
  <div class="pk-page animate-fade-in">
    <div class="pk-header">
      <div>
        <h2 class="pk-title">{{ t('dashboard.packages.title') }}</h2>
        <p class="pk-subtitle">
          {{ t('dashboard.packages.subtitle') }}
        </p>
      </div>
      <button type="button" @click="openAddForm" class="pk-btn-primary">
        <span>{{ showProgramForm && editingProgramId === null ? `✕ ${t('common.closeForm')}` : t('dashboard.packages.addBtn') }}</span>
      </button>
    </div>

    <!-- Add / Edit Program Form -->
    <div v-if="showProgramForm" class="pk-form animate-slide-up">
      <h3 class="pk-form-title">
        {{ editingProgramId !== null ? `${t('dashboard.packages.editTitle')}: ${form.name}` : t('dashboard.packages.addTitle') }}
      </h3>

      <div class="pk-form-grid">
        <div>
          <label class="pk-label">{{ t('dashboard.packages.nameEn') }}</label>
          <input v-model="form.name" placeholder="e.g. Djurdjura Ridge & Tikjda" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">{{ t('dashboard.packages.nameFr') }}</label>
          <input v-model="form.nameFr" placeholder="ex. Crêtes du Djurdjura & Tikjda" class="premium-input pk-input" />
        </div>
        <div>
          <label class="pk-label">{{ t('dashboard.packages.nameAr') }}</label>
          <input v-model="form.nameAr" placeholder="مثال: قمة جرجرة وتيكجدة" class="premium-input pk-input pk-rtl" dir="rtl" />
        </div>

        <div>
          <label class="pk-label">{{ t('dashboard.packages.price') }}</label>
          <input v-model="form.priceVal" placeholder="e.g. 4,800 DZD" class="premium-input pk-input" />
        </div>

        <div>
          <label class="pk-label">{{ t('dashboard.packages.difficulty') }}</label>
          <select v-model="form.difficulty" class="premium-input pk-input pk-select">
            <option v-for="diff in difficultyOptions" :key="diff" :value="diff">
              {{ t('programs.difficulty.' + diff) }}
            </option>
          </select>
        </div>

        <div>
          <label class="pk-label">{{ t('dashboard.packages.location') }}</label>
          <div class="pk-duration-grid">
            <input v-model="form.location" placeholder="Djurdjura, Kabylie" class="premium-input pk-input-sm" />
            <input v-model="form.locationFr" placeholder="Djurdjura, Kabylie" class="premium-input pk-input-sm" />
            <input v-model="form.locationAr" placeholder="جرجرة، القبائل" class="premium-input pk-input-sm pk-rtl" dir="rtl" />
          </div>
        </div>

        <div>
          <label class="pk-label">{{ t('dashboard.packages.elevDist') }}</label>
          <div class="fi-form-subgrid">
            <input v-model="form.elevation" placeholder="2,308 m" class="premium-input pk-input" />
            <input v-model="form.distanceKm" placeholder="14 km" class="premium-input pk-input" />
          </div>
        </div>

        <div>
          <label class="pk-label">{{ t('dashboard.packages.duration') }}</label>
          <div class="pk-duration-grid">
            <input v-model="form.duration" placeholder="1 Day" class="premium-input pk-input-sm" />
            <input v-model="form.durationFr" placeholder="1 Journée" class="premium-input pk-input-sm" />
            <input v-model="form.durationAr" placeholder="يوم واحد" class="premium-input pk-input-sm pk-rtl" dir="rtl" />
          </div>
        </div>

        <div class="pk-span-2">
          <label class="pk-label">{{ t('dashboard.packages.descEn') }}</label>
          <textarea v-model="form.tagline" placeholder="Describe the hike & summit memories..." class="premium-input tm-textarea"></textarea>
        </div>
        <div>
          <label class="pk-label">{{ t('dashboard.packages.descFr') }}</label>
          <textarea v-model="form.taglineFr" placeholder="Description en français..." class="premium-input tm-textarea"></textarea>
        </div>
        <div>
          <label class="pk-label">{{ t('dashboard.packages.descAr') }}</label>
          <textarea v-model="form.taglineAr" placeholder="وصف المسار بالعربية..." class="premium-input tm-textarea pk-rtl" dir="rtl"></textarea>
        </div>

        <!-- Website Display Section Toggles -->
        <div class="pk-span-2">
          <label class="pk-label">{{ t('dashboard.packages.displaySections') }}</label>
          <div class="dash-toggle-row">
            <label class="dash-toggle-card" :class="{ 'is-on': form.showInPrograms }">
              <div>
                <strong class="toggle-title">{{ t('dashboard.packages.showProgramsTitle') }}</strong>
                <span class="toggle-desc">{{ t('dashboard.packages.showProgramsDesc') }}</span>
              </div>
              <input type="checkbox" v-model="form.showInPrograms" class="toggle-checkbox" />
            </label>

            <label class="dash-toggle-card" :class="{ 'is-on': form.showInTopDestinations }">
              <div>
                <strong class="toggle-title">{{ t('dashboard.packages.showMemoriesTitle') }}</strong>
                <span class="toggle-desc">{{ t('dashboard.packages.showMemoriesDesc') }}</span>
              </div>
              <input type="checkbox" v-model="form.showInTopDestinations" class="toggle-checkbox" />
            </label>
          </div>
        </div>

        <div class="pk-span-2">
          <ImageUpload
            v-model="form.image"
            :label="t('dashboard.packages.imageLabel')"
            shape="rectangle"
            folder="packages"
          />
        </div>
      </div>

      <div class="pk-form-actions">
        <button type="button" @click="closeForm" class="pk-btn-cancel">{{ t('common.cancel') }}</button>
        <button type="button" @click="submitProgram" class="pk-btn-submit">
          {{ editingProgramId !== null ? t('common.saveChanges') : t('dashboard.packages.createBtn') }}
        </button>
      </div>
    </div>

    <!-- Programs Grid -->
    <div class="pk-list">
      <div v-for="pkg in store.packages" :key="pkg.id" class="pk-card group">
        <div class="pk-card-image">
          <img :src="pkg.image" :alt="getLoc(pkg, 'name')" loading="lazy" decoding="async" class="pk-img group-hover:scale-105" />
          <div class="pk-img-overlay">
            <div class="prog-overlay-pills">
              <span class="pk-duration-badge">{{ t('programs.difficulty.' + pkg.difficulty) }}</span>
              <span class="prog-reserved-badge">
                🥾 {{ getProgramReservationCount(pkg.id) }} {{ t('dashboard.packages.reserved') }}
              </span>
            </div>
            <h3 class="pk-card-name">{{ getLoc(pkg, 'name') }}</h3>
            <p class="pk-card-name-ar">📍 {{ getLoc(pkg, 'location') }} · {{ getLoc(pkg, 'duration') }}</p>
          </div>

          <div class="dash-card-top-actions">
            <button type="button" @click="openEditForm(pkg)" class="dash-icon-pill">
              ✏️ {{ t('common.edit') }}
            </button>
            <button type="button" @click="requestDeleteProgram(pkg)" class="dash-icon-pill dash-icon-pill--danger" :title="t('common.delete')">
              ✕
            </button>
          </div>
        </div>

        <div class="pk-info-panel">
          <div class="pk-details">
            <div class="pk-detail-row">
              <span class="pk-detail-icon">⛰️</span>
              <div>
                <strong class="pk-detail-label">{{ t('dashboard.packages.trailStats') }}</strong>
                <span class="pk-detail-sub">{{ t('dashboard.packages.elevation') }}: {{ pkg.elevation }} · {{ t('dashboard.packages.distance') }}: {{ pkg.distanceKm }}</span>
              </div>
            </div>

            <div class="pk-divider"></div>

            <div class="pk-detail-row">
              <span class="pk-detail-icon">🌐</span>
              <div class="prog-placement-wrap">
                <strong class="pk-detail-label">{{ t('dashboard.packages.visibleOnSite') }}</strong>
                <div class="prog-placement-pills">
                  <span
                    class="placement-chip"
                    :class="pkg.showInPrograms ? 'placement-chip--active' : 'placement-chip--off'"
                  >
                    {{ pkg.showInPrograms ? t('dashboard.packages.shownInPrograms') : t('dashboard.packages.hiddenInPrograms') }}
                  </span>
                  <span
                    class="placement-chip"
                    :class="pkg.showInTopDestinations ? 'placement-chip--memory' : 'placement-chip--off'"
                  >
                    {{ pkg.showInTopDestinations ? t('dashboard.packages.inMemories') : t('dashboard.packages.notInMemories') }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="pk-price-row">
            <div>
              <span class="pk-price-label">{{ t('dashboard.packages.pricePerHiker') }}</span>
              <strong class="pk-price-value">{{ pkg.priceVal }}</strong>
            </div>
            <span class="pk-vip-badge">
              {{ getProgramReservationCount(pkg.id) }} {{ t('dashboard.packages.applied') }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <p v-if="store.packages.length === 0" class="pk-empty">
      {{ t('dashboard.packages.empty') }}
    </p>

    <ConfirmDeleteModal
      :open="pendingDeleteProgram !== null"
      :title="t('dashboard.packages.deleteTitle')"
      :item-name="pendingDeleteProgram ? getLoc(pendingDeleteProgram, 'name') : ''"
      :message="t('dashboard.packages.deleteMsg')"
      :is-deleting="isDeletingProgram"
      @cancel="pendingDeleteProgram = null"
      @confirm="confirmDeleteProgram"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.prog-overlay-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.prog-overlay-pills .pk-duration-badge {
  margin-bottom: 0;
}

.prog-reserved-badge {
  padding: 4px 12px;
  background: rgba(16, 185, 129, 0.9);
  color: #ffffff;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-radius: 9999px;
}

.prog-placement-wrap {
  width: 100%;
}

.prog-placement-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.placement-chip {
  font-size: 9.5px;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 9999px;
}

.placement-chip--active {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.placement-chip--memory {
  background: rgba(245, 166, 35, 0.16);
  color: #D48212;
}

.placement-chip--off {
  background: #f1f5f9;
  color: #94a3b8;
}

.toggle-title {
  display: block;
  font-size: 12px;
  font-weight: 800;
  color: #1A1A1A;
}

.toggle-desc {
  display: block;
  font-size: 10px;
  color: #64748b;
  margin-top: 2px;
}

.toggle-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #F5A623;
  cursor: pointer;
  flex-shrink: 0;
}
</style>
