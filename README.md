# ОРБИТА — космический портал
Учебный финальный проект UX/UI, лабораторная работа №18, вариант 7.
 
## Запуск
```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```
В основе HTML, SCSS/BEM, Vite и TypeScript со strict. Hash-навигация не требует серверных маршрутов.
  
Главная — текущий выпуск NASA APOD (публичный DEMO_KEY), архив — шесть проверенных исторических записей и текущий ответ API, детальная — описание/источник, избранное — localStorage, настройки — анимации и архивный режим. При сетевой ошибке показывается локальный архив с явной пометкой; это не сегодняшний выпуск. Русские описания архивных записей — краткие пересказы официальных материалов. Для живого выпуска язык исходного NASA APOD сохраняется. Ключ DEMO_KEY не является частным ключом. При отказе загрузки изображения есть заглушка и ссылка на источник. Источник и авторство указаны в данных и интерфейсе; проект не связан с NASA официально.
 
## Ссылки
- GitHub: https://github.com/Rudolff07/orbita-nasa-apod
- [Figma: итоговые макеты](https://www.figma.com/design/658Y1EZPHTGWlhaWybkDCl?node-id=4-2) (публичный просмотр, без редактирования)
- **Работающий сайт (Vercel):** https://orbita-nasa-apod.vercel.app/

Проверка контраста через WebAIM: семь пар палитры соответствуют WCAG AA/AAA, минимум 7.20:1. Отчёт и снимки интерфейса в соседней папке «Материалы проверки».

## Проверка и демонстрация
- TypeScript strict и production build: успешно (Vite 7.3.8).
- Реальные тесты Chromium 131: 5 экранов на ширинах 1440, 768 и 390 px, поиск/фильтр/сортировка, избранное после перезагрузки, очистка с подтверждением, Escape, loading/error/retry. Архив содержит шесть проверенных NASA APOD записей; в среде проверки внешний API был недоступен.
- Lighthouse desktop: Performance 100, Accessibility 100, LCP 0.5 с; mobile: Performance 96, Accessibility 100, LCP 2.3 с. Проверяли готовый production build, включая его штатную обработку сетевой ошибки NASA API.
- [Главная (desktop)](docs/screenshots/home-desktop.png) · [архив](docs/screenshots/archive-desktop.png) · [главная (mobile)](docs/screenshots/home-mobile.png).
- [Lighthouse mobile](docs/screenshots/lighthouse-mobile.png) · [Lighthouse desktop](docs/screenshots/lighthouse-desktop.png).
- Полный набор скриншотов и первичные Lighthouse HTML/JSON находятся в папке «Материалы проверки» учебного комплекта.

### Повторение браузерных тестов
Установите Python Playwright, выполните `python -m playwright install chromium`, затем запустите `python scripts/check.py`. При использовании собственного Chromium укажите путь через переменную среды CHROMIUM.

## Источники изображений и условия использования
Локальные снимки NASA APOD использованы в учебном некоммерческом проекте; атрибуция и ссылки на оригинальные публикации сохранены в `src/data/archive.json` и на детальных страницах. Изображения уменьшены и конвертированы в WebP. Правила использования: [NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/), [JPL](https://www.jpl.nasa.gov/jpl-image-use-policy/), [ESA/Webb](https://esawebb.org/copyright/), [ESA/Hubble](https://esahubble.org/copyright/). Проект не является официальным продуктом NASA.
