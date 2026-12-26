/**
 * app.js
 * Punto de entrada y orquestador de Cashly.
 * Mantiene el estado en memoria y coordina los módulos de dominio,
 * almacenamiento y presentación sin mezclar sus responsabilidades.
 */

import { calculateTotals, sortTransactions } from './domain/transactions.js';
import { loadTransactions, saveTransactions } from './services/storage.js';
import { renderDashboard } from './ui/dashboard.js';
import { initTransactionForm } from './ui/form.js';
import { bindHistoryEvents, renderHistory } from './ui/history.js';
import { initTheme } from './ui/theme.js';

function init() {
  initTheme();

  // Única fuente de verdad en memoria durante la sesión.
  let transactions = sortTransactions(loadTransactions());
  const historyStatusEl = document.getElementById('history-status');

  function announceHistory(message) {
    if (!historyStatusEl) return;
    historyStatusEl.textContent = message;
  }

  function render() {
    const totals = calculateTotals(transactions);
    renderDashboard(totals);
    renderHistory(transactions);
  }

  function handleAddTransaction(newTransaction) {
    transactions = sortTransactions([newTransaction, ...transactions]);
    const saved = saveTransactions(transactions);
    render();
    return { saved };
  }

  function handleDeleteTransaction(id) {
    const target = transactions.find((tx) => tx.id === id);
    if (!target) return;

    transactions = transactions.filter((tx) => tx.id !== id);
    saveTransactions(transactions);
    render();
    announceHistory(`Movimiento eliminado: ${target.concept}.`);
  }

  const formController = initTransactionForm({
    onSubmit: handleAddTransaction,
  });

  bindHistoryEvents({
    onDelete: handleDeleteTransaction,
  });

  const newTransactionBtn = document.getElementById('new-transaction-btn');
  if (newTransactionBtn && formController) {
    newTransactionBtn.addEventListener('click', () => {
      formController.focus();
    });
  }

  // Renderizado inicial con los datos recuperados de LocalStorage.
  render();
}

init();
