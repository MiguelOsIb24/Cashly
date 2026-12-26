/**
 * history.js
 * Renderiza el historial de movimientos de forma segura (sin innerHTML con datos
 * del usuario) y delega los eventos de edición, eliminación y limpieza de filtros.
 */

import { TRANSACTION_TYPES, TRANSACTION_TYPE_LABELS } from '../config/constants.js';
import { formatCOP, formatDate } from '../utils/formatters.js';

function createSvgIcon(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}

function createEmptyState() {
  const wrapper = document.createElement('div');
  wrapper.className = 'empty-state';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'empty-state-icon';
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.appendChild(
    createSvgIcon(`
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12h6M9 16h4" />
      </svg>
    `)
  );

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

function createNoMatchesState() {
  const wrapper = document.createElement('div');
  wrapper.className = 'empty-state';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'empty-state-icon';
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.appendChild(
    createSvgIcon(`
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    `)
  );

  const title = document.createElement('p');
  title.className = 'empty-state-title';
  title.textContent = 'No se encontraron movimientos';

  const text = document.createElement('p');
  text.className = 'empty-state-text';
  text.textContent =
    'Prueba con otra búsqueda o restablece los filtros activos para ver todo el historial.';

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn btn-secondary';
  clearBtn.dataset.action = 'clear-filters';
  clearBtn.textContent = 'Limpiar filtros';

  wrapper.append(iconWrap, title, text, clearBtn);
  return wrapper;
}

function createEditIcon() {
  return createSvgIcon(`
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  `);
}

function createDeleteIcon() {
  return createSvgIcon(`
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  `);
}

function createTransactionItem(tx, { isEditing = false } = {}) {
  const isIncome = tx.type === TRANSACTION_TYPES.INCOME;
  const typeLabel = TRANSACTION_TYPE_LABELS[tx.type] ?? tx.type;
  const formattedAmount = `${isIncome ? '+' : '−'} ${formatCOP(tx.amount)}`;

  const item = document.createElement('li');
  item.className = isEditing ? 'tx-item tx-item--editing' : 'tx-item';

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

  const actions = document.createElement('div');
  actions.className = 'tx-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-icon btn-edit';
  editBtn.dataset.editId = tx.id;
  editBtn.setAttribute(
    'aria-label',
    `Editar movimiento: ${tx.concept} (${typeLabel}, ${formatCOP(tx.amount)})`
  );
  if (isEditing) {
    editBtn.setAttribute('aria-current', 'true');
  }
  editBtn.title = isEditing ? 'Editando este movimiento' : 'Editar movimiento';
  editBtn.appendChild(createEditIcon());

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

  actions.append(editBtn, deleteBtn);
  side.append(amount, actions);
  item.append(main, side);

  return item;
}

export function renderHistory(
  transactions,
  { totalCount = transactions.length, hasFilters = false, editingId = null } = {}
) {
  const container = document.getElementById('transactions-container');
  const countBadge = document.getElementById('transactions-count');
  if (!container) return;

  if (countBadge) {
    const noun = totalCount === 1 ? 'movimiento' : 'movimientos';
    countBadge.textContent = hasFilters
      ? `${transactions.length} de ${totalCount} ${noun}`
      : `${totalCount} ${noun}`;
  }

  container.innerHTML = '';

  if (totalCount === 0) {
    container.appendChild(createEmptyState());
    return;
  }

  if (transactions.length === 0) {
    container.appendChild(createNoMatchesState());
    return;
  }

  const list = document.createElement('ul');
  list.className = 'tx-list';
  list.setAttribute('aria-label', 'Lista de movimientos financieros');

  for (const tx of transactions) {
    list.appendChild(createTransactionItem(tx, { isEditing: tx.id === editingId }));
  }

  container.appendChild(list);
}

/**
 * Conecta las acciones del historial usando event delegation:
 * un único listener responde por editar, eliminar y limpiar filtros.
 */
export function bindHistoryEvents({ onEdit, onDelete, onClearFilters }) {
  const container = document.getElementById('transactions-container');
  if (!container) return;

  container.addEventListener('click', (event) => {
    const editBtn = event.target.closest('button[data-edit-id]');
    if (editBtn && container.contains(editBtn)) {
      const { editId } = editBtn.dataset;
      if (editId) onEdit?.(editId);
      return;
    }

    const deleteBtn = event.target.closest('button[data-delete-id]');
    if (deleteBtn && container.contains(deleteBtn)) {
      const { deleteId } = deleteBtn.dataset;
      if (deleteId) onDelete?.(deleteId);
      return;
    }

    const clearBtn = event.target.closest('button[data-action="clear-filters"]');
    if (clearBtn && container.contains(clearBtn)) {
      onClearFilters?.();
    }
  });
}
