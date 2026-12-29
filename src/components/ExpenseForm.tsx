import { useState } from 'react'
import type { FormEvent } from 'react'
import { EXPENSE_CATEGORIES } from '../types/expense'
import type { Expense, ExpenseCategory } from '../types/expense'

type ExpenseFormProps = {
  expenseToEdit: Expense | null
  onSave: (expense: Expense) => void
  onCancel: () => void
}

export function ExpenseForm({
  expenseToEdit,
  onSave,
  onCancel,
}: ExpenseFormProps) {
  const [description, setDescription] = useState(
    expenseToEdit?.description ?? '',
  )
  const [amount, setAmount] = useState(
    expenseToEdit ? String(expenseToEdit.amount) : '',
  )
  const [category, setCategory] = useState<ExpenseCategory>(
    expenseToEdit?.category ?? EXPENSE_CATEGORIES[0],
  )
  const [date, setDate] = useState(expenseToEdit?.date ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    onSave({
      id: expenseToEdit?.id ?? crypto.randomUUID(),
      description: description.trim(),
      amount: Number(amount),
      category,
      date,
    })
  }

  return (
    <section className="panel form-panel" aria-labelledby="form-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">YOUR MONEY, YOUR WAY</p>
          <h2 id="form-title">
            {expenseToEdit ? 'Edit expense' : 'Add an expense'}
          </h2>
        </div>
      </div>

      <form className="expense-form" onSubmit={handleSubmit}>
        <label>
          Description
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Lunch with friends"
            maxLength={100}
            required
          />
        </label>

        <label>
          Amount (PHP)
          <input
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            min="0.01"
            step="0.01"
            required
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => {
              const selectedCategory = EXPENSE_CATEGORIES.find(
                (expenseCategory) =>
                  expenseCategory === event.target.value,
              )
              if (selectedCategory) setCategory(selectedCategory)
            }}
          >
            {EXPENSE_CATEGORIES.map((expenseCategory) => (
              <option key={expenseCategory} value={expenseCategory}>
                {expenseCategory}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>

        <div className="form-actions">
          <button className="button button-primary" type="submit">
            {expenseToEdit ? 'Save changes' : 'Add expense'}
          </button>
          {expenseToEdit && (
            <button
              className="button button-secondary"
              type="button"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
