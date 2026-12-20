(() => {
  const $ = sel => document.querySelector(sel);
  const copy = {
    ru: {
      appearance:'Оформление', theme:'Тема', pendant:'Кулон', manga:'Манга', pixels:'Пиксели', accent:'Акцентный цвет', reset:'Сбросить',
      purple:'Фиолетовый', red:'Красный', pink:'Розовый', amber:'Янтарный', mint:'Мятный', blue:'Голубой', custom:'Свой цвет',
      music:'Музыка — Phonk Execution', any:'Все', dev:'Разработка', apps:'Сервисы', games:'Игры', filter:'Фильтр проектов',
      swing: 'Раскачать кулон', share: 'Поделиться', projects: 'Проекты', close: 'Закрыть',
      count: 'В подборке ' + portfolio.projects.length + ' из ' + portfolio.total + ' проектов.', all: 'Все проекты', copied: 'Ссылка скопирована', url: 'Ссылка на страницу'
    },
    en: {
      appearance:'Appearance', theme:'Theme', pendant:'Pendant', manga:'Manga', pixels:'Pixels', accent:'Accent color', reset:'Reset',
      purple:'Purple', red:'Red', pink:'Pink', amber:'Amber', mint:'Mint', blue:'Blue', custom:'Custom color',
      music:'Music — Phonk Execution', any:'All', dev:'Development', apps:'Services', games:'Games', filter:'Filter projects',
      swing: 'Swing the pendant', share: 'Share', projects: 'Projects', close: 'Close',
      count: 'Showing ' + portfolio.projects.length + ' of ' + portfolio.total + ' projects.', all: 'All projects', copied: 'Link copied', url: 'Page link'
    }
  };
  let lang = 'ru';
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'ru') lang = saved;
  } catch {}
  const works = $('.works');
  for (const project of portfolio.projects) {
    const a = document.createElement('a');
    a.href = project.url;
    a.dataset.group = project.group;
    a.id = project.id;
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = (project.icon ? '<img alt="" src="' + project.icon + '">' :
      '<svg class="fallback" aria-hidden="true"><use href="#icon-' + project.id + '"/></svg>') +
      '<strong></strong><p></p><svg class="ext" aria-hidden="true"><use href="#ext"/></svg>';
    a.querySelector('strong').textContent = project.name;
    if (project.lang) {
      const tag = document.createElement('small');
      tag.textContent = project.lang;
      a.querySelector('strong').append(tag);
    }
    works.append(a);
  }
  const filters = $('.filters');
  filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {filter} = button.dataset;
    for (const option of filters.children) option.setAttribute('aria-pressed', option === button);
    for (const link of works.children) {
      link.hidden = filter !== 'all' && link.dataset.group !== filter;
    }
  });
  function update() {
    document.title = lang === 'ru' ? 'emptyenemy — проекты и контакты' : 'emptyenemy — projects and contacts';
    document.documentElement.lang = lang;
    $('.bio').textContent = portfolio.bio[lang];
    $('.lang').setAttribute('aria-label',lang === 'ru' ? 'Switch to English' : 'Переключить на русский');
    document.querySelectorAll('[data-copy]').forEach(el => el.textContent = copy[lang][el.dataset.copy]);
    document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', copy[lang][el.dataset.label]));
    works.querySelectorAll('p').forEach((el,i) => el.textContent = portfolio.projects[i][lang]);
  }
  update();
  $('.lang').onclick = () => {
    lang = lang === 'ru' ? 'en' : 'ru';
    update();
    try { localStorage.setItem('lang', lang) } catch {}
  };
  const dialog = $('dialog');
  $('.reveal').onclick = () => {
    if (!$('#catalog').hidden) {
      $('#catalog').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      return;
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  $('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right) dialog.close();
  });
  let timer;
  $('.share').onclick = async () => {
    const url = 'https://emptyenemy.github.io/';
    if (navigator.share) {
      try { await navigator.share({ title:document.title, url }); return }
      catch (error) { if (error.name === 'AbortError') return }
    }
    try {
      await navigator.clipboard.writeText(url);
      const toast = $('.toast');
      toast.textContent = copy[lang].copied;
      toast.classList.add('visible');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('visible'),1900);
    } catch { window.prompt(copy[lang].url, url) }
  };
})();
