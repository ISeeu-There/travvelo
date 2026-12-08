<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { gsap } from 'gsap';
import { useI18n } from '../i18n';
import { getProgramReservationCount, type RandonneeProgram } from '../store';
import ReservationModal from './ReservationModal.vue';

const { t, locale } = useI18n();

const props = defineProps<{
  activeCard: {
    type: 'team' | 'program' | 'destination' | 'service';
    data: any;
    rect: DOMRect | null;
  } | null;
}>();

const emit = defineEmits(['close']);

const modalOpen = ref(false);
const modalEl = ref<HTMLElement | null>(null);
const contentEl = ref<HTMLElement | null>(null);
const backdropEl = ref<HTMLElement | null>(null);
const reservationTarget = ref<RandonneeProgram | null>(null);

const getLocField = (data: any, field: string) => {
  if (!data) return '';
  if (locale.value === 'ar') return data[`${field}Ar`] || data[field] || '';
  if (locale.value === 'fr') return data[`${field}Fr`] || data[field] || '';
  return data[field] || '';
};

watch(() => props.activeCard, async (newVal) => {
  if (newVal) {
    modalOpen.value = true;
    await nextTick();

    if (newVal.rect && modalEl.value && backdropEl.value) {
      const fromRect = newVal.rect;

      gsap.set(modalEl.value, {
        x: fromRect.left,
        y: fromRect.top,
        width: fromRect.width,
        height: fromRect.height,
        borderRadius: '24px',
        opacity: 0,
        scale: 0.95,
        transformOrigin: 'top left'
      });

      gsap.set(backdropEl.value, { opacity: 0 });
      if (contentEl.value) {
        gsap.set(contentEl.value.children, { opacity: 0, y: 20 });
      }

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.to(backdropEl.value, {
        opacity: 1,
        duration: 0.45
      });

      tl.to(modalEl.value, {
        x: 0,
        y: 0,
        width: '100%',
        height: '100%',
        borderRadius: '0px',
        scale: 1,
        opacity: 1,
        duration: 0.75,
        clearProps: 'transformOrigin'
      }, '<');

      if (contentEl.value) {
        tl.to(contentEl.value.children, {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 0.55
        }, '-=0.4');
      }
    }
  }
});

const closeModal = () => {
  if (props.activeCard && props.activeCard.rect && modalEl.value && backdropEl.value) {
    const toRect = props.activeCard.rect;

    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => {
        modalOpen.value = false;
        emit('close');
      }
    });

    if (contentEl.value) {
      tl.to(contentEl.value.children, {
        opacity: 0,
        y: 12,
        duration: 0.2,
        stagger: 0.02
      });
    }

    tl.to(modalEl.value, {
      x: toRect.left,
      y: toRect.top,
      width: toRect.width,
      height: toRect.height,
      borderRadius: '24px',
      scale: 0.95,
      opacity: 0,
      duration: 0.55
    }, '-=0.08');

    tl.to(backdropEl.value, {
      opacity: 0,
      duration: 0.35
    }, '<');
  } else {
    modalOpen.value = false;
    emit('close');
  }
};

const openReservationPopup = () => {
  if (props.activeCard?.type === 'program' && props.activeCard.data) {
    reservationTarget.value = props.activeCard.data as RandonneeProgram;
  }
};

