/**
 * app.js
 * Punto de entrada y orquestador de Cashly.
 * Mantiene el estado en memoria y coordina los módulos de dominio,
 * almacenamiento y presentación sin mezclar sus responsabilidades.
 */

import { DEFAULT_VIEW_STATE } from './config/constants.js';
import {
  calculateTotals,
  createTransaction,
  getVisibleTransactions,
  hasActiveFilters,
  sortTransactions,
  updateTransaction,
} from './domain/transactions.js';
import { loadTransactions, saveTransactions } from './services/storage.js';
import { renderDashboard } from './ui/dashboard.js';
import { initHistoryFilters } from './ui/filters.js';
import { initTransactionForm } from './ui/form.js';
import { bindHistoryEvents, renderHistory } from './ui/history.js';
import { initTheme } from './ui/theme.js';

function init() {
  initTheme();

  // Única fuente de verdad en memoria durante la sesión.
  let transactions = sortTransactions(loadTransactions());
  let viewState = { ...DEFAULT_VIEW_STATE };
  let editingId = null;

  const historyStatusEl = document.getElementById('history-status');

  function announceHistory(message) {
    if (!historyStatusEl) return;
    historyStatusEl.textContent = message;
  }

  function render() {
    // Los KPIs reflejan siempre el total real de movimientos (sin filtros).
    const totals = calculateTotals(transactions);
    renderDashboard(totals);

    // El historial muestra únicamente la vista derivada según búsqueda/filtros/orden.
    const visibleTransactions = getVisibleTransactions(transactions, viewState);
    renderHistory(visibleTransactions, {
      totalCount: transactions.length,
      hasFilters: hasActiveFilters(viewState),
      editingId,
    });
  }

  // Renderizado inicial prioritario: hidrata KPIs e historial con LocalStorage
  // antes de registrar el resto de listeners y libera el estado de hidratación.
  try {
    render();
  } finally {
    delete document.documentElement.dataset.hydrating;
  }

  function handleSubmitTransaction({ data, editingId: targetId }) {
    if (targetId) {
      const exists = transactions.some((tx) => tx.id === targetId);
      if (!exists) {
        return { saved: false, notFound: true };
      }

      transactions = sortTransactions(
        transactions.map((tx) =>
          tx.id === targetId ? updateTransaction(tx, data) : tx
        )
      );
      const saved = saveTransactions(transactions);
      editingId = null;
      render();
      announceHistory(`Movimiento actualizado: ${data.concept}.`);
      return { saved, mode: 'edit' };
    }

    const newTransaction = createTransaction(data);
    transactions = sortTransactions([newTransaction, ...transactions]);
    const saved = saveTransactions(transactions);
    render();
    announceHistory(`Movimiento registrado: ${newTransaction.concept}.`);
    return { saved, mode: 'create' };
  }

  const formController = initTransactionForm({
    onSubmit: handleSubmitTransaction,
    onEditModeChange(nextEditingId) {
      if (editingId === nextEditingId) return;
      editingId = nextEditingId;
      render();
    },
  });

  const filtersController = initHistoryFilters({
    onChange(nextViewState) {
      viewState = nextViewState;
      render();
    },
  });

  function handleEditTransaction(id) {
    const target = transactions.find((tx) => tx.id === id);
    if (!target || !formController) return;
    formController.startEdit(target);
  }

  function handleDeleteTransaction(id) {
    const target = transactions.find((tx) => tx.id === id);
    if (!target) return;

    if (editingId === id) {
      formController?.cancelEdit({ silent: true });
    }

    transactions = transactions.filter((tx) => tx.id !== id);
    saveTransactions(transactions);
    render();
    announceHistory(`Movimiento eliminado: ${target.concept}.`);
  }

  function handleClearFilters() {
    filtersController.reset();
    announceHistory('Filtros restablecidos.');
  }

  bindHistoryEvents({
    onEdit: handleEditTransaction,
    onDelete: handleDeleteTransaction,
    onClearFilters: handleClearFilters,
  });

  const newTransactionBtn = document.getElementById('new-transaction-btn');
  if (newTransactionBtn && formController) {
    newTransactionBtn.addEventListener('click', () => {
      if (editingId !== null) {
        formController.cancelEdit({ silent: true });
      }
      formController.focus();
    });
  }
}

init();
