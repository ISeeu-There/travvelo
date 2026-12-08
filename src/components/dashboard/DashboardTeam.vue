<script setup lang="ts">
import { ref } from 'vue';
import { store, addTeamMember, deleteTeamMember } from '../../store';
import ImageUpload from '../common/ImageUpload.vue';

const showAddTeamForm = ref(false);

const newTeam = ref({
  name: '',
  role: '',
  roleAr: '',
  roleFr: '',
  image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  bio: '',
  bioAr: '',
  bioFr: '',
  languages: 'Arabic, French, English',
  experienceYears: '5 Years',
  countriesVisited: 12,
  favDest: 'Makkah'
});

const submitTeam = () => {
  if (!newTeam.value.name || !newTeam.value.role) return;
  addTeamMember({
    name: newTeam.value.name,
    role: newTeam.value.role,
    roleAr: newTeam.value.roleAr || newTeam.value.role,
    roleFr: newTeam.value.roleFr || newTeam.value.role,
    image: newTeam.value.image,
    bio: newTeam.value.bio,
    bioAr: newTeam.value.bioAr || newTeam.value.bio,
    bioFr: newTeam.value.bioFr || newTeam.value.bio,
    languages: newTeam.value.languages,
    experienceYears: newTeam.value.experienceYears,
    countriesVisited: Number(newTeam.value.countriesVisited),
    favDest: newTeam.value.favDest
  });
  newTeam.value = {
    name: '',
    role: '',
    roleAr: '',
    roleFr: '',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    bio: '',
    bioAr: '',
    bioFr: '',
    languages: 'Arabic, French, English',
    experienceYears: '5 Years',
    countriesVisited: 12,
    favDest: 'Makkah'
  };
  showAddTeamForm.value = false;
};
</script>

<template>
  <div class="tm-page animate-fade-in">
    <div class="tm-header">
      <div>
        <h2 class="tm-title">Spiritual Travel Guides</h2>
        <p class="tm-subtitle">Manage spiritual guides and cultural experts representing our crew.</p>
      </div>
      <button @click="showAddTeamForm = !showAddTeamForm" class="tm-btn-primary">
        <span>{{ showAddTeamForm ? '✕ Close Form' : '👥 Recruit Guide' }}</span>
      </button>
    </div>

    <!-- Form -->
    <div v-if="showAddTeamForm" class="tm-form animate-slide-up">
      <h3 class="tm-form-title">Register spiritual/cultural guide</h3>
      <div class="tm-form-grid">
        <div>
          <label class="tm-label">Full Name</label>
          <input v-model="newTeam.name" placeholder="Amine K." class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">Role (EN)</label>
          <input v-model="newTeam.role" placeholder="Senior Spiritual Guide" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">Role (AR)</label>
          <input v-model="newTeam.roleAr" placeholder="مرشد روحي أول" class="premium-input tm-input tm-rtl" dir="rtl" />
        </div>
        <div>
          <label class="tm-label">Spoken Languages</label>
          <input v-model="newTeam.languages" placeholder="Arabic, French, English" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">Experience (Years)</label>
          <input v-model="newTeam.experienceYears" placeholder="8 Years" class="premium-input tm-input" />
        </div>
        <div>
          <label class="tm-label">Favorite Destination</label>
          <input v-model="newTeam.favDest" placeholder="Makkah / Madinah" class="premium-input tm-input" />
        </div>
        <div class="tm-span-2">
          <label class="tm-label">Guide Bio (Short sentence)</label>
          <textarea v-model="newTeam.bio" class="premium-input tm-textarea"></textarea>
        </div>
        <div class="tm-span-2">
          <ImageUpload
            v-model="newTeam.image"
            label="Guide Avatar Photo"
            shape="circle"
            folder="avatars"
            placeholder="Drop guide photo here or browse"
          />
        </div>
      </div>
      <div class="tm-form-actions">
        <button @click="showAddTeamForm = false" class="tm-btn-cancel">Cancel</button>
        <button @click="submitTeam" class="tm-btn-submit">Recruit Guide</button>
      </div>
    </div>

    <!-- Team Guides cards -->
    <div class="tm-list">
      <div v-for="member in store.teamMembers" :key="member.id" class="tm-card group">
        <!-- Avatar block -->
        <div class="tm-avatar-section">
          <div class="tm-avatar-wrap">
            <img :src="member.image" :alt="member.name" class="tm-avatar-img group-hover:scale-105" />
          </div>
          <div>
            <h3 class="tm-member-name">{{ member.name }}</h3>
            <span class="tm-member-role">{{ member.role }}</span>
          </div>
          <p class="tm-member-bio">{{ member.bio }}</p>
        </div>

        <!-- Footer details -->
        <div class="tm-card-footer">
          <div class="tm-footer-row">
            <span>Experience</span>
            <strong class="tm-footer-value">{{ member.experienceYears }}</strong>
          </div>
          <div class="tm-footer-row">
            <span>Languages</span>
            <strong class="tm-footer-value tm-truncate">{{ member.languages }}</strong>
          </div>
          <div class="tm-footer-row">
            <span>Fav Destination</span>
            <strong class="tm-footer-value tm-footer-value--gold">{{ member.favDest }}</strong>
          </div>
        </div>

        <button @click="deleteTeamMember(member.id)" class="tm-delete-btn">✕</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import './DashboardShared.css';
</style>