const goToPrograms = () => {
  closeModal();
  setTimeout(() => {
    const el = document.getElementById('programs');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 400);
};
</script>

<template>
  <div v-if="modalOpen" class="expanded-modal-overlay">
    <div ref="backdropEl" class="expanded-modal-backdrop" @click="closeModal"></div>

    <div ref="modalEl" class="expanded-modal-container" :class="[`theme-${props.activeCard?.type}`]">
      <button class="modal-close-btn" @click="closeModal" aria-label="Close modal">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <div ref="contentEl" class="expanded-modal-scroll">

        <!-- ================================================================
             TEAM MEMBER EXPANDED MODAL (Phone & Email instead of 1-on-1 Form)
             ================================================================ -->
        <div v-if="props.activeCard?.type === 'team'" class="team-expanded-grid">
          <div class="team-col-left">
            <div class="large-team-img-wrap">
              <img :src="props.activeCard.data.image" :alt="props.activeCard.data.name" decoding="async" />
              <div class="img-overlay-glow"></div>
            </div>

            <div class="team-quick-stats">
              <h4 class="stat-header">{{ t('modal.achievements') }}</h4>
              <div class="team-stat-bar">
                <div class="stat-label">
                  <span>{{ t('modal.countriesVisited') }}</span>
                  <span class="stat-num">{{ props.activeCard.data.countriesVisited || 48 }}</span>
                </div>
                <div class="stat-track"><div class="stat-fill" style="width: 85%"></div></div>
              </div>
              <div class="team-stat-bar">
                <div class="stat-label">
                  <span>{{ t('modal.experience') }}</span>
                  <span class="stat-num">{{ props.activeCard.data.experienceYears || '6 Years' }}</span>
                </div>
                <div class="stat-track"><div class="stat-fill" style="width: 78%"></div></div>
              </div>
              <div class="team-stat-bar">
                <div class="stat-label">
                  <span>{{ t('modal.clientSatisfaction') }}</span>
                  <span class="stat-num">99.8%</span>
                </div>
                <div class="stat-track"><div class="stat-fill" style="width: 99%"></div></div>
              </div>
            </div>
          </div>

          <div class="team-col-right">
            <div class="team-header-info">
              <span class="badge">{{ t('modal.teamExpert') }}</span>
              <h2 class="team-main-name">{{ props.activeCard.data.name }}</h2>
              <p class="team-main-role">{{ getLocField(props.activeCard.data, 'role') }}</p>
            </div>

            <div class="team-main-bio">
              <h3>{{ t('modal.biography') }}</h3>
              <p>{{ getLocField(props.activeCard.data, 'bio') }}</p>

              <div class="team-meta-facts">
                <div class="meta-fact">
                  <strong>{{ t('modal.languages') }}</strong>
                  <span>{{ props.activeCard.data.languages || 'Arabic, French, English' }}</span>
                </div>
                <div class="meta-fact">
                  <strong>{{ t('modal.favDest') }}</strong>
                  <span>{{ props.activeCard.data.favDest }}</span>
                </div>
                <div class="meta-fact">
                  <strong>{{ t('modal.philosophy') }}</strong>
                  <span>"{{ t('modal.philosophyVal') }}"</span>
                </div>
              </div>
            </div>

            <!--
            Planifier une Consultation 1-sur-1 (Commented out per requirements)
            <div class="booking-scheduler">
              <h3>Planifier une Consultation 1-sur-1</h3>
              <form class="scheduler-form">...</form>
            </div>
            -->

            <!-- Direct Contact Details Card -->
            <div class="direct-contact-card">
              <div class="direct-contact-header">
                <span class="direct-contact-pill">📞 {{ t('modal.directContact') }}</span>
                <h3>{{ t('modal.directContact') }}</h3>
                <p class="direct-contact-desc">{{ t('modal.directContactDesc') }}</p>
              </div>

              <div class="contact-details-grid">
                <a
                  :href="`tel:${props.activeCard.data.phone || '+213 550 412 890'}`"
                  class="contact-detail-box"
                >
                  <div class="contact-detail-icon">📱</div>
                  <div class="contact-detail-meta">
                    <span class="contact-detail-label">{{ t('modal.phoneLabel') }}</span>
                    <strong class="contact-detail-value" dir="ltr">{{ props.activeCard.data.phone || '+213 550 412 890' }}</strong>
                  </div>
                  <span class="contact-detail-action">{{ t('modal.callNow') }} →</span>
                </a>

                <a
                  :href="`mailto:${props.activeCard.data.email || 'guides@trevvelo-rando.com'}`"
                  class="contact-detail-box"
                >
                  <div class="contact-detail-icon">✉️</div>
                  <div class="contact-detail-meta">
                    <span class="contact-detail-label">{{ t('modal.emailLabel') }}</span>
                    <strong class="contact-detail-value">{{ props.activeCard.data.email || 'guides@trevvelo-rando.com' }}</strong>
                  </div>
                  <span class="contact-detail-action">{{ t('modal.sendEmail') }} →</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================
             PROGRAM OFFER EXPANDED MODAL (Details First -> Reserve Popup CTA)
             ================================================================ -->
        <div v-if="props.activeCard?.type === 'program'" class="program-expanded-layout">
          <div class="program-hero" :style="{ backgroundImage: `url(${props.activeCard.data.image})` }">
            <div class="program-hero-overlay"></div>
            <div class="program-hero-text">
              <div class="program-hero-badges">
                <span class="program-hero-diff">{{ t('programs.difficulty.' + (props.activeCard.data.difficulty || 'Moderate')) }}</span>
                <span class="program-hero-reserved">🥾 {{ getProgramReservationCount(props.activeCard.data.id) }} {{ t('programs.reservedLabel') }}</span>
              </div>
              <h2 class="program-main-title">{{ getLocField(props.activeCard.data, 'name') }}</h2>
              <p class="program-tagline">📍 {{ getLocField(props.activeCard.data, 'location') }} · ⏱ {{ getLocField(props.activeCard.data, 'duration') }}</p>
            </div>
          </div>

          <div class="program-content-body">
            <div class="info-split-grid">
              <!-- Left Column: Offer Details, Specs & Timeline -->
              <div>
                <h3 class="program-section-heading">{{ t('modal.programOverview') }}</h3>
                <p class="program-long-desc">{{ getLocField(props.activeCard.data, 'tagline') }}</p>

                <div class="difficulty-meters">
                  <div class="diff-chip">
                    <strong>{{ t('modal.memoryDifficulty') }}:</strong>
                    <span>{{ t('programs.difficulty.' + (props.activeCard.data.difficulty || 'Moderate')) }}</span>
                  </div>
                  <div class="diff-chip">
                    <strong>{{ t('modal.memoryDuration') }}:</strong>
                    <span>{{ getLocField(props.activeCard.data, 'duration') }}</span>
                  </div>
                  <div class="diff-chip">
                    <strong>{{ t('modal.memoryElevation') }}:</strong>
                    <span>{{ props.activeCard.data.elevation || '1,800 m' }}</span>
                  </div>
                  <div class="diff-chip">
                    <strong>{{ t('modal.memoryDistance') }}:</strong>
                    <span>{{ props.activeCard.data.distanceKm || '12 km' }}</span>
                  </div>
                </div>

                <div v-if="props.activeCard.data.itinerary && props.activeCard.data.itinerary.length > 0" class="memory-itinerary-box program-itinerary-gap">
                  <h4>{{ t('modal.itineraryTitle') }}</h4>
                  <div class="memory-itinerary-list">
                    <div v-for="(step, idx) in props.activeCard.data.itinerary" :key="idx" class="memory-itinerary-item">
                      <span class="step-time-pill">{{ getLocField(step, 'day') }}</span>
                      <div>
                        <h5>{{ getLocField(step, 'title') }}</h5>
                        <p>{{ getLocField(step, 'desc') }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Column: Pricing Card + Reservation Button -->
              <div class="side-booking-pane">
                <div class="booking-pane-card">
                  <span class="pane-kicker">{{ t('modal.priceLabel') }}</span>
                  <div class="price-header">
                    <span class="price-val">{{ props.activeCard.data.priceVal || props.activeCard.data.price }}</span>
                    <span class="price-unit">{{ t('modal.perHiker') }}</span>
                  </div>

                  <h4 class="included-heading">{{ t('modal.includedTitle') }}</h4>
                  <ul class="included-list">
                    <li>✓ {{ t('modal.incGuide') }}</li>
                    <li>✓ {{ t('modal.incSafety') }}</li>
                    <li>✓ {{ t('modal.incBriefing') }}</li>
                    <li>✓ {{ t('modal.incPhotos') }}</li>
                  </ul>

                  <button type="button" class="cta-book-now" @click="openReservationPopup">
                    {{ t('modal.reserveSpotBtn') }} →
                  </button>
                  <p class="free-cancel-tag">{{ t('modal.freeConfirmNote') }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================
             TOP DESTINATION / MEMORIES EXPANDED MODAL (No Reservation Action)
             ================================================================ -->
        <div v-if="props.activeCard?.type === 'destination'" class="destination-expanded-wrapper">
          <div class="dest-showcase-split">
            <div class="dest-imagery-panel">
              <div class="dest-big-hero" :style="{ backgroundImage: `url(${props.activeCard.data.image})` }">
                <div class="hero-tint"></div>
                <div class="dest-hero-labels">
                  <span class="dest-continent-badge">📸 {{ t('modal.memoryBadge') }}</span>
                  <h2 class="dest-large-title">{{ getLocField(props.activeCard.data, 'name') }}</h2>
                  <p class="dest-hero-loc">📍 {{ getLocField(props.activeCard.data, 'location') }}</p>
                </div>
              </div>

              <div class="memory-gallery-note-card">
                <span class="note-icon">🏔️</span>
                <p>{{ t('modal.memoryGalleryNote') }}</p>
              </div>
            </div>

            <div class="dest-details-panel">
              <div class="memory-story-card">
                <span class="memory-story-badge">{{ t('modal.memoryStoryTitle') }}</span>
                <h3>{{ getLocField(props.activeCard.data, 'name') }}</h3>
                <p class="memory-story-text">{{ getLocField(props.activeCard.data, 'tagline') }}</p>
              </div>

              <div class="dest-widgets-grid">
                <div class="dest-widget-box">
                  <span class="widget-header">{{ t('modal.memoryDifficulty') }}</span>
                  <strong class="widget-stat">{{ t('programs.difficulty.' + (props.activeCard.data.difficulty || 'Moderate')) }}</strong>
                </div>
                <div class="dest-widget-box">
                  <span class="widget-header">{{ t('modal.memoryElevation') }}</span>
                  <strong class="widget-stat">{{ props.activeCard.data.elevation || '1,800 m' }}</strong>
                </div>
                <div class="dest-widget-box">
                  <span class="widget-header">{{ t('modal.memoryDistance') }}</span>
                  <strong class="widget-stat">{{ props.activeCard.data.distanceKm || '12 km' }}</strong>
                </div>
                <div class="dest-widget-box">
                  <span class="widget-header">{{ t('modal.memoryDuration') }}</span>
                  <strong class="widget-stat">{{ getLocField(props.activeCard.data, 'duration') }}</strong>
                </div>
              </div>

              <div v-if="props.activeCard.data.itinerary && props.activeCard.data.itinerary.length > 0" class="memory-itinerary-box">
                <h4>{{ t('modal.itineraryTitle') }}</h4>
                <div class="memory-itinerary-list">
                  <div v-for="(step, idx) in props.activeCard.data.itinerary" :key="idx" class="memory-itinerary-item">
                    <span class="step-time-pill">{{ getLocField(step, 'day') }}</span>
                    <div>
                      <h5>{{ getLocField(step, 'title') }}</h5>
                      <p>{{ getLocField(step, 'desc') }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================
             SERVICE EXPANDED MODAL (Only Randonnée)
             ================================================================ -->
        <div v-if="props.activeCard?.type === 'service'" class="service-expanded-layout">
          <div class="service-detail-header">
            <div class="service-emoji-badge">{{ props.activeCard.data.icon || '🥾' }}</div>
            <span class="service-focus-pill">{{ t('services.badge') }}</span>
            <h2 class="service-detail-title">{{ t('modal.randonneeModalTitle') }}</h2>
            <p class="service-detail-desc">{{ t('modal.randonneeModalDesc') }}</p>
          </div>

          <div class="rando-highlights-grid">
            <div class="rando-highlight-card">
              <span class="rh-icon">🧭</span>
              <h4>{{ t('modal.randonneePoint1Title') }}</h4>
              <p>{{ t('modal.randonneePoint1Desc') }}</p>
            </div>
            <div class="rando-highlight-card">
              <span class="rh-icon">⛰️</span>
              <h4>{{ t('modal.randonneePoint2Title') }}</h4>
              <p>{{ t('modal.randonneePoint2Desc') }}</p>
            </div>
            <div class="rando-highlight-card">
              <span class="rh-icon">⛺</span>
              <h4>{{ t('modal.randonneePoint3Title') }}</h4>
              <p>{{ t('modal.randonneePoint3Desc') }}</p>
            </div>
            <div class="rando-highlight-card">
              <span class="rh-icon">🤝</span>
              <h4>{{ t('modal.randonneePoint4Title') }}</h4>
              <p>{{ t('modal.randonneePoint4Desc') }}</p>
            </div>
          </div>

          <div class="rando-service-footer">
            <button type="button" @click="goToPrograms" class="rando-cta-btn">
              {{ t('modal.exploreProgramsBtn') }} →
            </button>
          </div>
        </div>

      </div>
    </div>

    <!-- Reservation Form Popup (Triggered from Reservation Button inside Offer Details) -->
    <ReservationModal :program="reservationTarget" @close="reservationTarget = null" />
  </div>
</template>

<style scoped>
.expanded-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.expanded-modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(10, 10, 10, 0.55);
  backdrop-filter: blur(14px);
}

.expanded-modal-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: var(--color-off-white);
  overflow: hidden;
  z-index: 1010;
  display: flex;
  flex-direction: column;
}

.expanded-modal-scroll {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 80px 40px 60px;
}

@media (max-width: 768px) {
  .expanded-modal-scroll {
    padding: 64px 20px 40px;
  }
}

.modal-close-btn {
  position: absolute;
  top: 24px;
  right: 24px;
  background: var(--color-dark);
  color: white;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), background 0.2s;
  z-index: 1020;
  cursor: pointer;
}

.modal-close-btn:hover {
  transform: rotate(90deg) scale(1.08);
  background: var(--color-primary);
  color: var(--color-dark);
}

/* TEAM MODAL */
.team-expanded-grid {
  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: 40px;
  max-width: 1100px;
  margin: 0 auto;
}

@media (max-width: 900px) {
  .team-expanded-grid {
    grid-template-columns: 1fr;
  }
}

.large-team-img-wrap {
  position: relative;
  width: 100%;
  height: 360px;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
}

.large-team-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-overlay-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.2), transparent);
}

