import { useState } from 'react'
import type { Expense } from './types/expense'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseFilters } from './components/ExpenseFilters'
import { ExpenseList } from './components/ExpenseList'
import { ExpenseSummary } from './components/ExpenseSummary'
import type { CategoryFilter } from './components/ExpenseFilters'
import { loadExpenses, saveExpenses } from './utils/expenseStorage'
import './App.css'

type MonthOption = {
  value: string
  label: string
}

function getCurrentMonth() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  return `${today.getFullYear()}-${month}`
}

function App() {
  const [initialStorage] = useState(loadExpenses)
  const [expenses, setExpenses] = useState<Expense[]>(initialStorage.expenses)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('all')
  const [storageError, setStorageError] = useState<string | null>(
    initialStorage.error,
  )

  const monthFormatter = new Intl.DateTimeFormat('en-PH', {
    month: 'long',
    year: 'numeric',
  })
  const availableMonths = new Set([
    getCurrentMonth(),
    ...expenses.map((expense) => expense.date.slice(0, 7)),
  ])
  if (selectedMonth !== 'all') availableMonths.add(selectedMonth)

  const monthOptions: MonthOption[] = Array.from(availableMonths)
    .sort((first, second) => second.localeCompare(first))
    .map((month) => ({
      value: month,
      label: monthFormatter.format(new Date(`${month}-01T00:00:00`)),
    }))

  const filteredExpenses = expenses.filter((expense) => {
    const matchesMonth =
      selectedMonth === 'all' || expense.date.startsWith(selectedMonth)
    const matchesCategory =
      selectedCategory === 'all' || expense.category === selectedCategory

    return matchesMonth && matchesCategory
  })

  function commitExpenses(nextExpenses: Expense[]) {
    setExpenses(nextExpenses)
    setStorageError(saveExpenses(nextExpenses))
  }

  function handleSave(expense: Expense) {
    const alreadyExists = expenses.some(
      (currentExpense) => currentExpense.id === expense.id,
    )
    const nextExpenses = alreadyExists
      ? expenses.map((currentExpense) =>
          currentExpense.id === expense.id ? expense : currentExpense,
        )
      : [expense, ...expenses]

    commitExpenses(nextExpenses)
    setEditingExpense(null)
  }

  function handleDelete(id: string) {
    commitExpenses(expenses.filter((expense) => expense.id !== id))

    if (editingExpense?.id === id) {
      setEditingExpense(null)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">
          P
        </div>
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>Pennywise</h1>
        </div>
      </header>

      {storageError && (
        <p className="storage-warning" role="alert">
          Local storage warning: {storageError} Changes may not survive a
          refresh.
        </p>
      )}

      <main className="app-layout">
        <ExpenseForm
          key={editingExpense?.id ?? 'new'}
          expenseToEdit={editingExpense}
          onSave={handleSave}
          onCancel={() => setEditingExpense(null)}
        />
        <div className="results-column">
          <ExpenseFilters
            months={monthOptions}
            selectedMonth={selectedMonth}
            selectedCategory={selectedCategory}
            onMonthChange={setSelectedMonth}
            onCategoryChange={setSelectedCategory}
          />
          <ExpenseSummary expenses={filteredExpenses} />
          <ExpenseList
            expenses={filteredExpenses}
            emptyMessage={
              expenses.length === 0
                ? 'No expenses yet. Add your first expense to get started.'
                : 'No expenses match these filters.'
            }
            onEdit={setEditingExpense}
            onDelete={handleDelete}
          />
        </div>
      </main>
    </div>
  )
}

export default App
