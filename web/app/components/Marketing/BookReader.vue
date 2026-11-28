<script setup lang="ts">
import type { Book } from '@/types/Content'
import type { ReaderPage } from '@/data/Reader'
import { readerBooks, readerDefault } from '@/data/Reader'

/**
 * The hero's book reader: a tab per book, its chapters down the right, and
 * either the cover or one page from the hovered chapter on the left.
 *
 * Hovering or focusing a chapter shows its page; clicking pins it. Leaving the
 * card goes back to the pin, or to the cover when nothing is pinned. Changing
 * book clears both.
 *
 * Left alone, it moves to the next book every `CYCLE_MS`, round and round. It
 * waits while the pointer or keyboard focus is inside it, and stops for good
 * once somebody picks a tab or pins a chapter — they chose what to look at.
 * It never starts under reduced motion, or while the browser tab is hidden.
 *
 * The pages are `data/Reader.ts`. Cover, description and page count are the
 * shelf's own listing, so a book missing from it is left out of the tabs too.
 */
const props = defineProps<{
  books: Book[]
}>()

const tabs = computed(() => readerBooks
  .map(reader => ({ ...reader, book: props.books.find(b => b.slug === reader.slug) }))
  .filter((entry): entry is typeof entry & { book: Book } => Boolean(entry.book)))

const slug = ref(readerDefault)
const shown = ref<number | null>(null)
const pinned = ref<number | null>(null)

const current = computed(() => tabs.value.find(t => t.slug === slug.value) ?? tabs.value[0])
const page = computed<ReaderPage | null>(() =>
  shown.value === null ? null : current.value?.pages[shown.value] ?? null)

function pick(next: string): void {
  slug.value = next
  shown.value = null
  pinned.value = null
}

function pin(i: number): void {
  stopped.value = true
  pinned.value = i
  shown.value = i
}

/** A tab chosen by the reader, which ends the cycle. */
function choose(next: string): void {
  stopped.value = true
  pick(next)
}

const CYCLE_MS = 3000

/** Pointer or focus inside the reader: the cycle waits. */
const engaged = ref(false)
/** Somebody chose a book or a chapter: the cycle is over. */
const stopped = ref(false)

let cycle: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  cycle = setInterval(() => {
    if (engaged.value || stopped.value || document.hidden) return

    const count = tabs.value.length
    const at = tabs.value.findIndex(t => t.slug === current.value?.slug)
    const next = tabs.value[(at + 1) % count]
    if (next) pick(next.slug)
  }, CYCLE_MS)
})

onBeforeUnmount(() => clearInterval(cycle))

function focusLeaves(event: FocusEvent): void {
  const reader = event.currentTarget as HTMLElement
  if (!reader.contains(event.relatedTarget as Node | null)) engaged.value = false
}

function settle(): void {
  shown.value = pinned.value
}

/** Keyboard focus leaving the card counts as the mouse leaving it. */
function focusOut(event: FocusEvent): void {
  const card = event.currentTarget as HTMLElement
  if (!card.contains(event.relatedTarget as Node | null)) settle()
}

const tabRefs = ref<HTMLButtonElement[]>([])

/** Arrow keys move between tabs, as a tablist's should. */
function tabKey(event: KeyboardEvent, i: number): void {
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!step) return

  event.preventDefault()
  const count = tabs.value.length
  const next = tabs.value[(i + step + count) % count]
  if (!next) return

  choose(next.slug)
  tabRefs.value[(i + step + count) % count]?.focus()
}

/** `code` spans from the lesson's backticks; the rest stays plain text. */
function spans(text: string): { code: boolean, text: string }[] {
  return text.split('`').map((part, i) => ({ code: i % 2 === 1, text: part })).filter(s => s.text)
}

const number = (i: number): string => String(i + 1).padStart(2, '0')
</script>

