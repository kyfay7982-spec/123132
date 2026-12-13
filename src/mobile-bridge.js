(() => {
  const API_ORIGIN = 'https://afterhrs.ru';

  // Route relative /api/* calls to https://afterhrs.ru when running inside Capacitor iOS / local preview
  const isCapacitorOrLocal =
    location.protocol === 'capacitor:' ||
    location.protocol === 'file:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';

  if (isCapacitorOrLocal && typeof window.fetch === 'function') {
    const origFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        return origFetch(API_ORIGIN + input, init);
      }
      if (input instanceof Request && input.url.startsWith(location.origin + '/api/')) {
        const nextUrl = API_ORIGIN + input.url.slice(location.origin.length);
        return origFetch(new Request(nextUrl, input), init);
      }
      return origFetch(input, init);
    };
  }

  // Configure Capacitor native plugins when running inside iOS shell
  const cap = window.Capacitor;
  if (cap?.isNativePlatform?.()) {
    document.documentElement.classList.add('ios-native');
    const plugins = cap.Plugins || {};
    plugins.StatusBar?.setStyle?.({ style: 'DARK' }).catch?.(() => {});
    plugins.SplashScreen?.hide?.().catch?.(() => {});
  }

  // Inject iPhone Bottom Tab Bar once DOM is ready
  function mountTabBar() {
    if (document.querySelector('.ios-tabbar')) return;
    const nav = document.createElement('nav');
    nav.className = 'ios-tabbar';
    nav.setAttribute('aria-label', 'Навигация');

    const tabs = [
      {
        id: 'home',
        label: 'Главная',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 3 10.4V21h6v-6h6v6h6V10.4L12 3.2Z"/></svg>',
        onClick: () => {
          document.documentElement.classList.remove('ios-tab-library');
          document.querySelector('.home-btn')?.click();
          setActive('home');
        },
      },
      {
        id: 'search',
        label: 'Поиск',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
        onClick: () => {
          document.documentElement.classList.remove('ios-tab-library');
          const inp = document.querySelector('.search-box input');
          if (inp) {
            inp.focus();
            inp.click();
          }
          setActive('search');
        },
      },
      {
        id: 'library',
        label: 'Медиатека',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h2v14H4V6Zm4-2h2v16H8V4Zm4 4h8v12h-8V8Zm2 2v8h4v-8h-4Z"/></svg>',
        onClick: () => {
          const isOpen = document.documentElement.classList.toggle('ios-tab-library');
          setActive(isOpen ? 'library' : 'home');
        },
      },
      {
        id: 'queue',
        label: 'Плеер',
        icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z"/></svg>',
        onClick: () => {
          document.documentElement.classList.remove('ios-tab-library');
          const art = document.querySelector('.pb-art-wrap');
          if (art) art.click();
          else document.querySelector('.pb-right .icon-btn')?.click();
          setActive('queue');
        },
      },
    ];

    function setActive(id) {
      nav.querySelectorAll('.ios-tab').forEach((el) => {
        el.classList.toggle('active', el.dataset.tab === id);
      });
    }

    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ios-tab' + (t.id === 'home' ? ' active' : '');
      btn.dataset.tab = t.id;
      btn.innerHTML = `${t.icon}<span>${t.label}</span>`;
      btn.addEventListener('click', t.onClick);
      nav.appendChild(btn);
    }

    document.body.appendChild(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountTabBar);
  } else {
    mountTabBar();
  }
})();
