'use strict';

(() => {
  const header = document.querySelector('[data-header]');
  const article = document.querySelector('[data-article]');
  const progress = document.querySelector('[data-progress]');
  let ticking = false;

  const update = () => {
    ticking = false;

    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 2);
    }

    if (!progress || !article) return;

    const rect = article.getBoundingClientRect();
    const articleTop = rect.top + window.scrollY;
    const articleEnd = articleTop + rect.height - window.innerHeight;
    const span = Math.max(articleEnd - articleTop, 1);
    const amount = Math.min(1, Math.max(0, (window.scrollY - articleTop) / span));
    progress.style.transform = `scaleX(${amount})`;
  };

  const schedule = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  /* ------------------------------------------------------------------
     Math
     ------------------------------------------------------------------ */

  const normalizeTex = (value) => {
    let tex = String(value);
    // Forgive TeX pasted from chat or JSON, where every backslash is doubled.
    tex = tex.replace(/\\{2,}(?=[A-Za-z;,!{}()])/g, '\\');
    tex = tex.replace(/\\_/g, '_');
    // Stray escaped brackets inside math mode are drafts of [ and ].
    tex = tex.replaceAll(String.raw`\[`, '[');
    tex = tex.replaceAll(String.raw`\]`, ']');
    tex = tex.replaceAll(String.raw`\(`, '(');
    tex = tex.replaceAll(String.raw`\)`, ')');
    // \f is not a TeX command; in physics drafts it is almost always _f.
    tex = tex.replace(/\\f(?![A-Za-z])/g, '_f');
    tex = tex.replace(/D\\mu\b/g, 'D_\\mu');
    // Forgiving shorthand for subscripts.
    tex = tex.replaceAll(String.raw`\sum\{`, String.raw`\sum_{`);
    tex = tex.replaceAll(String.raw`}\{`, String.raw`}_{`);
    tex = tex.replace(/\^([A-Za-z0-9]+)\\\{/g, '^$1_{');
    return tex.trim();
  };

  const renderMath = () => {
    const nodes = document.querySelectorAll('.math');
    if (!nodes.length || !window.katex) return;

    for (const node of nodes) {
      if (node.dataset.rendered) continue;
      const tex = normalizeTex(node.textContent);
      if (!tex) continue;

      try {
        window.katex.render(tex, node, {
          displayMode: node.classList.contains('math--display'),
          throwOnError: true,
          strict: 'ignore',
          trust: false
        });
        node.dataset.rendered = 'true';
        node.classList.add('math--rendered');
      } catch (error) {
        node.classList.add('math--error');
        node.setAttribute('title', error.message || 'This equation could not be rendered.');
      }
    }
  };

  renderMath();

  /* ------------------------------------------------------------------
     Archive sort
     ------------------------------------------------------------------ */

  const sortToggle = document.querySelector('[data-sort-toggle]');
  const articleList = document.querySelector('[data-article-list]');

  if (sortToggle && articleList) {
    const sortLabel = sortToggle.querySelector('[data-sort-label]');
    const mode = sortToggle.dataset.sortMode === 'selected' ? 'selected' : 'newest';
    const labels = mode === 'selected'
      ? ['Selected order', 'Reverse order']
      : ['Newest first', 'Oldest first'];
    let reversed = false;

    sortToggle.addEventListener('click', () => {
      reversed = !reversed;
      const items = [...articleList.children];
      for (const item of items.reverse()) articleList.appendChild(item);
      if (sortLabel) sortLabel.textContent = reversed ? labels[1] : labels[0];
      sortToggle.dataset.reversed = String(reversed);
    });
  }

  /* ------------------------------------------------------------------
     Archive search
     ------------------------------------------------------------------ */

  const searchInput = document.querySelector('[data-search-input]');
  if (!searchInput) return;

  const searchItems = [...document.querySelectorAll('[data-article-item]')];
  const searchEmpty = document.querySelector('[data-search-empty]');
  const searchStatus = document.querySelector('[data-search-status]');
  const searchClear = document.querySelector('[data-search-clear]');
  const searchIndex = new Map();
  let searchLoaded = false;
  let searchPromise = null;

  const normalize = (value) =>
    String(value)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const loadSearchIndex = () => {
    if (searchPromise) return searchPromise;

    searchPromise = fetch('search.json', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        const entries = Array.isArray(data) ? data : [];
        for (const entry of entries) {
          if (entry && entry.slug) searchIndex.set(entry.slug, entry);
        }
        searchLoaded = true;
        return entries;
      })
      .catch(() => {
        searchLoaded = true;
        return [];
      });

    return searchPromise;
  };

  const applySearch = () => {
    const query = searchInput.value.trim();
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    let shown = 0;

    for (const item of searchItems) {
      const entry = searchIndex.get(item.dataset.slug);
      const haystack = normalize(
        entry
          ? [entry.title, entry.excerpt, entry.text, ...(entry.tags || [])].join(' ')
          : item.textContent || ''
      );
      const matches = tokens.every((token) => haystack.includes(token));
      item.hidden = !matches;
      if (matches) shown += 1;
    }

    if (searchEmpty) searchEmpty.hidden = tokens.length === 0 || shown > 0;
    if (searchStatus) {
      searchStatus.textContent = tokens.length === 0
        ? ''
        : shown === 0
          ? `No files match “${query}”`
          : `${shown} ${shown === 1 ? 'file' : 'files'} found`;
    }
    if (searchClear) searchClear.hidden = query.length === 0;
  };

  searchInput.addEventListener('focus', () => {
    if (!searchLoaded) loadSearchIndex().then(applySearch);
  });

  searchInput.addEventListener('input', () => {
    applySearch();
    if (!searchLoaded) loadSearchIndex().then(applySearch);
  });

  searchInput.addEventListener('search', applySearch);

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      applySearch();
      searchInput.focus();
    });
  }

  document.addEventListener('keydown', (event) => {
    const active = document.activeElement;
    const inField = active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);

    if (event.key === '/' && !inField && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
      return;
    }

    if (event.key === 'Escape' && active === searchInput) {
      if (searchInput.value) {
        searchInput.value = '';
        applySearch();
      } else {
        searchInput.blur();
      }
    }
  });

  applySearch();
})();
