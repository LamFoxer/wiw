export async function loadArticles() {
  const response = await fetch('./data/articles-list.json')
  if (!response.ok)
    throw new Error(`Не удалось загрузить список статей (${response.status})`)
  const list = await response.json()
  const paths = Array.isArray(list.articles) ? list.articles : []
  const results = await Promise.all(
    paths.map(async (path) => {
      const articleResponse = await fetch(path)
      if (!articleResponse.ok)
        throw new Error(
          `Не удалось загрузить ${path} (${articleResponse.status})`
        )
      return articleResponse.json()
    })
  )
  return results.sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function escapeHTML(value = '') {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[char])
  )
}

export function formatDate(value) {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
    .format(date)
    .replace('.', '')
}

export function renderCard(article, size = 'standard', clickable = true) {
  const tags = (article.tags || [])
    .map((tag) => `<span class="card-tag">${escapeHTML(tag)}</span>`)
    .join('')

  const cover = article.cover
    ? `<img src="${escapeHTML(article.cover)}" alt="${escapeHTML(
        article.coverAlt || ''
      )}" loading="lazy">`
    : `<div class="cover-art cover-art--${escapeHTML(
        article.coverTone || 'neutral'
      )}" aria-hidden="true"></div>`

  const content = `
    <div class="article-card__cover">${cover}</div>
    <h3 class="article-card__title">${escapeHTML(article.title)}</h3>
    <div class="article-card__meta">
      <div class="article-card__tags">${tags}</div>
      <time datetime="${escapeHTML(article.date)}">${escapeHTML(
    formatDate(article.date)
  )}</time>
    </div>`

  if (!clickable) {
    return `
      <article class="article-card article-card--${size} article-card--upcoming">
        ${content}
      </article>`
  }

  return `
    <a class="article-card article-card--${size}"
       href="./article.html?slug=${encodeURIComponent(article.slug)}">
      ${content}
    </a>`
}
