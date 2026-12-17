<script setup lang="ts">
import { ref, computed } from 'vue';
import { signInWithPassword, authState } from '../auth';
import { useI18n } from '../i18n';

const emit = defineEmits<{
  (e: 'backHome'): void;
}>();

const { t, locale } = useI18n();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref('');

const isRtl = computed(() => locale.value === 'ar');

const resolveErrorText = (code: string) => {
  if (code === 'SUPABASE_NOT_CONFIGURED') return t('auth.notConfigured');
  if (code === 'MISSING_CREDENTIALS') return t('auth.missingFields');
  if (code.toLowerCase().includes('invalid login credentials')) return t('auth.invalidCredentials');
  if (code.toLowerCase().includes('email not confirmed')) return t('auth.emailNotConfirmed');
  return code || t('auth.loginFailed');
};

const handleSubmit = async () => {
  errorMessage.value = '';
  if (!email.value.trim() || !password.value) {
    errorMessage.value = t('auth.missingFields');
    return;
  }

  isSubmitting.value = true;
  try {
    const { error } = await signInWithPassword(email.value, password.value);
    if (error) {
      errorMessage.value = resolveErrorText(error);
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <section class="admin-login-wrap" :dir="isRtl ? 'rtl' : 'ltr'">
    <div class="admin-login-card">
      <div class="admin-login-badge">
        <span>🔐</span>
        <span>{{ t('auth.badge') }}</span>
      </div>

      <h1 class="admin-login-title">{{ t('auth.title') }}</h1>
      <p class="admin-login-subtitle">{{ t('auth.subtitle') }}</p>

      <div v-if="!authState.isConfigured" class="admin-login-warning">
        {{ t('auth.notConfigured') }}
      </div>

      <form v-else @submit.prevent="handleSubmit" class="admin-login-form" novalidate>
        <div class="admin-login-field">
          <label for="admin-email" class="admin-login-label">{{ t('auth.emailLabel') }}</label>
          <input
            id="admin-email"
            v-model="email"
            type="email"
            autocomplete="username"
            required
            :placeholder="t('auth.emailPlaceholder')"
            class="admin-login-input"
            dir="ltr"
          />
        </div>

        <div class="admin-login-field">
          <label for="admin-password" class="admin-login-label">{{ t('auth.passwordLabel') }}</label>
          <div class="admin-password-wrap">
            <input
              id="admin-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
              :placeholder="t('auth.passwordPlaceholder')"
              class="admin-login-input admin-password-input"
              dir="ltr"
            />
            <button
              type="button"
              class="admin-toggle-pw"
              :aria-label="showPassword ? t('auth.hidePassword') : t('auth.showPassword')"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <p v-if="errorMessage" class="admin-login-error" role="alert">
          {{ errorMessage }}
        </p>

        <button type="submit" :disabled="isSubmitting" class="admin-login-submit">
          <span>{{ isSubmitting ? t('auth.signingIn') : t('auth.signInBtn') }}</span>
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <div class="admin-login-footer">
        <button type="button" class="admin-back-link" @click="emit('backHome')">
          ← {{ t('auth.backToWebsite') }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.admin-login-wrap {
  width: 100%;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 12px 40px;
}

.admin-login-card {
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  border: 1px solid #E5E0D8;
  border-radius: 32px;
  padding: 32px 26px;
  box-shadow: 0 20px 50px rgba(26, 26, 26, 0.06);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

@media (min-width: 640px) {
  .admin-login-card {
    padding: 38px 34px;
  }
}

.admin-login-badge {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 9999px;
  background: #FFF8ED;
  border: 1px solid rgba(245, 166, 35, 0.35);
  color: #D48212;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.admin-login-title {
  font-family: var(--font-sans);
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #0f172a;
  line-height: 1.2;
}

.admin-login-subtitle {
  font-size: 0.85rem;
  color: #64748b;
  line-height: 1.5;
  margin-bottom: 4px;
}

.admin-login-warning {
  padding: 12px 14px;
  border-radius: 16px;
  background: #FFF8ED;
  border: 1px solid rgba(245, 166, 35, 0.4);
  color: #9A5B08;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.5;
}

.admin-login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 4px;
}

.admin-login-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.admin-login-label {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: #64748b;
}

.admin-login-input {
  width: 100%;
  padding: 12px 16px;
  border-radius: 16px;
  border: 1.5px solid #E5E0D8;
  background: rgba(248, 246, 243, 0.55);
  color: #0f172a;
  font-family: var(--font-sans);
  font-size: 13.5px;
  font-weight: 500;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.admin-login-input:focus {
  border-color: #F5A623;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(245, 166, 35, 0.14);
}

.admin-password-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.admin-password-input {
  padding-inline-end: 46px;
}

.admin-toggle-pw {
  position: absolute;
  inset-inline-end: 10px;
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  opacity: 0.75;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.admin-toggle-pw:hover {
  opacity: 1;
  background: rgba(229, 224, 216, 0.45);
}

.admin-login-error {
  padding: 10px 14px;
  border-radius: 14px;
  background: #fff1f2;
  border: 1px solid rgba(244, 63, 94, 0.25);
  color: #e11d48;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.45;
}

.admin-login-submit {
  width: 100%;
  margin-top: 4px;
  padding: 13px 20px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 18px rgba(245, 166, 35, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.admin-login-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(245, 166, 35, 0.36);
}

.admin-login-submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.admin-login-footer {
  padding-top: 14px;
  margin-top: 4px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: center;
}

.admin-back-link {
  background: transparent;
  border: none;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 9999px;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.admin-back-link:hover {
  color: #1A1A1A;
  background: #F5F2ED;
}
</style>
