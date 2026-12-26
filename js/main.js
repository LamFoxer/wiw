import { renderHeader, initHeaderSearch } from './components/header.js'
import { renderFooter } from './components/footer.js'
import { loadArticles } from './articles.js'
import { initHome, initCatalog, initArticle } from './pages.js'

const header = document.querySelector('#site-header')
const footer = document.querySelector('#site-footer')
if (header) header.innerHTML = renderHeader()
if (footer) footer.innerHTML = renderFooter()

const page = document.body.dataset.page
try {
  const articles = await loadArticles()
  initHeaderSearch(articles.filter((article) => article.upcoming !== true))
  if (page === 'home') initHome(articles)
  if (page === 'articles') initCatalog(articles)
  if (page === 'article') initArticle(articles)
} catch (error) {
  console.error(error)
  const target = document.querySelector(
    '#latest-article, #featured-articles, #article-root'
  )
  if (target)
    target.innerHTML =
      '<p class="error-state">Не удалось загрузить материалы. Проверьте файлы в папке data.</p>'
}
