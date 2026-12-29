import type { Expense } from '../types/expense'
import { formatCurrency } from '../utils/formatCurrency'

type ExpenseListProps = {
  expenses: Expense[]
  emptyMessage: string
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

const dateFormatter = new Intl.DateTimeFormat('en-PH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function ExpenseList({
  expenses,
  emptyMessage,
  onEdit,
  onDelete,
}: ExpenseListProps) {
  return (
    <section className="panel list-panel" aria-labelledby="expenses-title">
      <div className="panel-heading list-heading">
        <div>
          <p className="eyebrow">RECENT ACTIVITY</p>
          <h2 id="expenses-title">Your expenses</h2>
        </div>
        <span className="expense-count">{expenses.length}</span>
      </div>

      {expenses.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
      ) : (
        <ul className="expense-list">
          {expenses.map((expense) => (
            <li className="expense-row" key={expense.id}>
              <div className="expense-details">
                <h3>{expense.description}</h3>
                <p>
                  <span>{expense.category}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={expense.date}>
                    {dateFormatter.format(new Date(`${expense.date}T00:00:00`))}
                  </time>
                </p>
              </div>
              <div className="expense-actions">
                <strong>{formatCurrency(expense.amount)}</strong>
                <div className="button-group">
                  <button
                    className="text-button"
                    type="button"
                    aria-label={`Edit ${expense.description}`}
                    onClick={() => onEdit(expense)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-button text-button-danger"
                    type="button"
                    aria-label={`Delete ${expense.description}`}
                    onClick={() => onDelete(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
