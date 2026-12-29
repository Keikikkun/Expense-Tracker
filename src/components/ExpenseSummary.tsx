import { EXPENSE_CATEGORIES } from '../types/expense'
import type { Expense } from '../types/expense'
import { formatCurrency } from '../utils/formatCurrency'

type ExpenseSummaryProps = {
  expenses: Expense[]
}

export function ExpenseSummary({ expenses }: ExpenseSummaryProps) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const categoryTotals = EXPENSE_CATEGORIES.map((category) => ({
    category,
    total: expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0),
  })).filter((categoryTotal) => categoryTotal.total > 0)

  return (
    <section className="panel summary-panel" aria-labelledby="summary-title">
      <h2 id="summary-title">Spending summary</h2>
      <p className="summary-total">{formatCurrency(total)}</p>
      <h3 className="category-summary-title">By category</h3>
      {categoryTotals.length === 0 ? (
        <p className="summary-empty">No category spending for this selection yet.</p>
      ) : (
        <ul className="category-summary-list">
          {categoryTotals.map(({ category, total: categoryTotal }) => (
            <li key={category}>
              <span>{category}</span>
              <strong>{formatCurrency(categoryTotal)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
