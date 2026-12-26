/**
 * history.js
 * Renderiza el historial de movimientos de forma segura (sin innerHTML con datos
 * del usuario) y delega el evento de eliminación al contenedor principal.
 */

import { TRANSACTION_TYPES, TRANSACTION_TYPE_LABELS } from '../config/constants.js';
import { formatCOP, formatDate } from '../utils/formatters.js';

function createEmptyState() {
  const wrapper = document.createElement('div');
  wrapper.className = 'empty-state';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'empty-state-icon';
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  `;

  const title = document.createElement('p');
  title.className = 'empty-state-title';
  title.textContent = 'Aún no hay movimientos registrados';

  const text = document.createElement('p');
  text.className = 'empty-state-text';
  text.textContent =
    'Usa el formulario de registro para añadir tu primer ingreso o gasto en pesos colombianos.';

  wrapper.append(iconWrap, title, text);
  return wrapper;
}

function createDeleteIcon() {
  const template = document.createElement('template');
  template.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  `;
  return template.content.firstElementChild;
}

function createTransactionItem(tx) {
  const isIncome = tx.type === TRANSACTION_TYPES.INCOME;
  const typeLabel = TRANSACTION_TYPE_LABELS[tx.type] ?? tx.type;
  const formattedAmount = `${isIncome ? '+' : '−'} ${formatCOP(tx.amount)}`;

  const item = document.createElement('li');
  item.className = 'tx-item';

  const main = document.createElement('div');
  main.className = 'tx-main';

  const concept = document.createElement('p');
  concept.className = 'tx-concept';
  concept.textContent = tx.concept;

  const meta = document.createElement('div');
  meta.className = 'tx-meta';

  const typeBadge = document.createElement('span');
  typeBadge.className = isIncome
    ? 'tx-badge tx-badge--income'
    : 'tx-badge tx-badge--expense';
  typeBadge.textContent = typeLabel;

  const category = document.createElement('span');
  category.className = 'tx-category';
  category.textContent = tx.category;

  const date = document.createElement('time');
  date.className = 'tx-date';
  date.dateTime = tx.date;
  date.textContent = formatDate(tx.date);

  meta.append(typeBadge, category, date);
  main.append(concept, meta);

  const side = document.createElement('div');
  side.className = 'tx-side';

  const amount = document.createElement('span');
  amount.className = isIncome
    ? 'tx-amount tx-amount--income tabular-nums'
    : 'tx-amount tx-amount--expense tabular-nums';
  amount.textContent = formattedAmount;

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-icon btn-delete';
  deleteBtn.dataset.deleteId = tx.id;
  deleteBtn.setAttribute(
    'aria-label',
    `Eliminar movimiento: ${tx.concept} (${typeLabel}, ${formatCOP(tx.amount)})`
  );
  deleteBtn.title = 'Eliminar movimiento';
  deleteBtn.appendChild(createDeleteIcon());

  side.append(amount, deleteBtn);
  item.append(main, side);

  return item;
}

export function renderHistory(transactions) {
  const container = document.getElementById('transactions-container');
  const countBadge = document.getElementById('transactions-count');
  if (!container) return;

  if (countBadge) {
    const count = transactions.length;
    countBadge.textContent = count === 1 ? '1 movimiento' : `${count} movimientos`;
  }

  container.innerHTML = '';

  if (transactions.length === 0) {
    container.appendChild(createEmptyState());
    return;
  }

  const list = document.createElement('ul');
  list.className = 'tx-list';
  list.setAttribute('aria-label', 'Lista de movimientos financieros');

  for (const tx of transactions) {
    list.appendChild(createTransactionItem(tx));
  }

  container.appendChild(list);
}

/**
 * Conecta el evento de eliminación usando event delegation:
 * un único listener en el contenedor responde por todos los botones actuales y futuros.
 */
export function bindHistoryEvents({ onDelete }) {
  const container = document.getElementById('transactions-container');
  if (!container) return;

  container.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('button[data-delete-id]');
    if (!deleteBtn || !container.contains(deleteBtn)) return;

    const { deleteId } = deleteBtn.dataset;
    if (deleteId) {
      onDelete(deleteId);
    }
  });
}