<template>
  <div
    v-if="current"
    class="reader"
    @mouseenter="engaged = true"
    @mouseleave="engaged = false"
    @focusin="engaged = true"
    @focusout="focusLeaves"
  >
    <div
      id="reader-panel"
      role="tabpanel"
      class="card"
      :aria-labelledby="`reader-tab-${current.slug}`"
      @mouseleave="settle"
      @focusout="focusOut"
    >
      <div class="grid">
        <nav class="rail" aria-label="Chapters">
          <button
            v-for="(chapter, i) in current.pages"
            :key="chapter.lesson"
            type="button"
            class="chapter"
            :class="{ 'is-on': shown === i }"
            :aria-pressed="pinned === i"
            @mouseenter="shown = i"
            @focus="shown = i"
            @click="pin(i)"
          >
            <span class="chapter-n">{{ number(i) }}</span>
            <span>{{ chapter.chapter }}</span>
          </button>
        </nav>

        <article class="content">
          <div v-if="!page" :key="`${current.slug}-cover`" class="cover">
            <img
              :src="current.book.thumbnailUrl"
              :alt="`${current.book.title} cover`"
              width="640"
              height="360"
            >
            <div class="cover-body">
              <span class="pages lh-num">{{ current.book.pages }} pages</span>
              <span class="title">{{ current.book.title }}</span>
              <p class="desc">{{ current.book.description }}</p>
            </div>
          </div>

          <div v-else :key="`${current.slug}-${shown}`" class="page">
            <h3 class="heading">
              <template v-for="(s, k) in spans(page.heading)" :key="k">
                <code v-if="s.code">{{ s.text }}</code><template v-else>{{ s.text }}</template>
              </template>
            </h3>
            <p class="para">
              <template v-for="(s, k) in spans(page.paragraph)" :key="k">
                <code v-if="s.code">{{ s.text }}</code><template v-else>{{ s.text }}</template>
              </template>
            </p>

            <figure v-if="page.code" class="code">
              <figcaption class="code-label">{{ page.code.label }}</figcaption>
              <pre class="code-text" tabindex="0">{{ page.code.text }}</pre>
            </figure>

            <ol v-if="page.flow" class="flow" aria-label="Flow">
              <li v-for="(step, k) in page.flow" :key="step">
                <span class="chip">{{ step }}</span>
                <span v-if="k < page.flow.length - 1" class="arrow" aria-hidden="true">→</span>
              </li>
            </ol>
          </div>

          <!-- One link for both states, in the same corner: the book from its
               cover, the lesson from one of its pages. The fade is for a page,
               whose code can run under it; a cover ends with room to spare. -->
          <div class="foot" :class="{ 'foot--fade': page }">
            <NuxtLink
              :to="page ? `/books/${current.slug}/pages/${page.lesson}` : `/books/${current.slug}`"
              class="more"
            >
              Start reading →
            </NuxtLink>
          </div>
        </article>
      </div>
    </div>

    <!-- Under the card rather than over it, and after it in the markup too, so
         focus moves in the order the page reads. -->
    <div role="tablist" aria-label="Books" class="tabs">
      <button
        v-for="(tab, i) in tabs"
        :id="`reader-tab-${tab.slug}`"
        :key="tab.slug"
        ref="tabRefs"
        type="button"
        role="tab"
        class="tab"
        :aria-selected="tab.slug === current.slug"
        :tabindex="tab.slug === current.slug ? 0 : -1"
        aria-controls="reader-panel"
        :title="tab.book.title"
        @click="choose(tab.slug)"
        @keydown="tabKey($event, i)"
      >
        {{ tab.tab }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.reader {
  --reader-ink: #151515;
  --reader-mono: var(--font-reading-code);
}

/* tabs */

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 14px;
  padding-left: 4px;
}

.tab {
  padding: 6px 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  font: 400 13px/18px var(--reader-mono);
  color: #8a8d89;
  cursor: pointer;
  transition: color var(--duration) var(--ease-out), border-color var(--duration) var(--ease-out);
}

