/**
 * filters.js
 * Gestiona la barra de búsqueda, filtros (tipo y categoría) y ordenamiento
 * del historial de movimientos.
 */

import {
  CATEGORIES,
  DEFAULT_VIEW_STATE,
  FILTER_ALL,
  TRANSACTION_TYPES,
  TRANSACTION_TYPE_LABELS,
} from '../config/constants.js';
import { hasActiveFilters } from '../domain/transactions.js';

function appendCategoryOptions(parent, categories) {
  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    parent.appendChild(option);
  }
}

function getAllowedCategories(type) {
  if (type === FILTER_ALL) {
    return [
      ...CATEGORIES[TRANSACTION_TYPES.INCOME],
      ...CATEGORIES[TRANSACTION_TYPES.EXPENSE],
    ];
  }
  return [...(CATEGORIES[type] ?? [])];
}

function populateFilterCategories(selectEl, type, selectedCategory) {
  selectEl.innerHTML = '';

  const allOption = document.createElement('option');
  allOption.value = FILTER_ALL;
  allOption.textContent = 'Todas';
  selectEl.appendChild(allOption);

  if (type === FILTER_ALL) {
    for (const txType of Object.values(TRANSACTION_TYPES)) {
      const group = document.createElement('optgroup');
      group.label = TRANSACTION_TYPE_LABELS[txType];
      appendCategoryOptions(group, CATEGORIES[txType]);
      selectEl.appendChild(group);
    }
  } else {
    appendCategoryOptions(selectEl, CATEGORIES[type] ?? []);
  }

  const allowed = getAllowedCategories(type);
  const nextValue = allowed.includes(selectedCategory) ? selectedCategory : FILTER_ALL;
  selectEl.value = nextValue;
  return nextValue;
}

/**
 * Inicializa los controles de organización del historial.
 */
export function initHistoryFilters({ onChange }) {
  const searchInput = document.getElementById('history-search');
  const typeSelect = document.getElementById('history-filter-type');
  const categorySelect = document.getElementById('history-filter-category');
  const sortSelect = document.getElementById('history-sort');
  const clearBtn = document.getElementById('history-clear-filters-btn');

  if (!searchInput || !typeSelect || !categorySelect || !sortSelect) {
    return {
      getState: () => ({ ...DEFAULT_VIEW_STATE }),
      reset: () => {},
    };
  }

  let state = { ...DEFAULT_VIEW_STATE };

  function syncClearButton() {
    if (!clearBtn) return;
    clearBtn.disabled = !hasActiveFilters(state);
  }

  function syncControlsFromState() {
    searchInput.value = state.search;
    typeSelect.value = state.type;
    state.category = populateFilterCategories(categorySelect, state.type, state.category);
    sortSelect.value = state.sortBy;
    syncClearButton();
  }

  function emitChange() {
    syncClearButton();
    onChange({ ...state });
  }

  syncControlsFromState();

  searchInput.addEventListener('input', () => {
    state = { ...state, search: searchInput.value };
    emitChange();
  });

  typeSelect.addEventListener('change', () => {
    const nextType = typeSelect.value;
    const nextCategory = populateFilterCategories(categorySelect, nextType, state.category);
    state = { ...state, type: nextType, category: nextCategory };
    emitChange();
  });

  categorySelect.addEventListener('change', () => {
    state = { ...state, category: categorySelect.value };
    emitChange();
  });

  sortSelect.addEventListener('change', () => {
    state = { ...state, sortBy: sortSelect.value };
    emitChange();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state = {
        ...state,
        search: DEFAULT_VIEW_STATE.search,
        type: DEFAULT_VIEW_STATE.type,
        category: DEFAULT_VIEW_STATE.category,
      };
      syncControlsFromState();
      emitChange();
      searchInput.focus();
    });
  }

  return {
    getState: () => ({ ...state }),
    reset() {
      state = {
        ...state,
        search: DEFAULT_VIEW_STATE.search,
        type: DEFAULT_VIEW_STATE.type,
        category: DEFAULT_VIEW_STATE.category,
      };
      syncControlsFromState();
      emitChange();
    },
  };
}
