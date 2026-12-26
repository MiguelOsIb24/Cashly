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

const localDateFormatter = new Intl.DateTimeFormat(CURRENCY_CONFIG.locale, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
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
 * Si recibe un timestamp en milisegundos (número o cadena numérica), también
 * lo convierte a fecha legible para nunca exponer valores numéricos crudos.
 */
export function formatDate(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      return shortDateFormatter.format(utcDate);
    }

    if (/^\d+$/.test(trimmed)) {
      const fromTimestamp = new Date(Number(trimmed));
      if (!Number.isNaN(fromTimestamp.getTime())) {
        return localDateFormatter.format(fromTimestamp);
      }
    }

    return '';
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const fromTimestamp = new Date(value);
    if (!Number.isNaN(fromTimestamp.getTime())) {
      return localDateFormatter.format(fromTimestamp);
    }
  }

  return '';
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