.team-quick-stats {
  margin-top: 24px;
  background: #ffffff;
  border-radius: 24px;
  padding: 22px;
  border: 1px solid var(--color-border);
}

.stat-header {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 14px;
}

.team-stat-bar {
  margin-bottom: 12px;
}

.stat-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 4px;
  color: var(--color-text-light);
}

.stat-num {
  font-weight: 800;
  color: var(--color-dark);
}

.stat-track {
  width: 100%;
  height: 7px;
  background: #EBE6DF;
  border-radius: 9999px;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  background: linear-gradient(to right, #F5A623, #E8951A);
  border-radius: 9999px;
}

.team-header-info .badge {
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 5px 14px;
  border-radius: 9999px;
}

.team-main-name {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-size: 2.5rem;
  font-weight: 800;
  margin-top: 10px;
}

.team-main-role {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-primary-dark);
  margin-bottom: 20px;
}

.team-main-bio h3 {
  font-family: var(--font-sans);
  letter-spacing: -0.015em;
  font-weight: 800;
  font-size: 1.3rem;
  margin-bottom: 10px;
}

.team-main-bio p {
  line-height: 1.7;
  color: var(--color-text-light);
}

.team-meta-facts {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid var(--color-border);
  padding: 16px;
  border-radius: 20px;
}

