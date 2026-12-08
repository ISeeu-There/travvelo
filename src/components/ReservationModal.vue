<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from '../i18n';
import { addBooking, type RandonneeProgram } from '../store';

const props = defineProps<{
  program: RandonneeProgram | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const { t, locale } = useI18n();

const fullName = ref('');
const phone = ref('');
const age = ref<number | string>(26);
const gender = ref<'male' | 'female'>('male');
const maritalStatus = ref<'single' | 'married'>('single');
const notes = ref('');

const isSubmitting = ref(false);
const bookingConfirmed = ref(false);
const bookingRef = ref('');
const validationError = ref('');

const isRtl = computed(() => locale.value === 'ar');

const localizedName = computed(() => {
  if (!props.program) return '';
  if (locale.value === 'ar') return props.program.nameAr || props.program.name;
  if (locale.value === 'fr') return props.program.nameFr || props.program.name;
  return props.program.name;
});

const localizedLocation = computed(() => {
  if (!props.program) return '';
  if (locale.value === 'ar') return props.program.locationAr || props.program.location;
  if (locale.value === 'fr') return props.program.locationFr || props.program.location;
  return props.program.location;
});

const localizedDuration = computed(() => {
  if (!props.program) return '';
  if (locale.value === 'ar') return props.program.durationAr || props.program.duration;
  if (locale.value === 'fr') return props.program.durationFr || props.program.duration;
  return props.program.duration;
});

const resetForm = () => {
  fullName.value = '';
  phone.value = '';
  age.value = 26;
  gender.value = 'male';
  maritalStatus.value = 'single';
  notes.value = '';
  bookingConfirmed.value = false;
  bookingRef.value = '';
  validationError.value = '';
};

watch(() => props.program, (val) => {
  if (val) {
    resetForm();
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
});

const handleSubmit = async () => {
  if (!props.program) return;
  if (!fullName.value.trim() || !phone.value.trim()) {
    validationError.value = locale.value === 'fr'
      ? 'Veuillez saisir votre nom complet et votre numéro de téléphone.'
      : locale.value === 'ar'
      ? 'يرجى إدخال الاسم الكامل ورقم الهاتف.'
      : 'Please provide your full name and phone number.';
    return;
  }

  const parsedAge = Number(age.value);
  if (!parsedAge || parsedAge < 10 || parsedAge > 99) {
    validationError.value = locale.value === 'fr'
      ? 'Veuillez saisir un âge valide (entre 10 et 99).'
      : locale.value === 'ar'
      ? 'يرجى إدخال عمر صحيح (بين 10 و 99).'
      : 'Please enter a valid age (between 10 and 99).';
    return;
  }

  validationError.value = '';
  isSubmitting.value = true;

  try {
    const newBooking = await addBooking({
      packageId: props.program.id,
      packageName: props.program.name,
      clientName: fullName.value.trim(),
      clientPhone: phone.value.trim(),
      age: parsedAge,
      gender: gender.value,
      maritalStatus: maritalStatus.value,
      departureDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      pilgrimsCount: 1,
      notes: notes.value.trim() || undefined
    });

    bookingRef.value = newBooking.id;
    bookingConfirmed.value = true;
  } finally {
    isSubmitting.value = false;
  }
};

const handleClose = () => {
  document.body.style.overflow = '';
  emit('close');
};
</script>

<template>
  <Teleport to="body">
    <Transition name="res-fade">
      <div
        v-if="program"
        class="res-backdrop"
        @click.self="handleClose"
        :dir="isRtl ? 'rtl' : 'ltr'"
      >
        <div class="res-modal">
          <!-- Close Button -->
          <button @click="handleClose" class="res-close-btn" :aria-label="t('reservation.close')">
            ✕
          </button>

          <!-- Program Banner Preview -->
          <div class="res-hero">
            <img :src="program.image" :alt="localizedName" decoding="async" class="res-hero-img" referrerpolicy="no-referrer" />
            <div class="res-hero-overlay"></div>
            <div class="res-hero-content">
              <div class="res-hero-badges">
                <span class="res-diff-badge">{{ t('programs.difficulty.' + program.difficulty) }}</span>
                <span class="res-price-badge">{{ program.priceVal || program.price }}</span>
              </div>
              <h3 class="res-program-title">{{ localizedName }}</h3>
              <p class="res-program-meta">📍 {{ localizedLocation }} · ⏱ {{ localizedDuration }}</p>
            </div>
          </div>

          <!-- Form or Confirmation Body -->
          <div class="res-body">
            <template v-if="!bookingConfirmed">
              <div class="res-header">
                <h2 class="res-title">{{ t('reservation.title') }}</h2>
                <p class="res-subtitle">{{ t('reservation.subtitle') }}</p>
              </div>

              <form @submit.prevent="handleSubmit" class="res-form">
                <div class="res-field">
                  <label class="res-label">{{ t('reservation.fullName') }} *</label>
                  <input
                    v-model="fullName"
                    type="text"
                    required
                    :placeholder="t('reservation.fullNamePlaceholder')"
                    class="res-input"
                  />
                </div>

                <div class="res-grid-2">
                  <div class="res-field">
                    <label class="res-label">{{ t('reservation.phone') }} *</label>
                    <input
                      v-model="phone"
                      type="tel"
                      required
                      :placeholder="t('reservation.phonePlaceholder')"
                      class="res-input"
                    />
                  </div>

                  <div class="res-field">
                    <label class="res-label">{{ t('reservation.age') }} *</label>
                    <input
                      v-model.number="age"
                      type="number"
                      min="10"
                      max="99"
                      required
                      :placeholder="t('reservation.agePlaceholder')"
                      class="res-input"
                    />
                  </div>
                </div>

                <div class="res-grid-2">
                  <div class="res-field">
                    <label class="res-label">{{ t('reservation.gender') }} *</label>
                    <div class="res-segmented">
                      <button
                        type="button"
                        @click="gender = 'male'"
                        :class="{ active: gender === 'male' }"
                        class="res-seg-btn"
                      >
                        {{ t('reservation.male') }}
                      </button>
                      <button
                        type="button"
                        @click="gender = 'female'"
                        :class="{ active: gender === 'female' }"
                        class="res-seg-btn"
                      >
                        {{ t('reservation.female') }}
                      </button>
                    </div>
                  </div>

                  <div class="res-field">
                    <label class="res-label">{{ t('reservation.situation') }} *</label>
                    <div class="res-segmented">
                      <button
                        type="button"
                        @click="maritalStatus = 'single'"
                        :class="{ active: maritalStatus === 'single' }"
                        class="res-seg-btn"
                      >
                        {{ t('reservation.single') }}
                      </button>
                      <button
                        type="button"
                        @click="maritalStatus = 'married'"
                        :class="{ active: maritalStatus === 'married' }"
                        class="res-seg-btn"
                      >
                        {{ t('reservation.married') }}
                      </button>
                    </div>
                  </div>
                </div>

                <div class="res-field">
                  <label class="res-label">{{ t('reservation.notes') }}</label>
                  <input
                    v-model="notes"
                    type="text"
                    :placeholder="t('reservation.notesPlaceholder')"
                    class="res-input"
                  />
                </div>

                <p v-if="validationError" class="res-error">{{ validationError }}</p>

                <button type="submit" :disabled="isSubmitting" class="res-submit-btn">
                  <span>{{ isSubmitting ? t('reservation.submitting') : t('reservation.submit') }}</span>
                  <span>→</span>
                </button>
              </form>
            </template>

            <template v-else>
              <div class="res-success">
                <div class="res-success-icon">✓</div>
                <h3 class="res-success-title">{{ t('reservation.successTitle') }}</h3>
                <div class="res-ref-box">
                  <span>{{ t('reservation.successRef') }}</span>
                  <strong>{{ bookingRef }}</strong>
                </div>
                <p class="res-success-desc">{{ t('reservation.successDesc') }}</p>
                <div class="res-success-actions">
                  <button @click="resetForm" type="button" class="res-secondary-btn">
                    {{ t('reservation.bookAnother') }}
                  </button>
                  <button @click="handleClose" type="button" class="res-submit-btn">
                    {{ t('reservation.close') }}
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.res-fade-enter-active,
.res-fade-leave-active {
  transition: opacity 0.28s ease;
}
.res-fade-enter-from,
.res-fade-leave-to {
  opacity: 0;
}

.res-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(12, 12, 12, 0.55);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.res-modal {
  position: relative;
  width: 100%;
  max-width: 540px;
  max-height: 92vh;
  overflow-y: auto;
  background: var(--color-off-white);
  color: var(--color-dark);
  border: 1px solid var(--color-border);
  border-radius: 28px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
}

.res-close-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 10;
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.65);
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

html[dir="rtl"] .res-close-btn {
  right: auto;
  left: 14px;
}

.res-close-btn:hover {
  background: var(--color-primary);
  color: #1A1A1A;
  transform: rotate(90deg);
}

.res-hero {
  position: relative;
  height: 175px;
  overflow: hidden;
}

.res-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.res-hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.3), transparent);
}