.tab:hover { color: var(--reader-ink); }
.tab:active { color: #000; }

.tab[aria-selected='true'] {
  color: var(--reader-ink);
  border-bottom-color: var(--reader-ink);
}

/* the card */

.card {
  background: #fff;
  border: 1px solid #e3e3df;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 30px 60px -40px rgba(0, 0, 0, 0.35);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 200px;
  height: 468px;
}

.rail {
  order: 2;
  padding: 10px 8px;
  overflow: auto;
  background: #fcfcfb;
}

/* The chapters sit in the middle of the rail and grow up and down from it as a
   book gains them. Auto margins rather than `justify-content: center`: once
   the list is taller than the card they collapse to nothing and it scrolls
   from the top, where centring would push the first chapters out of reach.
   Not on phones, where the rail is a row. */
@media (min-width: 641px) {
  .rail {
    display: flex;
    flex-direction: column;
  }

  .chapter:first-child { margin-top: auto; }
  .chapter:last-child { margin-bottom: auto; }
}

.chapter {
  display: flex;
  flex-direction: row-reverse;
  gap: 10px;
  width: 100%;
  margin-bottom: 2px;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  font: 400 13px/1.35 var(--font-sans);
  color: #55595a;
  text-align: right;
  cursor: pointer;
  transition: background-color var(--duration) var(--ease-out), color var(--duration) var(--ease-out);
}

.chapter:hover { background: #f4f4f1; color: var(--reader-ink); }
.chapter:active { background: #e8e8e4; }

.chapter.is-on {
  background: #efefec;
  color: var(--reader-ink);
}

.chapter-n {
  flex: none;
  padding-top: 2px;
  font: 400 11px/1 var(--reader-mono);
  color: #a3a6a2;
}

/* content */

.content {
  position: relative;
  overflow: hidden;
}

.cover {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* Capped at its desktop height: wider than that — the one-column layout
   between phone and desktop — and a 16:9 cover leaves the description no room
   in a card whose height is fixed. Contained, so the cover is never cropped. */
.cover img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 250px;
  aspect-ratio: 16 / 9;
  object-fit: contain;
  background: #fff;
}

.cover-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 18px 24px;
}

.pages { font: 400 14px/20px var(--font-sans); color: #6b6f6b; }

.title {
  font: 500 19px/26px var(--font-sans);
  letter-spacing: -0.01em;
  color: var(--reader-ink);
}

.desc {
  margin: 0;
  font: 400 15px/1.6 var(--font-sans);
  color: #55595a;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.more {
  font: 500 14px/20px var(--font-sans);
  color: var(--reader-ink);
  text-decoration: none;
  border-radius: 4px;
}

.more:hover { color: #000; text-decoration: underline; text-underline-offset: 3px; }
.more:active { color: #3f4341; }

.page {
  height: 100%;
  padding: 24px 26px 0;
}

.heading {
  margin: 0;
  font: 500 22px/1.25 var(--font-sans);
  letter-spacing: -0.02em;
  color: var(--reader-ink);
}

.para {
  margin: 12px 0 0;
  font: 400 15px/1.65 var(--font-sans);
  color: #3f4341;
}

.heading code,
.para code {
  font-family: var(--reader-mono);
  font-size: 0.88em;
}

.code {
  margin: 16px 0 0;
  border-radius: 10px;
  background: #0d1117;
  overflow: hidden;
}

.code-label {
  padding: 7px 14px;
  border-bottom: 1px solid #21262d;
  font: 400 11px/16px var(--reader-mono);
  color: #8b949e;
}

.code-text {
  margin: 0;
  padding: 12px 14px;
  font: 400 12px/1.65 var(--reader-mono);
  color: #c9d1d9;
  white-space: pre;
  overflow-x: auto;
}

.flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.flow li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chip {
  padding: 5px 10px;
  border: 1.5px solid var(--reader-ink);
  border-radius: 6px;
  font: 400 12px/16px var(--reader-mono);
  color: var(--reader-ink);
}

.arrow { color: #8a8d89; }

.foot {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: flex-end;
  padding: 40px 26px 16px;
  pointer-events: none;
}

.foot .more { pointer-events: auto; }

.foot--fade { background: linear-gradient(rgba(255, 255, 255, 0), #fff 55%); }

/* states shared by every control */

.tab:focus-visible,
.chapter:focus-visible,
.more:focus-visible,
.code-text:focus-visible {
  outline: 2px solid var(--reader-ink);
  outline-offset: 2px;
}

.tab:disabled,
.chapter:disabled {
  color: #a3a6a2;
  background: transparent;
  cursor: default;
}

/* phones: one column, chapters as a row of chips above the page */
@media (max-width: 640px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 440px;
    height: auto;
  }

  .rail {
    order: 0;
    display: flex;
    gap: 4px;
    padding: 8px;
    overflow-x: auto;
    border-bottom: 1px solid #ececea;
  }

  .chapter {
    flex: none;
    width: auto;
    margin: 0;
    align-items: center;
    white-space: nowrap;
  }

  .chapter-n { padding-top: 0; }
}

/* Each cover and page is keyed, so a new one mounts and fades in: opacity
   only, nothing slides. The card around it keeps its height throughout. */
.cover,
.page { animation: reader-fade 250ms var(--ease-out); }

@keyframes reader-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .tab,
  .chapter { transition-duration: 0.1s; }

  .cover,
  .page { animation: none; }
}
</style>
