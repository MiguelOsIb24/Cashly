/**
 * form.js
 * Gestiona el formulario de registro de ingresos y gastos:
 * - Categorías dinámicas según el tipo seleccionado.
 * - Validación cliente con mensajes accesibles por campo.
 * - Feedback de confirmación al guardar.
 */

import { CATEGORIES, TRANSACTION_TYPES } from '../config/constants.js';
import { createTransaction, validateTransaction } from '../domain/transactions.js';
import { getTodayISO } from '../utils/formatters.js';

const FIELD_NAMES = ['type', 'concept', 'amount', 'date', 'category'];

function populateCategories(selectEl, type) {
  const categories = CATEGORIES[type] ?? [];
  const previousValue = selectEl.value;

  selectEl.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Selecciona una categoría';
  selectEl.appendChild(placeholder);

  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    selectEl.appendChild(option);
  }

  if (categories.includes(previousValue)) {
    selectEl.value = previousValue;
  } else {
    selectEl.value = '';
  }
}

function setFieldError(fieldEl, errorEl, message) {
  if (!errorEl) return;

  if (message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    fieldEl?.setAttribute('aria-invalid', 'true');
  } else {
    errorEl.textContent = '';
    errorEl.hidden = true;
    fieldEl?.removeAttribute('aria-invalid');
  }
}

/**
 * Inicializa el formulario de registro y devuelve utilidades de control.
 */
export function initTransactionForm({ onSubmit }) {
  const form = document.getElementById('transaction-form');
  if (!form) return null;

  const typeSelect = document.getElementById('tx-type');
  const conceptInput = document.getElementById('tx-concept');
  const amountInput = document.getElementById('tx-amount');
  const dateInput = document.getElementById('tx-date');
  const categorySelect = document.getElementById('tx-category');
  const statusEl = document.getElementById('tx-form-status');
  const resetBtn = document.getElementById('tx-reset-btn');

  const fields = {
    type: typeSelect,
    concept: conceptInput,
    amount: amountInput,
    date: dateInput,
    category: categorySelect,
  };

  const errorEls = Object.fromEntries(
    FIELD_NAMES.map((name) => [name, document.getElementById(`tx-${name}-error`)])
  );

  function clearErrors() {
    for (const name of FIELD_NAMES) {
      setFieldError(fields[name], errorEls[name], '');
    }
  }

  function showStatus(message, tone = 'success') {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.tone = tone;
    statusEl.hidden = !message;
  }

  function resetFormValues(keepType = true) {
    const selectedType = keepType ? typeSelect.value : TRANSACTION_TYPES.EXPENSE;
    form.reset();
    typeSelect.value = CATEGORIES[selectedType] ? selectedType : TRANSACTION_TYPES.EXPENSE;
    populateCategories(categorySelect, typeSelect.value);
    dateInput.value = getTodayISO();
    clearErrors();
  }

  // Estado inicial del formulario
  populateCategories(categorySelect, typeSelect.value);
  dateInput.value = getTodayISO();

  typeSelect.addEventListener('change', () => {
    populateCategories(categorySelect, typeSelect.value);
    setFieldError(typeSelect, errorEls.type, '');
    setFieldError(categorySelect, errorEls.category, '');
    showStatus('');
  });

  for (const name of FIELD_NAMES) {
    const fieldEl = fields[name];
    if (!fieldEl || name === 'type') continue;

    const clearHandler = () => {
      setFieldError(fieldEl, errorEls[name], '');
      if (statusEl && statusEl.dataset.tone === 'error') {
        showStatus('');
      }
    };

    fieldEl.addEventListener('input', clearHandler);
    fieldEl.addEventListener('change', clearHandler);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetFormValues(false);
      showStatus('');
      conceptInput.focus();
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();
    showStatus('');

    const rawData = {
      type: typeSelect.value,
      concept: conceptInput.value,
      amount: amountInput.value,
      date: dateInput.value,
      category: categorySelect.value,
    };

    const validation = validateTransaction(rawData);

    if (!validation.isValid) {
      let firstInvalidField = null;

      for (const name of FIELD_NAMES) {
        const message = validation.errors[name];
        if (message) {
          setFieldError(fields[name], errorEls[name], message);
          if (!firstInvalidField) firstInvalidField = fields[name];
        }
      }

      showStatus('Revisa los campos marcados antes de guardar.', 'error');
      firstInvalidField?.focus();
      return;
    }

    const transaction = createTransaction(validation.data);
    const result = onSubmit(transaction);

    if (result?.saved === false) {
      showStatus(
        'Movimiento agregado, pero el navegador no permitió guardarlo en LocalStorage.',
        'error'
      );
    } else {
      showStatus('Movimiento registrado y guardado correctamente.', 'success');
    }

    resetFormValues(true);
    conceptInput.focus();
  });

  return {
    focus() {
      const section = form.closest('section[id]') ?? form;
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      conceptInput.focus({ preventScroll: true });
    },
    announce(message, tone = 'success') {
      showStatus(message, tone);
    },
  };
}
