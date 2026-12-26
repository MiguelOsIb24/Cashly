/**
 * dashboard.js
 * Sincroniza las tarjetas KPI del dashboard con los totales calculados.
 */

import { formatCOP, formatPercent } from '../utils/formatters.js';

export function renderDashboard(totals) {
  const balanceEl = document.querySelector('[data-kpi="balance"]');
  const incomeEl = document.querySelector('[data-kpi="income"]');
  const expenseEl = document.querySelector('[data-kpi="expense"]');
  const savingsRateEl = document.querySelector('[data-kpi="savings-rate"]');

  if (balanceEl) {
    balanceEl.textContent = formatCOP(totals.balance);
    balanceEl.classList.toggle('kpi-value--positive', totals.balance > 0);
    balanceEl.classList.toggle('kpi-value--negative', totals.balance < 0);
  }

  if (incomeEl) {
    incomeEl.textContent = formatCOP(totals.income);
  }

  if (expenseEl) {
    expenseEl.textContent = formatCOP(totals.expense);
  }

  if (savingsRateEl) {
    savingsRateEl.textContent = formatPercent(totals.savingsRate);
  }
}
