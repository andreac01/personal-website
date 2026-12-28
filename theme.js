(function () {
  const LIGHT_CLASS = 'light-mode';
  const STORAGE_KEY = 'theme';
  const THEME_ORDER = ['system', 'dark', 'light'];
  const THEME_ICONS = { system: '◐', dark: '☾', light: '☀' };
  const systemMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEME_ORDER.includes(saved) ? saved : 'system';
  }

  function isLightMode(mode) {
    return mode === 'light' || (mode === 'system' && !systemMedia.matches);
  }

  function applyThemeClass(mode) {
    document.documentElement.classList.toggle(LIGHT_CLASS, isLightMode(mode));
  }

  function updateToggleButton(mode) {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;
    toggleBtn.textContent = THEME_ICONS[mode] || '◐';
    toggleBtn.title = `Theme: ${mode}`;
  }

  function updateParallax() {
    const body = document.getElementById('main-body');
    if (!body) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 1;
    body.style.backgroundPosition = `center ${(progress * 80).toFixed(2)}%`;
  }

  function setBackground() {
    const body = document.getElementById('main-body');
    if (!body) return;
    const isLight = document.documentElement.classList.contains(LIGHT_CLASS);
    const imgname = isLight ? 'images/bg-light.png' : 'images/bg.png';
    body.style.backgroundImage = `url('${imgname}')`;
    body.style.backgroundSize = 'cover';
    body.style.backgroundRepeat = 'no-repeat';
    body.style.backgroundAttachment = 'fixed';
    updateParallax();
  }

  function applyTheme(mode, persist = true) {
    applyThemeClass(mode);
    updateToggleButton(mode);
    setBackground();
    if (persist) {
      localStorage.setItem(STORAGE_KEY, mode);
    }
  }

  // Apply theme class immediately before first paint to prevent flash of wrong theme
  let currentTheme = getSavedTheme();
  applyThemeClass(currentTheme);

  document.addEventListener('DOMContentLoaded', () => {
    currentTheme = getSavedTheme();
    applyTheme(currentTheme, false);

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        const next = THEME_ORDER[(THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length];
        currentTheme = next;
        applyTheme(currentTheme);
      };
    }
  });

  // React to OS/system theme changes when in 'system' mode
  systemMedia.addEventListener('change', () => {
    if (currentTheme === 'system') {
      applyTheme('system', false);
    }
  });

  // Sync theme across open tabs/pages
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      currentTheme = getSavedTheme();
      applyTheme(currentTheme, false);
    }
  });

  let parallaxTicking = false;
  window.addEventListener('scroll', () => {
    if (!parallaxTicking) {
      window.requestAnimationFrame(() => {
        updateParallax();
        parallaxTicking = false;
      });
      parallaxTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', setBackground);
})();
