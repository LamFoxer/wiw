const logo = `
  <img src=".images/logo.svg" alt="Логотип">
`

export function renderHeader() {
  return `
    <header class="site-header container">
      <a class="brand" href="./index.html" aria-label="На главную">${logo}</a>
      <nav class="main-nav" aria-label="Основная навигация">
        <a href="./articles.html" data-nav="articles">статьи</a>
        <a href="./about.html" data-nav="about">о нас</a>
        <button class="search-toggle" type="button" aria-expanded="false" aria-controls="search-panel">поиск</button>
      </nav>
      <section class="search-panel" id="search-panel" hidden>
        <label class="visually-hidden" for="site-search">Поиск по материалам</label>
        <input id="site-search" type="search" placeholder="Найти материал…" autocomplete="off">
        <div class="search-results" id="search-results" aria-live="polite"></div>
      </section>
    </header>`
}

export function initHeaderSearch(articles) {
  const button = document.querySelector('.search-toggle')
  const panel = document.querySelector('#search-panel')
  const input = document.querySelector('#site-search')
  const results = document.querySelector('#search-results')
  if (!button || !panel || !input || !results) return

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!isOpen))
    panel.hidden = isOpen
    if (!isOpen) input.focus()
  })

  input.addEventListener('input', () => {
    const query = input.value.trim().toLocaleLowerCase('ru')
    if (!query) {
      results.innerHTML =
        '<p class="search-hint">Начните вводить название или тему.</p>'
      return
    }
    const matched = articles
      .filter((article) => {
        const haystack = [
          article.title,
          ...(article.tags || []),
          article.category || ''
        ]
          .join(' ')
          .toLocaleLowerCase('ru')
        return haystack.includes(query)
      })
      .slice(0, 6)
    results.innerHTML = matched.length
      ? matched
          .map(
            (article) =>
              `<a class="search-result" href="./article.html?slug=${encodeURIComponent(
                article.slug
              )}">${escapeHTML(article.title)}</a>`
          )
          .join('')
      : '<p class="search-hint">Ничего не найдено.</p>'
  })
}

function escapeHTML(value = '') {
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