.meta-fact {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.88rem;
}

/* Direct Contact Card replacing 1-on-1 scheduler */
.direct-contact-card {
  margin-top: 28px;
  background: #ffffff;
  padding: 24px;
  border-radius: 28px;
  border: 1px solid var(--color-border);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.04);
}

.direct-contact-pill {
  display: inline-block;
  background: rgba(245, 166, 35, 0.14);
  color: var(--color-primary-dark);
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 9999px;
  margin-bottom: 8px;
}

.direct-contact-header h3 {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-size: 1.45rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.direct-contact-desc {
  font-size: 0.85rem;
  color: var(--color-text-light);
  margin-bottom: 18px;
}

.contact-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 640px) {
  .contact-details-grid {
    grid-template-columns: 1fr;
  }
}

.contact-detail-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  border-radius: 22px;
  background: var(--color-off-white);
  border: 1.5px solid var(--color-border);
  text-decoration: none;
  color: inherit;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.contact-detail-box:hover {
  transform: translateY(-3px);
  border-color: var(--color-primary);
  box-shadow: 0 10px 24px rgba(245, 166, 35, 0.14);
}

.contact-detail-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(245, 166, 35, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

.contact-detail-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-detail-label {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
}

.contact-detail-value {
  font-size: 0.95rem;
  font-weight: 800;
  word-break: break-all;
}

.contact-detail-action {
  font-size: 11px;
  font-weight: 800;
  color: var(--color-primary-dark);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-top: auto;
}

/* PROGRAM OFFER DETAILS MODAL */
.program-expanded-layout {
  max-width: 1100px;
  margin: 0 auto;
}

.program-hero {
  height: 300px;
  border-radius: 28px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  padding: 28px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.14);
}

