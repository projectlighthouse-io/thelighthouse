<script setup lang="ts">
import { faqs } from '@/data/Faqs'
import { manuscripts } from '@/data/Desk'
import { testimonials } from '@/data/Testimonials'
import type { Book, Project } from '@/types/Content'

useSeo({
  // Leads with the site's name already, so it is used as written.
  title: 'Project Lighthouse: fundamentals of software engineering',
  bare: true,
  description: 'Build your own Docker, HTTP server, DNS resolver and more from scratch. Interactive courses on Go, Rust, DSA, networking, and OS fundamentals. Hands-on projects validated on your own machine by an open-source CLI.',
})

useJsonLd('faq', {
  '@type': 'FAQPage',
  'mainEntity': faqs.map(f => ({
    '@type': 'Question',
    'name': f.question,
    'acceptedAnswer': { '@type': 'Answer', 'text': f.answer },
  })),
})

// The home page is white top to bottom, under the navbar too: the hero's glow
// is drawn over #fff, and the site's off-white page colour beside it shows as
// a band. Other pages keep theirs.
useHead({ htmlAttrs: { class: 'page-white' } })

// The same listing the books and projects pages render, so the home bands
// cannot drift from them — which they did, silently, for as long as each read
// its own copy. The books band read a hand-kept array and was two books and
// every track behind before this.
const { data: allBooks } = await useAsyncData('home-books', () =>
  $fetch<Book[]>('/_api/books'))

const books = computed<Book[]>(() => allBooks.value ?? [])

// After `books`, and that is load bearing. `useJsonLd` registers a
// `watchEffect` that runs the moment it is called, so a getter reading a
// `const` declared further down throws on that first run — the head entry is
// then never created, and unhead disposes an undefined entry when the page
// unmounts. The visible symptoms were an unmount error on every navigation
// away from the home page, and no shelf markup in the html at all.
useJsonLd('shelf', () => ({
  '@type': 'ItemList',
  'name': 'Books',
  'itemListElement': books.value.map((b, i) => ({
    '@type': 'ListItem',
    'position': i + 1,
    'url': `${SITE.url}/books/${b.slug}`,
    'name': b.title,
  })),
}))

const { data: allProjects } = await useAsyncData('home-projects', () =>
  $fetch<Project[]>('/_api/projects'))

const projects = computed<Project[]>(() => allProjects.value ?? [])

// Counted from the same listings the bands render, never typed in.
const stats = computed(() => [
  { value: books.value.length, label: 'books' },
  { value: books.value.reduce((n, book) => n + book.pages, 0), label: 'pages' },
  { value: projects.value.length, label: 'projects & challenges' },
])

// The Paperkites promo after the author's letter. Static, so the switch is
// here rather than in the environment: false hides it on the next build.
const showPaperkites = true
</script>

<template>
  <div class="home">
    <div class="glow">
      <MarketingHero :stats="stats" :books="books" />

      <section id="shelf" class="lh-text books">
        <div class="lh-head">
          <h2 class="lh-h2">Books</h2>
          <p class="lh-sub">Carefully crafted books to help you level up your skills</p>
        </div>
      </section>

      <div class="lh-shelf shelf">
        <BookGrid :books="books" fade />
      </div>
    </div>

    <MarketingBuildAndDrill :projects="projects" fade />

    <MarketingPricingFrame />

    <MarketingOnTheDesk :manuscripts="manuscripts" />

    <MarketingOnTheHorizon />

    <MarketingMailbox :letters="testimonials" />

    <MarketingFaqSection />

    <MarketingAuthorLetter />

    <MarketingPaperkites v-if="showPaperkites" />

    <MarketingClimate />

    <div class="lh-text lh-gap">
      <MarketingNewsletterSignup />
    </div>
  </div>
</template>

<style scoped>
/* One glow behind the hero and the shelf, starting below the navbar: strongest
   around the reader, then winding down the page — faint mid-hero, left behind
   the Books heading, right beside the cards, bottom left. On this wrapper
   rather than the whole page, because the layers are placed in percentages of
   the element's height, and the full home page is several times taller than
   the stretch they were drawn for. The home page's colour is white to match
   (`page-white`, set above), so the navbar and the sections below meet the
   glow without a seam. */
.glow {
  background:
    radial-gradient(ellipse 52% 24% at 68% 21%, rgba(196, 223, 210, 1) 0%, rgba(204, 227, 216, 0.85) 45%, rgba(215, 229, 222, 0) 80%),
    radial-gradient(ellipse 45% 16% at 40% 30%, rgba(215, 229, 222, 0.35), rgba(215, 229, 222, 0) 70%),
    radial-gradient(ellipse 60% 22% at 6% 48%, rgba(215, 229, 222, 0.7), rgba(215, 229, 222, 0) 70%),
    radial-gradient(ellipse 50% 18% at 92% 66%, rgba(215, 229, 222, 0.5), rgba(215, 229, 222, 0) 70%),
    radial-gradient(ellipse 70% 20% at 35% 96%, rgba(215, 229, 222, 0.6), rgba(215, 229, 222, 0) 72%),
    #fff;
}

.books { padding-top: 88px; }

.shelf { margin-top: var(--space-12); }
</style>
