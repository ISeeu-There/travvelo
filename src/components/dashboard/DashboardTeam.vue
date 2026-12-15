<script setup lang="ts">
import { ref } from 'vue';
import { store, addTeamMember, updateTeamMember, deleteTeamMember, type TeamMember } from '../../store';
import { createGuideAvatarSvg } from '../../utils/imageOptimizer';
import { useI18n } from '../../i18n';
import ImageUpload from '../common/ImageUpload.vue';
import ConfirmDeleteModal from '../common/ConfirmDeleteModal.vue';

const { t, locale } = useI18n();

const getLocRole = (m: TeamMember) => {
  if (locale.value === 'ar') return m.roleAr || m.role;
  if (locale.value === 'fr') return m.roleFr || m.role;
  return m.role;
};

const getLocBio = (m: TeamMember) => {
  if (locale.value === 'ar') return m.bioAr || m.bio;
  if (locale.value === 'fr') return m.bioFr || m.bio;
  return m.bio;
};

const showTeamForm = ref(false);
const editingMemberId = ref<string | null>(null);
const pendingDeleteMember = ref<TeamMember | null>(null);
const isDeletingMember = ref(false);

const createEmptyForm = () => ({
  name: '',
  role: '',
  roleFr: '',
  roleAr: '',
  phone: '+213 550 000 000',
  email: 'guide@trevvelo-rando.com',
  image: '',
  bio: '',
  bioFr: '',
  bioAr: '',
  languages: 'Arabic, French, English',
  experienceYears: '5 Years',
  countriesVisited: 45,
  favDest: 'Djurdjura, Kabylie'
});

const form = ref(createEmptyForm());

const openAddForm = () => {
  if (showTeamForm.value && !editingMemberId.value) {
    showTeamForm.value = false;
    return;
  }
  editingMemberId.value = null;
  form.value = createEmptyForm();
  showTeamForm.value = true;
};

const openEditForm = (member: TeamMember) => {
  editingMemberId.value = member.id;
  form.value = {
    name: member.name,
    role: member.role,
    roleFr: member.roleFr || member.role,
    roleAr: member.roleAr || '',
    phone: member.phone || '',
    email: member.email || '',
    image: member.image || '',
    bio: member.bio || '',
    bioFr: member.bioFr || member.bio || '',
    bioAr: member.bioAr || '',
    languages: member.languages || '',
    experienceYears: member.experienceYears || '5 Years',
    countriesVisited: member.countriesVisited || 0,
    favDest: member.favDest || ''
  };
  showTeamForm.value = true;
};

const closeForm = () => {
  showTeamForm.value = false;
  editingMemberId.value = null;
  form.value = createEmptyForm();
};

const submitTeam = async () => {
  if (!form.value.name.trim() || !form.value.role.trim()) return;

  const payload = {
    name: form.value.name.trim(),
    role: form.value.role.trim(),
    roleFr: form.value.roleFr.trim() || form.value.role.trim(),
    roleAr: form.value.roleAr.trim() || form.value.role.trim(),
    phone: form.value.phone.trim() || '+213 550 000 000',
    email: form.value.email.trim() || 'guides@trevvelo-rando.com',
    image: form.value.image || createGuideAvatarSvg(form.value.name.trim()),
    bio: form.value.bio.trim(),
    bioFr: form.value.bioFr.trim() || form.value.bio.trim(),
    bioAr: form.value.bioAr.trim() || form.value.bio.trim(),
    languages: form.value.languages.trim(),
    experienceYears: form.value.experienceYears.trim(),
    countriesVisited: Number(form.value.countriesVisited) || 0,
    favDest: form.value.favDest.trim()
  };

  if (editingMemberId.value) {
    await updateTeamMember(editingMemberId.value, payload);
  } else {
    await addTeamMember(payload);
  }

  closeForm();
};

const requestDeleteMember = (member: TeamMember) => {
  pendingDeleteMember.value = member;
};

const confirmDeleteMember = async () => {
  if (!pendingDeleteMember.value) return;
  isDeletingMember.value = true;
  try {
    await deleteTeamMember(pendingDeleteMember.value.id);
    pendingDeleteMember.value = null;
  } finally {
    isDeletingMember.value = false;
  }
};
</script>