.program-hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.25) 65%, transparent 100%);
}

.program-hero-text {
  position: relative;
  z-index: 5;
  color: #ffffff;
}

.program-hero-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.program-hero-diff {
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 9999px;
}

.program-hero-reserved {
  background: rgba(16, 185, 129, 0.9);
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 12px;
  border-radius: 9999px;
}

.program-main-title {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 800;
  line-height: 1.15;
}

.program-tagline {
  font-size: 0.9rem;
  opacity: 0.88;
  margin-top: 6px;
}

.program-content-body {
  padding-top: 28px;
}

.info-split-grid {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 32px;
}

@media (max-width: 900px) {
  .info-split-grid {
    grid-template-columns: 1fr;
  }
}

.program-section-heading {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-size: 1.4rem;
  font-weight: 800;
  margin-bottom: 10px;
}

.program-long-desc {
  font-size: 0.95rem;
  line-height: 1.7;
  color: var(--color-text-light);
  margin-bottom: 18px;
}

.difficulty-meters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.diff-chip {
  background: #ffffff;
  border: 1px solid var(--color-border);
  padding: 8px 14px;
  border-radius: 9999px;
  font-size: 0.82rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.program-itinerary-gap {
  margin-top: 22px;
}

.side-booking-pane {
  position: sticky;
  top: 16px;
  align-self: start;
}

.booking-pane-card {
  background: #ffffff;
  border-radius: 28px;
  padding: 24px;
  border: 1px solid var(--color-border);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.05);
}

