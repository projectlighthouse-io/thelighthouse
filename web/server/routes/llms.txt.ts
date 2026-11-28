import type {
  ApiArticle,
  ApiBookDetail,
  ApiBookSummary,
  ApiPage,
  ApiProjectPage,
  ApiProjectSummary,
} from '#server/utils/Lighthouse'
import { fromApi } from '#server/utils/Lighthouse'

const SITE = 'https://projectlighthouse.io'

/**
 * https://llmstxt.org — the site as a short markdown map, for a model that
 * would rather read one file than crawl the html.
 *
 * Built per request from the api, like the sitemap and for the same reason:
 * books and projects change on SIGHUP without a build.
 *
 * Paid lessons are listed like any other, marked as a preview. The page behind
 * the link serves the free half to everyone; nothing here reveals the rest.
 */
function link(title: string, path: string, note?: string | null): string {
  return `- [${title}](${SITE}${path})${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'content-type', 'text/markdown; charset=utf-8')

  const out: string[] = [
    '# Project Lighthouse',
    '',
    '> Learn software engineering fundamentals by building: books on Go, Rust and systems, and projects where you build Docker, an HTTP server, a DNS resolver and more from scratch, validated by the `luxctl` CLI.',
    '',
    'Lessons marked "preview" show their opening to everyone; the rest needs a subscription or the book.',
    '',
  ]

  const books = await fromApi<ApiBookSummary[]>('/api/books')

  for (const summary of books) {
    const book = await fromApi<ApiBookDetail>(`/api/books/${summary.slug}`)

    out.push(`## ${book.title}`, '')
    if (book.description) out.push(book.description.replace(/\s+/g, ' ').trim(), '')
    out.push(link('About this book', `/books/${book.slug}`))

    for (const chapter of book.chapters) {
      for (const lesson of chapter.lessons) {
        const note = lesson.has_paid_part
          ? `(preview) ${lesson.description ?? ''}`
          : lesson.description
        out.push(link(lesson.title, `/books/${book.slug}/pages/${lesson.slug}`, note))
      }
    }
    out.push('')
  }

  const projects = await fromApi<ApiProjectSummary[]>('/api/projects')
  out.push('## Projects', '')

  for (const summary of projects) {
    const project = await fromApi<ApiProjectPage>(`/api/projects/${summary.slug}`)
    out.push(link(project.name, `/projects/${project.slug}`, project.headline ?? project.short_description))

    for (const task of project.tasks) {
      out.push(`  ${link(task.title, `/projects/${project.slug}/tasks/${task.slug}`)}`)
    }
  }
  out.push('')

  const articles = await fromApi<ApiPage<ApiArticle>>('/api/articles', { per_page: '1000' })
  if (articles.items.length) {
    out.push('## Blog', '')
    for (const article of articles.items) {
      out.push(link(article.title, `/blog/${article.slug}`, article.subtitle))
    }
    out.push('')
  }

  out.push(
    '## Optional',
    '',
    link('Pricing', '/pricing'),
    link('Syntax reference', '/syntax', 'Side-by-side syntax for the languages the books use'),
    link('Changelog', '/changelog'),
    link('Sitemap', '/sitemap.xml', 'Every public url'),
    '',
  )

  return out.join('\n')
})
