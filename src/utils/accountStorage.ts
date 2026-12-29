import { CASH_ACCOUNT_ID } from '../types/account'
import type { Account } from '../types/account'

const STORAGE_KEY = 'pennywise.accounts'

type AccountStorageResult = {
  accounts: Account[]
  error: string | null
}

function createCashAccount(): Account {
  return { id: CASH_ACCOUNT_ID, name: 'Cash', balance: 0 }
}

function isAccount(value: unknown): value is Account {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || !('name' in value) || !('balance' in value)) {
    return false
  }

  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    typeof value.name !== 'string' ||
    value.name.trim().length === 0 ||
    typeof value.balance !== 'number' ||
    !Number.isFinite(value.balance)
  ) {
    return false
  }

  const normalizedName = value.name.trim().toLocaleLowerCase()
  return value.id !== CASH_ACCOUNT_ID
    ? normalizedName !== 'cash'
    : value.name === 'Cash'
}

function isAccountList(value: unknown): value is Account[] {
  if (!Array.isArray(value) || !value.every(isAccount)) return false

  const ids = new Set<string>()
  const names = new Set<string>()
  return value.every((account) => {
    const normalizedName = account.name.trim().toLocaleLowerCase()
    if (ids.has(account.id) || names.has(normalizedName)) return false

    ids.add(account.id)
    names.add(normalizedName)
    return true
  })
}

function ensureCashAccount(accounts: Account[]): Account[] {
  const cashAccount =
    accounts.find((account) => account.id === CASH_ACCOUNT_ID) ??
    createCashAccount()

  return [
    cashAccount,
    ...accounts.filter((account) => account.id !== CASH_ACCOUNT_ID),
  ]
}

export function loadAccounts(): AccountStorageResult {
  try {
    const savedAccounts = window.localStorage.getItem(STORAGE_KEY)
    if (savedAccounts === null) {
      return { accounts: [createCashAccount()], error: null }
    }

    const parsed: unknown = JSON.parse(savedAccounts)
    if (!isAccountList(parsed)) {
      return {
        accounts: [createCashAccount()],
        error: 'The saved account data is invalid and could not be loaded.',
      }
    }

    return { accounts: ensureCashAccount(parsed), error: null }
  } catch (error) {
    const details =
      error instanceof Error ? error.message : 'An unknown storage error occurred.'
    return {
      accounts: [createCashAccount()],
      error: `Could not read accounts from this browser: ${details}`,
    }
  }
}

export function saveAccounts(accounts: Account[]): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts))
    return null
  } catch (error) {
    const details =
      error instanceof Error ? error.message : 'An unknown storage error occurred.'
    return `Could not save accounts in this browser: ${details}`
  }
}
