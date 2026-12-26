/**
 * formatters.js
 * Funciones puras para presentar montos en COP, fechas locales y porcentajes.
 */

import { CURRENCY_CONFIG } from '../config/constants.js';

const copFormatter = new Intl.NumberFormat(CURRENCY_CONFIG.locale, {
  style: 'currency',
  currency: CURRENCY_CONFIG.currency,
  minimumFractionDigits: CURRENCY_CONFIG.minimumFractionDigits,
  maximumFractionDigits: CURRENCY_CONFIG.maximumFractionDigits,
});

const shortDateFormatter = new Intl.DateTimeFormat(CURRENCY_CONFIG.locale, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formatea un valor numérico en pesos colombianos (COP).
 */
export function formatCOP(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return copFormatter.format(safeAmount);
}

/**
 * Formatea una fecha ISO (YYYY-MM-DD) sin desfase de zona horaria.
 * Al usar Date.UTC junto con timeZone: 'UTC', el día nunca se corre
 * aunque el navegador esté en Colombia (UTC-5).
 */
export function formatDate(isoDate) {
  if (typeof isoDate !== 'string') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return shortDateFormatter.format(utcDate);
}

/**
 * Devuelve la fecha local actual en formato YYYY-MM-DD para inputs type="date".
 */
export function getTodayISO() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formatea un porcentaje entero con espacio antes del símbolo (%).
 */
export function formatPercent(value) {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0;
  return `${safeValue} %`;
}
