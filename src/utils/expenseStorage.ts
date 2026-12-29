import { EXPENSE_CATEGORIES } from '../types/expense'
import type { Expense } from '../types/expense'

const STORAGE_KEY = 'pennywise.expenses'

type ExpenseStorageResult = {
  expenses: Expense[]
  error: string | null
}

function isExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || !('description' in value) || !('amount' in value)) {
    return false
  }
  if (!('category' in value) || !('date' in value)) return false
  if (
    'accountId' in value &&
    value.accountId !== null &&
    (typeof value.accountId !== 'string' || value.accountId.length === 0)
  ) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.description === 'string' &&
    value.description.trim().length > 0 &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    EXPENSE_CATEGORIES.some((category) => category === value.category) &&
    typeof value.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date)
  )
}

export function loadExpenses(): ExpenseStorageResult {
  try {
    const savedExpenses = window.localStorage.getItem(STORAGE_KEY)
    if (savedExpenses === null) return { expenses: [], error: null }

    const parsed: unknown = JSON.parse(savedExpenses)
    if (!Array.isArray(parsed) || !parsed.every(isExpense)) {
      return {
        expenses: [],
        error: 'The saved expense data is invalid and could not be loaded.',
      }
    }

    return { expenses: parsed, error: null }
  } catch (error) {
    const details =
      error instanceof Error ? error.message : 'An unknown storage error occurred.'
    return {
      expenses: [],
      error: `Could not read expenses from this browser: ${details}`,
    }
  }
}

export function saveExpenses(expenses: Expense[]): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    return null
  } catch (error) {
    const details =
      error instanceof Error ? error.message : 'An unknown storage error occurred.'
    return `Could not save expenses in this browser: ${details}`
  }
}
