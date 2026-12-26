/**
 * constants.js
 * Única fuente de verdad para constantes de configuración y dominio en Cashly.
 */

export const STORAGE_KEYS = Object.freeze({
  theme: 'cashly:theme',
  transactions: 'cashly:transactions',
});

export const TRANSACTION_TYPES = Object.freeze({
  INCOME: 'income',
  EXPENSE: 'expense',
});

export const TRANSACTION_TYPE_LABELS = Object.freeze({
  [TRANSACTION_TYPES.INCOME]: 'Ingreso',
  [TRANSACTION_TYPES.EXPENSE]: 'Gasto',
});

export const CATEGORIES = Object.freeze({
  [TRANSACTION_TYPES.INCOME]: Object.freeze([
    'Salario',
    'Freelance',
    'Inversiones',
    'Regalo',
    'Reembolso',
    'Otros ingresos',
  ]),
  [TRANSACTION_TYPES.EXPENSE]: Object.freeze([
    'Alimentación',
    'Transporte',
    'Vivienda',
    'Servicios públicos',
    'Salud',
    'Educación',
    'Entretenimiento',
    'Compras',
    'Otros gastos',
  ]),
});

export const CURRENCY_CONFIG = Object.freeze({
  locale: 'es-CO',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const DATE_LIMITS = Object.freeze({
  minYear: 1900,
  maxYear: 2100,
});
