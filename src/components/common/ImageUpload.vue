<script setup lang="ts">
import { ref, watch } from 'vue';
import { uploadImageWithStats } from '../../supabase';
import { formatBytes } from '../../utils/imageOptimizer';
import { useI18n } from '../../i18n';

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    modelValue: string;
    label?: string;
    shape?: 'circle' | 'rectangle';
    folder?: string;
    placeholder?: string;
    aspectRatio?: string;
  }>(),
  {
    label: '',
    shape: 'rectangle',
    folder: 'uploads',
    placeholder: '',
    aspectRatio: '16/9'
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const isUploading = ref(false);
const uploadError = ref('');
const inputMode = ref<'upload' | 'url'>('upload');
const manualUrl = ref(props.modelValue || '');
const compressionStats = ref<{ label: string } | null>(null);

watch(() => props.modelValue, (val) => {
  manualUrl.value = val || '';
});

const triggerBrowse = () => {
  fileInputRef.value?.click();
};

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    await processFile(target.files[0]);
  }
};

const handleDrop = async (event: DragEvent) => {
  isDragging.value = false;
  if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
    await processFile(event.dataTransfer.files[0]);
  }
};

const processFile = async (file: File) => {
  if (!file.type.startsWith('image/')) {
    uploadError.value = t('upload.invalidFile');
    return;
  }

  // Size limit check (max 15MB raw — compressed to lightweight WebP before upload)
  if (file.size > 15 * 1024 * 1024) {
    uploadError.value = t('upload.tooLarge');
    return;
  }

  uploadError.value = '';
  compressionStats.value = null;
  isUploading.value = true;

  try {
    const result = await uploadImageWithStats(file, props.folder, {
      maxWidth: props.shape === 'circle' ? 512 : 1280,
      maxHeight: props.shape === 'circle' ? 512 : 960,
      quality: 0.82
    });
    emit('update:modelValue', result.url);
    manualUrl.value = result.url;

    const savedPct =
      result.originalBytes > result.optimizedBytes && result.originalBytes > 0
        ? Math.round(((result.originalBytes - result.optimizedBytes) / result.originalBytes) * 100)
        : 0;
    const fmt = result.mimeType.includes('webp') ? 'WebP' : 'Optimized';
    compressionStats.value = {
      label:
        savedPct > 0
          ? `${fmt} · ${formatBytes(result.optimizedBytes)} (-${savedPct}%)`
          : `${fmt} · ${formatBytes(result.optimizedBytes)}`
    };
  } catch (err: any) {
    uploadError.value = err.message || t('upload.failed');
  } finally {
    isUploading.value = false;
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
};

const removeImage = () => {
  emit('update:modelValue', '');
  manualUrl.value = '';
  compressionStats.value = null;
};

const applyManualUrl = () => {
  compressionStats.value = null;
  emit('update:modelValue', manualUrl.value);
};
</script>

<template>
  <div class="image-uploader-wrapper">
    <!-- Header with tab switch between file upload and direct link -->
    <div class="uploader-header">
      <label class="uploader-label">{{ label || t('upload.defaultLabel') }}</label>
      <div class="mode-pills">
        <button
          type="button"
          @click="inputMode = 'upload'"
          class="mode-btn"
          :class="{ active: inputMode === 'upload' }"
        >
          📁 {{ t('upload.fileUpload') }}
        </button>
        <button
          type="button"
          @click="inputMode = 'url'"
          class="mode-btn"
          :class="{ active: inputMode === 'url' }"
        >
          🔗 {{ t('upload.imageUrl') }}
        </button>
      </div>
    </div>

    <!-- Upload mode -->
    <div v-if="inputMode === 'upload'" class="upload-zone-container">
      <input
        ref="fileInputRef"
        type="file"
        accept="image/png, image/jpeg, image/webp, image/gif, image/svg+xml"
        class="hidden"
        @change="handleFileSelect"
      />

      <!-- Image Preview State (When image is present) -->
      <div v-if="modelValue && !isUploading" class="preview-card" :class="shape === 'circle' ? 'circle-mode' : 'rect-mode'">
        <div class="preview-media" :class="shape === 'circle' ? 'avatar-circle' : 'banner-rect'">
          <img :src="modelValue" alt="Uploaded Preview" class="preview-img" loading="lazy" decoding="async" />
          
          <div class="preview-overlay">
            <button type="button" @click="triggerBrowse" class="action-btn change-btn" :title="t('upload.replace')">
              🔄 {{ t('upload.replace') }}
            </button>
            <button type="button" @click="removeImage" class="action-btn remove-btn" :title="t('upload.remove')">
              ✕ {{ t('upload.remove') }}
            </button>
          </div>
        </div>
        
        <div class="preview-info" v-if="shape === 'rectangle'">
          <span class="preview-success-badge">
            ✓ {{ compressionStats ? compressionStats.label : t('upload.ready') }}
          </span>
          <span class="preview-url-text">{{ modelValue }}</span>
        </div>
        <span v-else-if="compressionStats" class="preview-success-badge">
          ✓ {{ compressionStats.label }}
        </span>
      </div>

      <!-- Dropzone (When no image or in upload state) -->
      <div
        v-else
        class="dropzone-box"
        :class="{
          'is-dragging': isDragging,
          'is-uploading': isUploading,
          'is-circle': shape === 'circle'
        }"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
        @click="triggerBrowse"
      >
        <div v-if="isUploading" class="uploading-spinner-state">
          <div class="upload-spinner"></div>
          <span class="upload-text">{{ t('upload.optimizing') }}</span>
        </div>

        <div v-else class="dropzone-content">
          <div class="upload-icon-bubble">
            <svg class="upload-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="dropzone-text-group">
            <span class="dropzone-title">{{ t('upload.dropTitle') }}</span>
            <span class="dropzone-meta">{{ t('upload.dropMeta') }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Direct URL fallback mode -->
    <div v-else class="url-mode-container">
      <div class="url-input-group">
        <input
          v-model="manualUrl"
          @input="applyManualUrl"
          placeholder="https://images.unsplash.com/..."
          class="url-input"
        />
        <button type="button" @click="applyManualUrl" class="url-apply-btn">
          {{ t('upload.apply') }}
        </button>
      </div>
      <div v-if="manualUrl" class="url-mini-preview">
        <img :src="manualUrl" alt="URL Preview" class="url-thumb" @error="uploadError = t('upload.invalidUrl')" />
        <span class="url-preview-label">{{ t('upload.preview') }}</span>
      </div>
    </div>

    <!-- Error message if any -->
    <p v-if="uploadError" class="upload-error-msg">
      ⚠️ {{ uploadError }}
    </p>
  </div>
</template>

<style scoped>
.image-uploader-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.uploader-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.uploader-label {
  display: block;
  font-size: 8px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.mode-pills {
  display: flex;
  align-items: center;
  background: rgba(229, 224, 216, 0.4);
  padding: 2px;
  border-radius: 9999px;
  border: 1px solid rgba(229, 224, 216, 0.6);
}

.mode-btn {
  font-size: 9px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-btn.active {
  background: #ffffff;
  color: #F5A623;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  font-weight: 800;
}

/* Dropzone Box */
.dropzone-box {
  border: 2px dashed #E5E0D8;
  border-radius: 20px;
  background: rgba(255, 248, 237, 0.25);
  padding: 1.25rem 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dropzone-box:hover {
  border-color: #F5A623;
  background: rgba(245, 166, 35, 0.04);
}

.dropzone-box.is-dragging {
  border-color: #F5A623;
  background: rgba(245, 166, 35, 0.12);
  transform: scale(1.01);
}

.dropzone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.upload-icon-bubble {
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  background: #ffffff;
  border: 1px solid rgba(245, 166, 35, 0.25);
  color: #F5A623;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(245, 166, 35, 0.1);
}

.upload-icon-svg {
  width: 20px;
  height: 20px;
}

.dropzone-text-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropzone-title {
  font-size: 11px;
  font-weight: 700;
  color: #1e293b;
}

.dropzone-meta {
  font-size: 9px;
  color: #94a3b8;
}

/* Uploading State */
.uploading-spinner-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
}

.upload-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(245, 166, 35, 0.2);
  border-top-color: #F5A623;
  border-radius: 9999px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.upload-text {
  font-size: 11px;
  font-weight: 700;
  color: #F5A623;
}

/* Preview Card */
.preview-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: #ffffff;
  border: 1px solid #E5E0D8;
  border-radius: 20px;
  padding: 0.75rem;
}

.preview-card.circle-mode {
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
}

.preview-media {
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.banner-rect {
  width: 120px;
  height: 70px;
  border-radius: 12px;
}

.avatar-circle {
  width: 90px;
  height: 90px;
  border-radius: 9999px;
  border: 3px solid #F5A623;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  opacity: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: opacity 0.2s ease;
}

.preview-media:hover .preview-overlay {
  opacity: 1;
}

.action-btn {
  font-size: 8px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: transform 0.1s ease;
}
.action-btn:active {
  transform: scale(0.95);
}

.change-btn {
  background: #F5A623;
  color: #0f172a;
}

.remove-btn {
  background: #f43f5e;
  color: #ffffff;
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.preview-success-badge {
  font-size: 9px;
  font-weight: 900;
  color: #10b981;
  text-transform: uppercase;
}

.preview-url-text {
  font-size: 9px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: monospace;
}

/* URL Mode */
.url-mode-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.url-input-group {
  display: flex;
  gap: 0.5rem;
}

.url-input {
  flex: 1;
  background-color: rgba(245, 242, 237, 0.45);
  border: 1.5px solid #E5E0D8;
  border-radius: 14px;
  padding: 8px 14px;
  color: inherit;
  font-size: 0.75rem;
  outline: none;
}
.url-input:focus {
  border-color: #F5A623;
}

.url-apply-btn {
  border-radius: 14px;
  background: #F5A623;
  color: #0f172a;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 0 14px;
  border: none;
  cursor: pointer;
}

.url-mini-preview {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 6px 10px;
  background: rgba(255, 248, 237, 0.3);
  border-radius: 10px;
  border: 1px dashed #E5E0D8;
}

.url-thumb {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  object-fit: cover;
}

.url-preview-label {
  font-size: 9px;
  color: #64748b;
  font-weight: 600;
}

/* Error message */
.upload-error-msg {
  font-size: 10px;
  color: #e11d48;
  font-weight: 600;
  margin-top: 2px;
}
</style>
