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

  function getParallaxEl() {
    let bg = document.getElementById('parallax-bg');
    if (!bg && document.body) {
      bg = document.createElement('div');
      bg.id = 'parallax-bg';
      bg.style.position = 'fixed';
      bg.style.top = '0';
      bg.style.left = '0';
      bg.style.right = '0';
      bg.style.height = '120vh';
      bg.style.zIndex = '0';
      bg.style.pointerEvents = 'none';
      bg.style.backgroundSize = 'cover';
      bg.style.backgroundPosition = 'center top';
      bg.style.backgroundRepeat = 'no-repeat';
      bg.style.willChange = 'transform';
      document.body.prepend(bg);
    }
    return bg;
  }

  function updateParallax() {
    const bg = getParallaxEl();
    if (!bg) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    bg.style.height = maxScroll > 0 ? '120vh' : '100vh';
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 1;
    bg.style.backgroundPosition = `center ${(progress * 85).toFixed(2)}%`;
    bg.style.transform = maxScroll > 0 ? `translate3d(0, -${(progress * 20).toFixed(2)}vh, 0)` : 'translate3d(0, 0, 0)';
  }

  function setBackground() {
    const bg = getParallaxEl();
    if (!bg) return;
    const isLight = document.documentElement.classList.contains(LIGHT_CLASS);
    const imgname = isLight ? 'images/bg-light.png' : 'images/bg.png';
    bg.style.backgroundImage = `url('${imgname}')`;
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