<template>
  <div class="tm-page animate-fade-in">
    <div class="tm-header">
      <div>
        <h2 class="tm-title">{{ t('dashboard.team.title') }}</h2>
        <p class="tm-subtitle">{{ t('dashboard.team.subtitle') }}</p>
      </div>
      <button type="button" @click="openAddForm" class="tm-btn-primary">
        <span>{{ showTeamForm && !editingMemberId ? `✕ ${t('common.closeForm')}` : t('dashboard.team.addBtn') }}</span>
      </button>
    </div>

    <!-- Add / Edit Member Form -->
    <div v-if="showTeamForm" class="tm-form animate-slide-up">
      <h3 class="tm-form-title">
        {{ editingMemberId ? `${t('dashboard.team.editTitle')}: ${form.name}` : t('dashboard.team.addTitle') }}
      </h3>

      <div class="tm-form-grid">
        <div>
          <label class="tm-label">{{ t('dashboard.team.fullName') }}</label>
          <input v-model="form.name" placeholder="e.g. Amine K." class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.roleEn') }}</label>
          <input v-model="form.role" placeholder="Mountain Safety Lead" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.roleFr') }}</label>
          <input v-model="form.roleFr" placeholder="Responsable Sécurité Montagne" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.roleAr') }}</label>
          <input v-model="form.roleAr" placeholder="مسؤول السلامة الجبلية" class="premium-input tm-input tm-rtl" dir="rtl" />
        </div>

        <div>
          <label class="tm-label">{{ t('dashboard.team.phone') }}</label>
          <input v-model="form.phone" placeholder="+213 554 908 112" class="premium-input tm-input" dir="ltr" />
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.email') }}</label>
          <input v-model="form.email" type="email" placeholder="amine@trevvelo-rando.com" class="premium-input tm-input" />
        </div>

        <div>
          <label class="tm-label">{{ t('dashboard.team.languages') }}</label>
          <input v-model="form.languages" placeholder="Arabic, French, English" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.expTrail') }}</label>
          <div class="fi-form-subgrid">
            <input v-model="form.experienceYears" placeholder="8 Years" class="premium-input tm-input" />
            <input v-model="form.favDest" placeholder="Djurdjura Peak" class="premium-input tm-input" />
          </div>
        </div>

        <div>
          <label class="tm-label">{{ t('dashboard.team.summitsLed') }}</label>
          <input v-model.number="form.countriesVisited" type="number" min="0" class="premium-input tm-input" />
        </div>

        <div class="tm-span-2">
          <label class="tm-label">{{ t('dashboard.team.bioEn') }}</label>
          <textarea v-model="form.bio" placeholder="Short biography..." class="premium-input tm-textarea"></textarea>
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.bioFr') }}</label>
          <textarea v-model="form.bioFr" placeholder="Biographie courte en français..." class="premium-input tm-textarea"></textarea>
        </div>
        <div>
          <label class="tm-label">{{ t('dashboard.team.bioAr') }}</label>
          <textarea v-model="form.bioAr" placeholder="نبذة قصيرة بالعربية..." class="premium-input tm-textarea tm-rtl" dir="rtl"></textarea>
        </div>

        <div class="tm-span-2">
          <ImageUpload
            v-model="form.image"
            :label="t('dashboard.team.memberPhoto')"
            shape="circle"
            folder="avatars"
          />
        </div>
      </div>

      <div class="tm-form-actions">
        <button type="button" @click="closeForm" class="tm-btn-cancel">{{ t('common.cancel') }}</button>
        <button type="button" @click="submitTeam" class="tm-btn-submit">
          {{ editingMemberId ? t('common.saveChanges') : t('dashboard.team.saveMember') }}
        </button>
      </div>
    </div>

    <!-- Team Members Grid -->
    <div class="tm-list">
      <div v-for="member in store.teamMembers" :key="member.id" class="tm-card group">
        <div class="tm-card-top-bar">
          <div class="dash-inline-actions">
            <button type="button" @click="openEditForm(member)" class="dash-btn-edit-sm">
              ✏️ {{ t('common.edit') }}
            </button>
            <button type="button" @click="requestDeleteMember(member)" class="dash-btn-del-sm" :title="t('common.delete')">
              ✕
            </button>
          </div>
        </div>

        <div class="tm-avatar-section">
          <div class="tm-avatar-wrap">
            <img :src="member.image" :alt="member.name" loading="lazy" decoding="async" class="tm-avatar-img group-hover:scale-105" />
          </div>
          <div>
            <h3 class="tm-member-name">{{ member.name }}</h3>
            <span class="tm-member-role">{{ getLocRole(member) }}</span>
          </div>
          <p class="tm-member-bio">{{ getLocBio(member) }}</p>
        </div>

        <div class="tm-card-footer">
          <div class="tm-footer-row">
            <span>{{ t('dashboard.team.phoneShort') }}</span>
            <strong class="tm-footer-value" dir="ltr">{{ member.phone }}</strong>
          </div>
          <div class="tm-footer-row">
            <span>{{ t('dashboard.team.emailShort') }}</span>
            <strong class="tm-footer-value tm-truncate">{{ member.email }}</strong>
          </div>
          <div class="tm-footer-row">
            <span>{{ t('dashboard.team.experience') }}</span>
            <strong class="tm-footer-value">{{ member.experienceYears }}</strong>
          </div>
          <div class="tm-footer-row">
            <span>{{ t('dashboard.team.favTrail') }}</span>
            <strong class="tm-footer-value tm-footer-value--gold tm-truncate">{{ member.favDest }}</strong>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDeleteModal
      :open="pendingDeleteMember !== null"
      :title="t('dashboard.team.deleteTitle')"
      :item-name="pendingDeleteMember?.name"
      :message="t('dashboard.team.deleteMsg')"
      :is-deleting="isDeletingMember"
      @cancel="pendingDeleteMember = null"
      @confirm="confirmDeleteMember"
    />
  </div>
</template>

<style scoped>
@import './DashboardShared.css';

.tm-card-top-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.75rem;
}
</style>
