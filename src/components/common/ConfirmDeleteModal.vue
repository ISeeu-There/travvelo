<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { useI18n } from '../../i18n';

const { t, locale } = useI18n();

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    itemName?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    isDeleting?: boolean;
  }>(),
  {
    title: '',
    itemName: '',
    message: '',
    confirmText: '',
    cancelText: '',
    isDeleting: false
  }
);

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

const handleCancel = () => {
  if (!props.isDeleting) {
    emit('cancel');
  }
};

const handleKeydown = (e: KeyboardEvent) => {
  if (props.open && e.key === 'Escape') {
    handleCancel();
  }
};

watch(
  () => props.open,
  (isOpen) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }
  }
);

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="cfm-fade">
      <div v-if="open" class="cfm-backdrop" @click.self="handleCancel" role="dialog" aria-modal="true" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
        <div class="cfm-card">
          <div class="cfm-icon-wrap" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>

          <h3 class="cfm-title">{{ title || t('common.confirmDeletion') }}</h3>

          <div v-if="itemName" class="cfm-item-pill">
            {{ itemName }}
          </div>

          <p class="cfm-message">{{ message || t('common.confirmDeleteMsg') }}</p>

          <div class="cfm-actions">
            <button
              type="button"
              class="cfm-btn cfm-btn--cancel"
              :disabled="isDeleting"
              @click="handleCancel"
            >
              {{ cancelText || t('common.cancel') }}
            </button>
            <button
              type="button"
              class="cfm-btn cfm-btn--danger"
              :disabled="isDeleting"
              @click="emit('confirm')"
            >
              {{ isDeleting ? t('common.deleting') : (confirmText || t('common.yesDelete')) }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cfm-fade-enter-active,
.cfm-fade-leave-active {
  transition: opacity 0.2s ease;
}
.cfm-fade-enter-from,
.cfm-fade-leave-to {
  opacity: 0;
}

.cfm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.cfm-card {
  width: 100%;
  max-width: 400px;
  background: #ffffff;
  border: 1px solid #E5E0D8;
  border-radius: 28px;
  padding: 28px 24px 24px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: cfmPop 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes cfmPop {
  from {
    opacity: 0;
    transform: scale(0.94) translateY(8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.cfm-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  background: rgba(244, 63, 94, 0.12);
  color: #e11d48;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  border: 1px solid rgba(244, 63, 94, 0.2);
}

.cfm-title {
  font-family: var(--font-sans);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #1A1A1A;
  margin: 0 0 8px;
}

.cfm-item-pill {
  max-width: 100%;
  padding: 5px 14px;
  border-radius: 9999px;
  background: #F8F6F3;
  border: 1px solid #E5E0D8;
  color: #1A1A1A;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cfm-message {
  font-size: 13px;
  line-height: 1.5;
  color: #64748b;
  margin: 0 0 22px;
}

.cfm-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
}

.cfm-btn {
  padding: 12px 16px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
}

.cfm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cfm-btn--cancel {
  background: #F5F2ED;
  color: #334155;
  border: 1px solid #E5E0D8;
}

.cfm-btn--cancel:hover:not(:disabled) {
  background: #ebe5dc;
}

.cfm-btn--danger {
  background: linear-gradient(to right, #f43f5e, #e11d48);
  color: #ffffff;
  border: none;
  box-shadow: 0 6px 18px rgba(225, 29, 72, 0.28);
}

.cfm-btn--danger:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(225, 29, 72, 0.36);
}
</style>
