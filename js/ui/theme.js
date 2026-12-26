/**
 * theme.js
 * Gestiona el modo claro y oscuro de Cashly reutilizando el módulo
 * centralizado de almacenamiento (storage.js).
 */

import { loadTheme, saveTheme } from '../services/storage.js';

const DARK_MODE_QUERY = '(prefers-color-scheme: dark)';

function getSystemTheme() {
  return window.matchMedia(DARK_MODE_QUERY).matches ? 'dark' : 'light';
}

function applyTheme(theme, toggleButton) {
  document.documentElement.dataset.theme = theme;

  if (!toggleButton) return;

  const isDark = theme === 'dark';
  toggleButton.setAttribute('aria-pressed', String(isDark));
  toggleButton.setAttribute(
    'aria-label',
    isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  );
}

/**
 * Inicializa el tema al cargar la aplicación:
 * 1. Si el usuario ya eligió un tema antes, respeta esa preferencia.
 * 2. Si no, usa el tema del sistema operativo.
 * 3. Si el sistema cambia de tema y el usuario no forzó uno manual, acompaña el cambio.
 */
export function initTheme() {
  const toggleButton = document.getElementById('theme-toggle');
  const initialTheme = loadTheme() ?? getSystemTheme();

  applyTheme(initialTheme, toggleButton);

  if (toggleButton) {
    toggleButton.addEventListener('click', () => {
      const currentTheme = document.documentElement.dataset.theme;
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

      applyTheme(nextTheme, toggleButton);
      saveTheme(nextTheme);
    });
  }

  const mediaQuery = window.matchMedia(DARK_MODE_QUERY);
  mediaQuery.addEventListener('change', (event) => {
    if (loadTheme()) return;
    applyTheme(event.matches ? 'dark' : 'light', toggleButton);
  });
}
