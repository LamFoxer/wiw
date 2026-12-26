# Визуальные заметки — статический сайт

Сайт собран без фреймворков и сборщика. Используются HTML, CSS, JavaScript modules и JSON. Проект можно публиковать напрямую через GitHub Pages.

## Структура

- `index.html` — главная: последняя статья и подборка материалов.
- `articles.html` — каталог статей с фильтрацией по тегам.
- `about.html` — страница о проекте.
- `article.html?slug=frostpunk-2` — шаблон отдельной статьи.
- `stylesheet/styles.css` — вся адаптивная вёрстка.
- `js/main.js` — точка входа JavaScript.
- `js/components/` — шапка и подвал.
- `js/articles.js` — загрузка JSON и карточки.
- `js/pages.js` — логика страниц.
- `data/articles-list.json` — список JSON-файлов статей.
- `data/articles/` — отдельный JSON для каждого материала.
- `images/` — изображения материалов.
