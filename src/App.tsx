import { useState } from 'react'
import type { Expense } from './types/expense'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseFilters } from './components/ExpenseFilters'
import { ExpenseList } from './components/ExpenseList'
import { ExpenseSummary } from './components/ExpenseSummary'
import type { CategoryFilter } from './components/ExpenseFilters'
import { AccountCard } from './components/AccountCard'
import { CASH_ACCOUNT_ID } from './types/account'
import type { Account } from './types/account'
import {
  loadAccounts,
  saveAccounts,
} from './utils/accountStorage'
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
  const [initialStorage] = useState(() => ({
    expenses: loadExpenses(),
    accounts: loadAccounts(),
  }))
  const [expenses, setExpenses] = useState<Expense[]>(
    initialStorage.expenses.expenses,
  )
  const [accounts, setAccounts] = useState<Account[]>(
    initialStorage.accounts.accounts,
  )
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('all')
  const [selectedAccountId, setSelectedAccountId] =
    useState(CASH_ACCOUNT_ID)
  const [expenseStorageError, setExpenseStorageError] = useState<string | null>(
    initialStorage.expenses.error,
  )
  const [accountStorageError, setAccountStorageError] = useState<string | null>(
    initialStorage.accounts.error,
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

  function commitAccounts(nextAccounts: Account[]) {
    setAccounts(nextAccounts)
    setAccountStorageError(saveAccounts(nextAccounts))
  }

  function commitLedger(
    nextExpenses: Expense[],
    nextAccounts: Account[],
  ) {
    setExpenses(nextExpenses)
    setAccounts(nextAccounts)
    setExpenseStorageError(saveExpenses(nextExpenses))
    setAccountStorageError(saveAccounts(nextAccounts))
  }

  function adjustBalance(
    currentAccounts: Account[],
    accountId: string | null | undefined,
    amount: number,
  ) {
    if (!accountId) return currentAccounts

    return currentAccounts.map((account) =>
      account.id === accountId
        ? { ...account, balance: account.balance + amount }
        : account,
    )
  }

  function handleAddBank(name: string) {
    const trimmedName = name.trim()
    if (!trimmedName) return 'Enter a bank account name.'

    const normalizedName = trimmedName.toLocaleLowerCase()
    if (
      accounts.some(
        (account) =>
          account.name.trim().toLocaleLowerCase() === normalizedName,
      )
    ) {
      return 'An account with this name already exists.'
    }

    const newAccount: Account = {
      id: crypto.randomUUID(),
      name: trimmedName,
      balance: 0,
    }
    commitAccounts([...accounts, newAccount])
    setSelectedAccountId(newAccount.id)
    return null
  }

  function handleRenameBank(accountId: string, name: string) {
    if (accountId === CASH_ACCOUNT_ID) return 'Cash cannot be renamed.'

    const trimmedName = name.trim()
    if (!trimmedName) return 'Enter a bank account name.'

    const normalizedName = trimmedName.toLocaleLowerCase()
    if (
      accounts.some(
        (account) =>
          account.id !== accountId &&
          account.name.trim().toLocaleLowerCase() === normalizedName,
      )
    ) {
      return 'An account with this name already exists.'
    }

    if (!accounts.some((account) => account.id === accountId)) {
      return 'The selected bank account could not be found.'
    }

    commitAccounts(
      accounts.map((account) =>
        account.id === accountId ? { ...account, name: trimmedName } : account,
      ),
    )
    return null
  }

  function handleDeleteBank(accountId: string) {
    if (accountId === CASH_ACCOUNT_ID) return 'Cash cannot be deleted.'
    if (!accounts.some((account) => account.id === accountId)) {
      return 'The selected bank account could not be found.'
    }

    const nextAccounts = accounts.filter(
      (account) => account.id !== accountId,
    )
    const nextExpenses = expenses.map((expense) =>
      expense.accountId === accountId
        ? { ...expense, accountId: null }
        : expense,
    )

    commitLedger(nextExpenses, nextAccounts)
    setSelectedAccountId(CASH_ACCOUNT_ID)
    setEditingExpense((currentExpense) =>
      currentExpense?.accountId === accountId
        ? { ...currentExpense, accountId: null }
        : currentExpense,
    )
    return null
  }

  function handleAddFunds(amount: number) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return 'Enter an amount greater than zero.'
    }

    if (!accounts.some((account) => account.id === selectedAccountId)) {
      return 'Select a valid account before adding money.'
    }

    commitAccounts(
      accounts.map((account) =>
        account.id === selectedAccountId
          ? { ...account, balance: account.balance + amount }
          : account,
      ),
    )
    return null
  }

  function handleSave(expense: Expense) {
    const previousExpense = expenses.find(
      (currentExpense) => currentExpense.id === expense.id,
    )
    const nextExpenses = previousExpense
      ? expenses.map((currentExpense) =>
          currentExpense.id === expense.id ? expense : currentExpense,
        )
      : [expense, ...expenses]

    let nextAccounts = accounts
    if (previousExpense?.accountId) {
      nextAccounts = adjustBalance(
        nextAccounts,
        previousExpense.accountId,
        previousExpense.amount,
      )
    }
    nextAccounts = adjustBalance(
      nextAccounts,
      expense.accountId,
      -expense.amount,
    )

    commitLedger(nextExpenses, nextAccounts)
    setEditingExpense(null)
  }

  function handleDelete(id: string) {
    const deletedExpense = expenses.find((expense) => expense.id === id)
    const nextAccounts = deletedExpense?.accountId
      ? adjustBalance(accounts, deletedExpense.accountId, deletedExpense.amount)
      : accounts

    commitLedger(
      expenses.filter((expense) => expense.id !== id),
      nextAccounts,
    )

    if (editingExpense?.id === id) {
      setEditingExpense(null)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">
          G
        </div>
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>Gastos Nanaman Ampota</h1>
        </div>
      </header>

      {(expenseStorageError || accountStorageError) && (
        <p className="storage-warning" role="alert">
          Local storage warning:{' '}
          {[expenseStorageError, accountStorageError]
            .filter((error): error is string => error !== null)
            .join(' ')}{' '}
          Changes may not survive a refresh.
        </p>
      )}

      <main className="app-layout">
        <ExpenseForm
          key={editingExpense?.id ?? 'new'}
          accounts={accounts}
          expenseToEdit={editingExpense}
          onSave={handleSave}
          onCancel={() => setEditingExpense(null)}
        />
        <div className="results-column">
          <AccountCard
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onAccountChange={setSelectedAccountId}
            onAddBank={handleAddBank}
            onRenameBank={handleRenameBank}
            onDeleteBank={handleDeleteBank}
            onAddFunds={handleAddFunds}
          />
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
