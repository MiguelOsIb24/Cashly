/**
 * storage.js
 * Único módulo autorizado para acceder a window.localStorage.
 * Centralizar este acceso facilita manejar errores, validar datos y
 * cambiar el mecanismo de persistencia en el futuro sin tocar el resto de la app.
 */

import { CATEGORIES, STORAGE_KEYS, TRANSACTION_TYPES } from '../config/constants.js';
import { isValidISODate } from '../domain/transactions.js';

const VALID_THEMES = new Set(['light', 'dark']);
const VALID_TYPES = new Set(Object.values(TRANSACTION_TYPES));

function readRawItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRawItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Verifica que un registro recuperado de LocalStorage cumpla la forma mínima
 * esperada para evitar errores si los datos fueron modificados manualmente.
 */
function isValidStoredTransaction(item) {
  if (!item || typeof item !== 'object') return false;

  const { id, type, concept, amount, date, category, createdAt } = item;

  if (typeof id !== 'string' || !id.trim()) return false;
  if (!VALID_TYPES.has(type)) return false;
  if (typeof concept !== 'string' || !concept.trim()) return false;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return false;
  if (typeof date !== 'string' || !isValidISODate(date)) return false;
  if (!CATEGORIES[type].includes(category)) return false;
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return false;

  return true;
}

export function loadTheme() {
  const saved = readRawItem(STORAGE_KEYS.theme);
  return VALID_THEMES.has(saved) ? saved : null;
}

export function saveTheme(theme) {
  if (!VALID_THEMES.has(theme)) return false;
  return writeRawItem(STORAGE_KEYS.theme, theme);
}

export function loadTransactions() {
  const raw = readRawItem(STORAGE_KEYS.transactions);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredTransaction);
  } catch {
    return [];
  }
}

export function saveTransactions(transactions) {
  try {
    return writeRawItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  } catch {
    return false;
  }
}
