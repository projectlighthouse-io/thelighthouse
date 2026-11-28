<script setup lang="ts">
/**
 * The footer every page closes on: a black band with hairline rails at its
 * edges. The lockup, one sentence and the one action on the left; the links
 * in three columns on the right; the legal line under a hairline; and the
 * dot-matrix wordmark, outlined, cut off by the bottom of the band.
 *
 * One layout at every width: the cells stack rather than a second footer
 * taking over on phones.
 */
interface FooterLink {
  to: string
  label: string
  external?: boolean
}

const columns: { heading: string, links: FooterLink[] }[] = [
  {
    heading: 'Read',
    links: [
      { to: '/books', label: 'books' },
      { to: '/projects', label: 'projects' },
      { to: '/blog', label: 'blog' },
      { to: '/connecting-the-dots', label: 'connecting the dots' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { to: '/changelog', label: 'changelog' },
      { to: '/support', label: 'support' },
      { to: '/terms', label: 'terms' },
      { to: '/privacy', label: 'privacy' },
    ],
  },
  {
    heading: 'Follow',
    links: [
      { to: 'https://github.com/projectlighthouse-io/thelighthouse', label: 'github', external: true },
      { to: 'https://www.linkedin.com/company/projectlighthouse-io', label: 'linkedin', external: true },
      { to: 'https://projectlighthouse.substack.com/', label: 'substack', external: true },
      { to: 'https://paperkites.app/', label: 'paperkites ↗', external: true },
    ],
  },
]

const { getPro } = useGetPro()

const { version, commit } = useRuntimeConfig().public
const build = [`v${version}`, commit].filter(Boolean).join(' · ')
const year = new Date().getFullYear()
</script>

<template>
  <footer class="foot">
    <div class="rails">
      <div class="top">
        <div class="brand">
          <NuxtLink to="/" class="lockup" aria-label="Project Lighthouse home">
            <UiLogo variant="mark-dark" :size="24" />
            <span class="lockup-name">projectlighthouse</span>
          </NuxtLink>
          <p class="line">handcrafted shelf of books on systems, networks, runtimes and more.</p>
          <UiButton variant="inverse" size="lg" cta="pro" flame @click="getPro">Get Pro</UiButton>
        </div>

        <nav class="cols" aria-label="Footer">
          <div v-for="col in columns" :key="col.heading" class="col">
            <h2 class="heading">{{ col.heading }}</h2>
            <template v-for="link in col.links" :key="link.to">
              <a
                v-if="link.external"
                :href="link.to"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
              >{{ link.label }}</a>
              <NuxtLink v-else :to="link.to" class="link">{{ link.label }}</NuxtLink>
            </template>
          </div>
        </nav>
      </div>

      <div class="legal">
        <span>© {{ year }} projectlighthouse</span>
        <span>{{ build }}</span>
      </div>

      <!-- Outlined, faint, cut off by the band's bottom edge. -->
      <div class="mark" aria-hidden="true">projectlighthouse</div>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  --foot-text: #d9dad6;
  --foot-muted: #8f928d;
  --foot-line: rgba(255, 255, 255, 0.09);
  --foot-inset: clamp(20px, 5vw, 72px);

  margin-top: 128px;
  background: #000;
  color: var(--foot-text);
  overflow: hidden;
}

/* The rails: the band's content column, a hairline down each side. */
.rails {
  width: min(76vw, 1280px);
  margin: 0 auto;
  border-inline: 1px solid var(--foot-line);
  overflow: hidden;
  container-type: inline-size;
}

.top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr);
  gap: 48px;
  padding: 72px var(--foot-inset) 48px;
}

/* brand cell */

.lockup {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: #fff;
  text-decoration: none;
  border-radius: 4px;
}

.lockup:hover { color: #fff; }

.lockup-name { font: var(--text-label-mono); }

.line {
  max-width: 36ch;
  margin: 16px 0 24px;
  font: var(--text-body-sm);
  color: var(--foot-muted);
}

/* link columns */

.cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px 20px;
}

.col { display: grid; align-content: start; }

.heading {
  margin: 0 0 10px;
  font: 500 12px/16px var(--font-sans);
  color: var(--foot-muted);
}

.link {
  justify-self: start;
  padding: 4px 0;
  font: 400 13px/20px var(--font-mono);
  color: var(--foot-text);
  text-decoration: none;
  border-radius: 4px;
  transition: color 120ms var(--ease-out);
}

.link:hover { color: #fff; }
.link:active { color: var(--foot-muted); }

/* legal */

.legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  padding: 18px var(--foot-inset);
  border-top: 1px solid var(--foot-line);
  font: 400 12px/16px var(--font-mono);
  color: var(--foot-muted);
}

/* the wordmark, bleeding off the bottom */

/* Lowercase mono, outlined in a hairline, sized to fill the rails: the font
   size is a share of the rails' width (`cqw`), so the 17 letters span it at
   any width. Whole, descenders included, with room below them. */
.mark {
  margin: 24px 0 0;
  padding-bottom: 0.12em;
  font: 400 9.6cqw/1.1 var(--font-mono);
  letter-spacing: -0.06em;
  text-align: center;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1px rgba(255, 255, 255, 0.2);
  user-select: none;
}

.lockup:focus-visible,
.link:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

@media (max-width: 900px) {
  .rails { width: min(100% - 32px, 1280px); }
  .top { grid-template-columns: minmax(0, 1fr); gap: 40px; }
}

/* Phones: rails at the screen edge, and the band runs on under the floating
   tab bar, so the room the layout keeps for it is black rather than a strip
   of page colour below the footer. */
@media (max-width: 720px) {
  .foot {
    margin-top: 72px;
    margin-bottom: calc(-96px - env(safe-area-inset-bottom));
    padding-bottom: calc(96px + env(safe-area-inset-bottom));
  }

  .rails { width: 100%; border-inline: 0; }
  .top { padding-top: 48px; padding-bottom: 32px; }
  .cols { gap: 28px 12px; }
  .link { padding: 8px 0; }
}

@media (prefers-reduced-motion: reduce) {
  .link { transition: none; }
}
</style>