.pane-kicker {
  display: block;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  margin-bottom: 4px;
}

.price-header {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 18px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
}

.price-val {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-size: 2.1rem;
  font-weight: 800;
  color: var(--color-primary-dark);
}

.price-unit {
  font-size: 0.85rem;
  color: var(--color-text-light);
}

.included-heading {
  font-size: 0.82rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 10px;
}

.included-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 22px;
  font-size: 0.88rem;
  color: var(--color-text-light);
}

.cta-book-now {
  width: 100%;
  padding: 14px 20px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  box-shadow: 0 8px 22px rgba(245, 166, 35, 0.3);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.cta-book-now:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(245, 166, 35, 0.4);
}

.free-cancel-tag {
  text-align: center;
  font-size: 0.76rem;
  color: var(--color-text-muted);
  margin-top: 10px;
  line-height: 1.45;
}

/* MEMORIES / TOP DESTINATION MODAL */
.destination-expanded-wrapper {
  max-width: 1100px;
  margin: 0 auto;
}

.dest-showcase-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 36px;
}

@media (max-width: 900px) {
  .dest-showcase-split {
    grid-template-columns: 1fr;
  }
}

.dest-big-hero {
  height: 380px;
  border-radius: 28px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  padding: 28px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.14);
}

.hero-tint {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.15) 65%, transparent 100%);
}

