/**
 * transactions.js
 * Reglas de negocio puras para movimientos financieros.
 * No toca el DOM ni localStorage: solo recibe datos y devuelve resultados.
 */

import {
  CATEGORIES,
  DATE_LIMITS,
  FILTER_ALL,
  SORT_OPTIONS,
  TRANSACTION_TYPES,
} from '../config/constants.js';

const VALID_TYPES = new Set(Object.values(TRANSACTION_TYPES));
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function normalizeSearchText(value) {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function generateId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Verifica que la fecha tenga formato YYYY-MM-DD y exista en el calendario real
 * (por ejemplo, rechaza 2026-02-30 o 2025-02-29).
 */
export function isValidISODate(value) {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < DATE_LIMITS.minYear || year > DATE_LIMITS.maxYear) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

/**
 * Valida y normaliza los datos crudos provenientes del formulario.
 */
export function validateTransaction(rawData) {
  const errors = {};

  const type = typeof rawData?.type === 'string' ? rawData.type.trim() : '';
  const concept = typeof rawData?.concept === 'string' ? rawData.concept.trim() : '';
  const rawAmount = typeof rawData?.amount === 'string' ? rawData.amount.trim() : rawData?.amount;
  const amount = rawAmount === '' || rawAmount === null || rawAmount === undefined
    ? Number.NaN
    : Number(rawAmount);
  const date = typeof rawData?.date === 'string' ? rawData.date.trim() : '';
  const category = typeof rawData?.category === 'string' ? rawData.category.trim() : '';

  if (!VALID_TYPES.has(type)) {
    errors.type = 'Selecciona un tipo de movimiento válido.';
  }

  if (!concept) {
    errors.concept = 'Ingresa un concepto para identificar el movimiento.';
  } else if (concept.length > 80) {
    errors.concept = 'El concepto no puede superar los 80 caracteres.';
  }

  if (!Number.isFinite(amount)) {
    errors.amount = 'Ingresa un monto numérico válido en COP.';
  } else if (amount <= 0) {
    errors.amount = 'El monto debe ser mayor a $ 0.';
  }

  if (!date) {
    errors.date = 'Selecciona una fecha.';
  } else if (!isValidISODate(date)) {
    errors.date = 'Ingresa una fecha válida.';
  }

  const allowedCategories = VALID_TYPES.has(type) ? CATEGORIES[type] : [];
  if (!category) {
    errors.category = 'Selecciona una categoría.';
  } else if (!allowedCategories.includes(category)) {
    errors.category = 'La categoría seleccionada no corresponde al tipo de movimiento.';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors, data: null };
  }

  return {
    isValid: true,
    errors: {},
    data: {
      type,
      concept,
      amount: Math.round(amount * 100) / 100,
      date,
      category,
    },
  };
}

/**
 * Construye una transacción persistible con identificador único y marca de creación.
 */
export function createTransaction(validData) {
  return {
    id: generateId(),
    type: validData.type,
    concept: validData.concept,
    amount: validData.amount,
    date: validData.date,
    category: validData.category,
    createdAt: Date.now(),
  };
}

/**
 * Devuelve una copia actualizada del movimiento conservando id y createdAt.
 */
export function updateTransaction(existingTx, validData) {
  return {
    ...existingTx,
    type: validData.type,
    concept: validData.concept,
    amount: validData.amount,
    date: validData.date,
    category: validData.category,
  };
}

/**
 * Devuelve una nueva lista ordenada según el criterio indicado.
 * Por defecto ordena de la fecha más reciente a la más antigua.
 */
export function sortTransactions(transactions, sortBy = SORT_OPTIONS.DATE_DESC) {
  return [...transactions].sort((a, b) => {
    switch (sortBy) {
      case SORT_OPTIONS.DATE_ASC: {
        const dateComparison = a.date.localeCompare(b.date);
        return dateComparison !== 0 ? dateComparison : a.createdAt - b.createdAt;
      }
      case SORT_OPTIONS.AMOUNT_DESC: {
        const amountComparison = b.amount - a.amount;
        if (amountComparison !== 0) return amountComparison;
        const dateComparison = b.date.localeCompare(a.date);
        return dateComparison !== 0 ? dateComparison : b.createdAt - a.createdAt;
      }
      case SORT_OPTIONS.AMOUNT_ASC: {
        const amountComparison = a.amount - b.amount;
        if (amountComparison !== 0) return amountComparison;
        const dateComparison = b.date.localeCompare(a.date);
        return dateComparison !== 0 ? dateComparison : b.createdAt - a.createdAt;
      }
      case SORT_OPTIONS.DATE_DESC:
      default: {
        const dateComparison = b.date.localeCompare(a.date);
        return dateComparison !== 0 ? dateComparison : b.createdAt - a.createdAt;
      }
    }
  });
}

/**
 * Filtra movimientos por concepto (sin distinguir mayúsculas ni tildes), tipo y categoría.
 */
export function filterTransactions(
  transactions,
  { search = '', type = FILTER_ALL, category = FILTER_ALL } = {}
) {
  const normalizedQuery = normalizeSearchText(search);

  return transactions.filter((tx) => {
    if (type !== FILTER_ALL && tx.type !== type) return false;
    if (category !== FILTER_ALL && tx.category !== category) return false;
    if (normalizedQuery && !normalizeSearchText(tx.concept).includes(normalizedQuery)) {
      return false;
    }
    return true;
  });
}

/**
 * Indica si existe algún criterio de búsqueda o filtro activo.
 */
export function hasActiveFilters({ search = '', type = FILTER_ALL, category = FILTER_ALL } = {}) {
  return Boolean(search.trim()) || type !== FILTER_ALL || category !== FILTER_ALL;
}

/**
 * Obtiene la vista derivada del historial aplicando filtros y ordenamiento.
 */
export function getVisibleTransactions(transactions, viewState = {}) {
  const filtered = filterTransactions(transactions, viewState);
  return sortTransactions(filtered, viewState.sortBy ?? SORT_OPTIONS.DATE_DESC);
}

/**
 * Calcula los indicadores agregados del dashboard a partir de los movimientos.
 */
export function calculateTotals(transactions) {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.type === TRANSACTION_TYPES.INCOME) {
      income += tx.amount;
    } else if (tx.type === TRANSACTION_TYPES.EXPENSE) {
      expense += tx.amount;
    }
  }

  income = Math.round(income * 100) / 100;
  expense = Math.round(expense * 100) / 100;

  const balance = Math.round((income - expense) * 100) / 100;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  return {
    balance,
    income,
    expense,
    savingsRate,
  };
}
