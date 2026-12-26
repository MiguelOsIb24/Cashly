/**
 * form.js
 * Gestiona el formulario de registro y edición de ingresos y gastos:
 * - Categorías dinámicas según el tipo seleccionado.
 * - Validación cliente con mensajes accesibles por campo.
 * - Modo creación y modo edición (sin modificar datos hasta guardar).
 */

import { CATEGORIES, TRANSACTION_TYPES } from '../config/constants.js';
import { validateTransaction } from '../domain/transactions.js';
import { getTodayISO } from '../utils/formatters.js';

const FIELD_NAMES = ['type', 'concept', 'amount', 'date', 'category'];

function populateCategories(selectEl, type, preferredValue) {
  const categories = CATEGORIES[type] ?? [];
  const targetValue = preferredValue !== undefined ? preferredValue : selectEl.value;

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

  selectEl.value = categories.includes(targetValue) ? targetValue : '';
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
 * Inicializa el formulario y devuelve controles para enfocar, editar o cancelar.
 */
export function initTransactionForm({ onSubmit, onEditModeChange }) {
  const form = document.getElementById('transaction-form');
  if (!form) return null;

  const headingEl = document.getElementById('register-heading');
  const subtitleEl = document.getElementById('register-subtitle');
  const submitLabelEl = document.getElementById('tx-submit-label');
  const typeSelect = document.getElementById('tx-type');
  const conceptInput = document.getElementById('tx-concept');
  const amountInput = document.getElementById('tx-amount');
  const dateInput = document.getElementById('tx-date');
  const categorySelect = document.getElementById('tx-category');
  const statusEl = document.getElementById('tx-form-status');
  const resetBtn = document.getElementById('tx-reset-btn');
  const cancelBtn = document.getElementById('tx-cancel-btn');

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

  let editingId = null;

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

  function syncModeUI() {
    const isEditing = editingId !== null;
    form.classList.toggle('tx-form--editing', isEditing);

    if (headingEl) {
      headingEl.textContent = isEditing ? 'Editar movimiento' : 'Registrar movimiento';
    }
    if (subtitleEl) {
      subtitleEl.textContent = isEditing
        ? 'Modifica los campos y guarda los cambios, o cancela para conservar los datos originales.'
        : 'Añade un ingreso o gasto y los totales se actualizarán al instante.';
    }
    if (submitLabelEl) {
      submitLabelEl.textContent = isEditing ? 'Guardar cambios' : 'Guardar movimiento';
    }
    if (cancelBtn) {
      cancelBtn.hidden = !isEditing;
    }
    if (resetBtn) {
      resetBtn.hidden = isEditing;
    }
  }

  function setEditingId(nextId) {
    if (editingId === nextId) return;
    editingId = nextId;
    syncModeUI();
    onEditModeChange?.(editingId);
  }

  function resetFormValues(keepType = true) {
    const selectedType = keepType ? typeSelect.value : TRANSACTION_TYPES.EXPENSE;
    form.reset();
    typeSelect.value = CATEGORIES[selectedType] ? selectedType : TRANSACTION_TYPES.EXPENSE;
    populateCategories(categorySelect, typeSelect.value, '');
    dateInput.value = getTodayISO();
    clearErrors();
  }

  function scrollAndFocusConcept() {
    const section = form.closest('section[id]') ?? form;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    conceptInput.focus({ preventScroll: true });
  }

  function cancelEdit({ silent = false, focus = false } = {}) {
    const wasEditing = editingId !== null;
    setEditingId(null);
    resetFormValues(false);

    if (!silent && wasEditing) {
      showStatus('Edición cancelada. Se conservaron los datos originales.', 'neutral');
    } else if (silent) {
      showStatus('');
    }

    if (focus) {
      conceptInput.focus();
    }
  }

  // Estado inicial del formulario
  populateCategories(categorySelect, typeSelect.value, '');
  dateInput.value = getTodayISO();
  syncModeUI();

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

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      cancelEdit({ silent: false, focus: true });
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

    const activeEditId = editingId;
    const result = onSubmit({
      data: validation.data,
      editingId: activeEditId,
    });

    if (result?.notFound) {
      setEditingId(null);
      resetFormValues(true);
      showStatus('El movimiento que intentabas editar ya no existe.', 'error');
      conceptInput.focus();
      return;
    }

    const isEditSubmit = activeEditId !== null;
    if (isEditSubmit) {
      setEditingId(null);
    }

    if (result?.saved === false) {
      showStatus(
        isEditSubmit
          ? 'Cambios aplicados, pero el navegador no permitió guardarlos en LocalStorage.'
          : 'Movimiento agregado, pero el navegador no permitió guardarlo en LocalStorage.',
        'error'
      );
    } else {
      showStatus(
        isEditSubmit
          ? 'Cambios guardados correctamente.'
          : 'Movimiento registrado y guardado correctamente.',
        'success'
      );
    }

    resetFormValues(!isEditSubmit);
    conceptInput.focus();
  });

  return {
    focus() {
      scrollAndFocusConcept();
    },
    startEdit(transaction) {
      if (!transaction) return;

      clearErrors();
      showStatus('');

      typeSelect.value = transaction.type;
      populateCategories(categorySelect, transaction.type, transaction.category);
      conceptInput.value = transaction.concept;
      amountInput.value = String(transaction.amount);
      dateInput.value = transaction.date;

      setEditingId(transaction.id);
      scrollAndFocusConcept();
    },
    cancelEdit,
    getEditingId: () => editingId,
    announce(message, tone = 'success') {
      showStatus(message, tone);
    },
  };
}