.dest-hero-labels {
  position: relative;
  z-index: 5;
  color: white;
}

.dest-continent-badge {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  background: var(--color-primary);
  color: #1A1A1A;
  padding: 5px 12px;
  border-radius: 9999px;
}

.dest-large-title {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-size: 2.3rem;
  font-weight: 800;
  margin-top: 8px;
  line-height: 1.15;
}

.dest-hero-loc {
  font-size: 0.9rem;
  opacity: 0.88;
  margin-top: 4px;
}

.memory-gallery-note-card {
  margin-top: 18px;
  background: #ffffff;
  border: 1px solid var(--color-border);
  border-radius: 22px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.85rem;
  color: var(--color-text-light);
}

.note-icon {
  font-size: 1.4rem;
}

.memory-story-card {
  background: #ffffff;
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 20px;
}

.memory-story-badge {
  display: inline-block;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-primary-dark);
  margin-bottom: 6px;
}

.memory-story-card h3 {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.memory-story-text {
  font-size: 0.95rem;
  line-height: 1.7;
  color: var(--color-text-light);
}

.dest-widgets-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 20px;
}

.dest-widget-box {
  background: #ffffff;
  border: 1px solid var(--color-border);
  padding: 16px 18px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.widget-header {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
}

.widget-stat {
  font-family: var(--font-sans);
  letter-spacing: -0.015em;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--color-primary-dark);
}

.memory-itinerary-box {
  background: #ffffff;
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 22px;
}

.memory-itinerary-box h4 {
  font-family: var(--font-sans);
  letter-spacing: -0.015em;
  font-size: 1.2rem;
  font-weight: 800;
  margin-bottom: 14px;
}

.memory-itinerary-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.memory-itinerary-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.step-time-pill {
  background: rgba(245, 166, 35, 0.16);
  color: var(--color-primary-dark);
  font-size: 10px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 9999px;
  white-space: nowrap;
}

.memory-itinerary-item h5 {
  font-weight: 700;
  font-size: 0.9rem;
}

.memory-itinerary-item p {
  font-size: 0.82rem;
  color: var(--color-text-light);
  margin-top: 2px;
}

/* SERVICE MODAL (RANDONNEE ONLY) */
.service-expanded-layout {
  max-width: 900px;
  margin: 0 auto;
}

.service-detail-header {
  text-align: center;
  padding: 20px 0 32px;
}

.service-emoji-badge {
  font-size: 3.2rem;
  margin-bottom: 10px;
}

.service-focus-pill {
  display: inline-block;
  background: var(--color-primary);
  color: #1A1A1A;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 14px;
  border-radius: 9999px;
  margin-bottom: 10px;
}

.service-detail-title {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  font-size: 2.25rem;
  font-weight: 800;
  margin-bottom: 10px;
}

.service-detail-desc {
  max-width: 620px;
  margin: 0 auto;
  font-size: 0.95rem;
  line-height: 1.7;
  color: var(--color-text-light);
}

.rando-highlights-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

@media (max-width: 640px) {
  .rando-highlights-grid {
    grid-template-columns: 1fr;
  }
}

.rando-highlight-card {
  background: #ffffff;
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.rando-highlight-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.06);
}

.rh-icon {
  font-size: 1.75rem;
}

.rando-highlight-card h4 {
  font-family: var(--font-sans);
  letter-spacing: -0.015em;
  font-size: 1.15rem;
  font-weight: 800;
}

.rando-highlight-card p {
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--color-text-light);
}

.rando-service-footer {
  margin-top: 32px;
  display: flex;
  justify-content: center;
}

.rando-cta-btn {
  padding: 14px 32px;
  border-radius: 9999px;
  background: linear-gradient(to right, #F5A623, #E8951A);
  color: #1A1A1A;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  box-shadow: 0 10px 26px rgba(245, 166, 35, 0.3);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.rando-cta-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 30px rgba(245, 166, 35, 0.4);
}
</style>
