import { escapeHTML, formatDate, renderCard } from './articles.js'

export function initHome(articles) {
  const latestSlot = document.querySelector('#latest-article')
  const upcomingSlot = document.querySelector('#upcoming-articles')

  const published = articles.filter((article) => article.upcoming !== true)
  const latest = published[0]

  if (latestSlot && latest) {
    latestSlot.innerHTML = renderCard(latest, 'latest')
  }

  const upcoming = articles
    .filter((article) => article.upcoming === true)
    .sort((a, b) => (a.upcomingOrder ?? 999) - (b.upcomingOrder ?? 999))

  if (upcomingSlot) {
    upcomingSlot.innerHTML = upcoming
      .map((article) => renderCard(article, 'small', false))
      .join('')
  }
}

export function initCatalog(articles) {
  const categories = document.querySelector('#category-nav')
  const featured = document.querySelector('#featured-articles')
  const all = document.querySelector('#all-articles')
  const empty = document.querySelector('#empty-state')

  if (!categories || !featured || !all) return

  const publishedArticles = articles.filter(
    (article) => article.upcoming !== true
  )

  const categoryList = [
    'все',
    ...new Set(publishedArticles.flatMap((article) => article.tags || []))
  ]

  categories.innerHTML = categoryList
    .map(
      (item, index) =>
        `<button type="button" class="category-button${
          index === 0 ? ' is-active' : ''
        }" data-category="${escapeHTML(item)}" aria-pressed="${
          index === 0
        }">${escapeHTML(item)}</button>`
    )
    .join('')

  function draw(category = 'все') {
    const filtered =
      category === 'все'
        ? publishedArticles
        : publishedArticles.filter((article) =>
            (article.tags || []).includes(category)
          )

    const top = category === 'все' ? filtered.slice(0, 2) : []
    const rest = category === 'все' ? filtered.slice(2) : filtered

    featured.innerHTML = top
      .map((article) => renderCard(article, 'featured'))
      .join('')

    all.innerHTML = rest
      .map((article) => renderCard(article, 'standard'))
      .join('')

    empty.hidden = filtered.length > 0
  }

  categories.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-category]')
    if (!button) return

    categories.querySelectorAll('button').forEach((item) => {
      const active = item === button
      item.classList.toggle('is-active', active)
      item.setAttribute('aria-pressed', String(active))
    })

    draw(button.dataset.category)
  })

  draw()
}

export function initArticle(articles) {
  const root = document.querySelector('#article-root')
  if (!root) return
  const slug = new URLSearchParams(window.location.search).get('slug')
  const article = articles.find((item) => item.slug === slug)
  if (!article) {
    root.innerHTML = `<div class="not-found"><h1>Материал не найден</h1><p>Возможно, ссылка устарела или статья была перемещена.</p><a href="./articles.html">Вернуться к статьям</a></div>`
    return
  }

  document.title = `${article.title} — Визуальные заметки`
  const tags = (article.tags || [])
    .map((tag) => `<span class="card-tag">${escapeHTML(tag)}</span>`)
    .join('')
  const cover = article.cover
    ? `<img src="${escapeHTML(article.cover)}" alt="${escapeHTML(
        article.coverAlt || ''
      )}">`
    : `<div class="cover-art cover-art--${escapeHTML(
        article.coverTone || 'neutral'
      )}"></div>`

  root.innerHTML = `
    <header class="article-hero">
      <div class="article-hero__image">${cover}</div>
      <h1>${escapeHTML(article.title)}</h1>
    </header>
    <div class="article-meta-line">
      <div class="article-card__tags">${tags}</div>
      <time datetime="${escapeHTML(article.date)}">${escapeHTML(
    formatDate(article.date)
  )}</time>
    </div>
    <article class="article-body">${(article.blocks || [])
      .map(renderBlock)
      .join('')}</article>
    <nav class="article-back"><a href="./articles.html">← Все статьи</a></nav>`
}

function renderBlock(block) {
  if (!block || typeof block !== 'object') return ''
  switch (block.type) {
    case 'heading':
      return `<h2>${escapeHTML(block.text || '')}</h2>`
    case 'paragraph':
      return `<p>${escapeHTML(block.text || '')}</p>`
    case 'quote':
      return `<blockquote>${escapeHTML(block.text || '')}${
        block.author ? `<cite>${escapeHTML(block.author)}</cite>` : ''
      }</blockquote>`
    case 'image': {
      const src = safeUrl(block.src)
      if (!src) return ''
      return `<figure><img src="${escapeHTML(src)}" alt="${escapeHTML(
        block.alt || ''
      )}" loading="lazy">${
        block.caption
          ? `<figcaption>${escapeHTML(block.caption)}</figcaption>`
          : ''
      }</figure>`
    }
    case 'link': {
      const url = safeUrl(block.url)
      if (!url) return `<p>${escapeHTML(block.text || '')}</p>`
      return `<p><a href="${escapeHTML(
        url
      )}" target="_blank" rel="noopener noreferrer">${escapeHTML(
        block.text || url
      )}</a></p>`
    }
    case 'list':
      return `<ul>${(block.items || [])
        .map((item) => `<li>${escapeHTML(item)}</li>`)
        .join('')}</ul>`
    default:
      return ''
  }
}

function safeUrl(value = '') {
  try {
    const url = new URL(value, window.location.href)
    return ['http:', 'https:'].includes(url.protocol) ? value : ''
  } catch {
    return ''
  }
}