.res-hero-content {
  position: absolute;
  inset: 0;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #ffffff;
}

.res-hero-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.res-diff-badge {
  background: var(--color-primary);
  color: #1A1A1A;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.res-price-badge {
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.res-program-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.4rem;
  line-height: 1.2;
}

.res-program-meta {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 4px;
}

.res-body {
  padding: 24px;
}

.res-header {
  margin-bottom: 18px;
}

.res-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.4rem;
  color: var(--color-dark);
}

.res-subtitle {
  font-size: 12.5px;
  color: var(--color-text-light);
  margin-top: 4px;
  line-height: 1.45;
}

.res-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.res-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

@media (max-width: 520px) {
  .res-grid-2 {
    grid-template-columns: 1fr;
  }
}

.res-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.res-label {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
}

.res-input {
  width: 100%;
  padding: 11px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--color-border);
  background: var(--color-white);
  color: var(--color-dark);
  font-size: 13px;
  font-family: var(--font-sans);
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.res-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(245, 166, 35, 0.14);
}

.res-segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: 14px;
}

.res-seg-btn {
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-text-light);
  transition: all 0.2s ease;
}

.res-seg-btn.active {
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  box-shadow: 0 2px 8px rgba(245, 166, 35, 0.25);
}

.res-error {
  font-size: 12px;
  font-weight: 600;
  color: #e11d48;
  background: rgba(244, 63, 94, 0.08);
  border: 1px solid rgba(244, 63, 94, 0.2);
  padding: 8px 12px;
  border-radius: 12px;
}

.res-submit-btn {
  width: 100%;
  padding: 13px 20px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 18px rgba(245, 166, 35, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.res-submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(245, 166, 35, 0.35);
}

.res-submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.res-success {
  text-align: center;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.res-success-icon {
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  font-size: 24px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}

.res-success-title {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-weight: 800;
  font-size: 1.35rem;
  color: var(--color-dark);
}

.res-ref-box {
  background: var(--color-white);
  border: 1px dashed var(--color-primary);
  padding: 10px 18px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.res-ref-box strong {
  font-family: monospace;
  font-size: 13px;
  color: var(--color-primary-dark);
}

.res-success-desc {
  font-size: 13px;
  color: var(--color-text-light);
  line-height: 1.5;
  max-width: 380px;
}

.res-success-actions {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 8px;
}

.res-secondary-btn {
  width: 100%;
  padding: 13px 16px;
  border-radius: 9999px;
  border: 1.5px solid var(--color-border);
  background: transparent;
  color: var(--color-dark);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: background-color 0.2s ease;
}

.res-secondary-btn:hover {
  background: var(--color-bg-card);
}
</style>
