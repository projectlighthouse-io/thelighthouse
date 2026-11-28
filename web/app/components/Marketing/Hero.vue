<script setup lang="ts">
import type { Book } from '@/types/Content'

/**
 * The home page's opening: the hand-lettered title, the two CTAs, the counts,
 * and the book reader beside them. The counts and the books are passed in —
 * they come from the same listings the bands below render, so they cannot
 * disagree.
 */
defineProps<{
  stats: { value: number, label: string }[]
  books: Book[]
}>()

const { getPro } = useGetPro()
</script>

<template>
  <div class="hero">
    <section class="text">
      <h1 class="title">fundamentals of software engineering&nbsp;;</h1>
      <p class="sub">
        handcrafted shelf of books on systems, networks, runtimes and more. build projects from scratch.
      </p>

      <div class="ctas">
        <UiButton variant="inverse" size="lg" cta="pro" flame @click="getPro">Get Pro</UiButton>
        <UiButton variant="ghost" size="lg" cta="free" to="/#shelf">Start Free</UiButton>
      </div>

      <dl class="stats">
        <div v-for="stat in stats" :key="stat.label">
          <dt class="lh-eyebrow">{{ stat.label }}</dt>
          <dd class="value lh-num">{{ stat.value.toLocaleString('en') }}</dd>
        </div>
      </dl>
    </section>

    <div class="figure">
      <MarketingBookReader :books="books" />
    </div>
  </div>
</template>

<style scoped>
.hero {
  max-width: 1220px;
  margin: 0 auto;
  padding: 72px var(--space-6) 96px;
  display: flex;
  flex-wrap: wrap;
  gap: 56px;
  align-items: center;
}

.text {
  flex: 1 1 420px;
  min-width: 0;
}

.title {
  margin: 0;
  font: 400 56px/62px var(--font-hero);
  letter-spacing: -0.01em;
  text-wrap: pretty;
}

.sub {
  margin: var(--space-6) 0 0;
  font: var(--text-body-sm);
  color: var(--ink-secondary);
  text-wrap: pretty;
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.stats {
  margin: 40px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.stats > div {
  display: flex;
  flex-direction: column-reverse;
  gap: 2px;
}

.value {
  margin: 0;
  font: var(--text-h2);
  letter-spacing: var(--tracking-h2);
}

.figure {
  flex: 1.35 1 540px;
  min-width: 0;
}

@media (max-width: 600px) {
  .hero { padding: 48px var(--space-4) 64px; }
  .title { font-size: 44px; line-height: 50px; }
}
</style>
