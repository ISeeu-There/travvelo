<script setup lang="ts">
const socials = [
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    viewBox: '0 0 24 24'
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    viewBox: '0 0 24 24'
  },
  {
    name: 'TikTok',
    href: 'https://tiktok.com',
    viewBox: '0 0 24 24'
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com',
    viewBox: '0 0 24 24'
  }
];
</script>

<template>
  <section class="contact-simple" id="contact">
    <div class="contact-simple__inner">
      <!-- Clean Phone Pill -->
      <a href="tel:+213555123456" class="contact-phone-pill" dir="ltr">
        <span class="contact-phone-badge" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
        </span>
        <span class="contact-phone-number">+213 555 123 456</span>
      </a>

      <!-- Crisp Vector Social Media Logos -->
      <div class="contact-socials-row">
        <a
          v-for="s in socials"
          :key="s.name"
          :href="s.href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="s.name"
          :title="s.name"
          class="contact-social-circle"
        >
          <!-- Instagram -->
          <svg v-if="s.name === 'Instagram'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
          </svg>
          <!-- Facebook -->
          <svg v-else-if="s.name === 'Facebook'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
          </svg>
          <!-- TikTok -->
          <svg v-else-if="s.name === 'TikTok'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
          </svg>
          <!-- YouTube -->
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
          </svg>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-simple {
  height: 100%;
  width: 100%;
  padding: 16px 18px;
  background: var(--color-bg-card);
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-simple__inner {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.contact-phone-pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px 10px 10px;
  border-radius: 9999px;
  background: var(--color-white);
  border: 1.5px solid var(--color-border);
  text-decoration: none;
  color: var(--color-dark);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.04);
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.contact-phone-pill:hover {
  transform: translateY(-2px);
  border-color: var(--color-primary);
  box-shadow: 0 10px 24px rgba(245, 166, 35, 0.16);
}

.contact-phone-badge {
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #F5A623, #E8951A);
  color: #1A1A1A;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.contact-phone-number {
  font-family: var(--font-sans);
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}

.contact-socials-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.contact-social-circle {
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  background: var(--color-dark);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.2s ease, color 0.2s ease;
}

.contact-social-circle:hover {
  transform: translateY(-3px) scale(1.08);
  background: var(--color-primary);
  color: #1A1A1A;
}
</style>
