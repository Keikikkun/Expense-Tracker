import { useState } from 'react'
import type { FormEvent } from 'react'
import { CASH_ACCOUNT_ID } from '../types/account'
import type { Account } from '../types/account'
import { formatCurrency } from '../utils/formatCurrency'

type AccountCardProps = {
  accounts: Account[]
  selectedAccountId: string
  onAccountChange: (accountId: string) => void
  onAddBank: (name: string) => string | null
  onRenameBank: (accountId: string, name: string) => string | null
  onDeleteBank: (accountId: string) => string | null
  onAddFunds: (amount: number) => string | null
}

export function AccountCard({
  accounts,
  selectedAccountId,
  onAccountChange,
  onAddBank,
  onRenameBank,
  onDeleteBank,
  onAddFunds,
}: AccountCardProps) {
  const [amount, setAmount] = useState('')
  const [bankName, setBankName] = useState('')
  const [renameName, setRenameName] = useState('')
  const [showBankForm, setShowBankForm] = useState(false)
  const [showRenameForm, setShowRenameForm] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const selectedAccount = accounts.find(
    (account) => account.id === selectedAccountId,
  )

  function handleAddFunds(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedAmount = Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter an amount greater than zero.')
      return
    }

    const error = onAddFunds(parsedAmount)
    if (error) {
      setFormError(error)
      return
    }

    setAmount('')
    setFormError(null)
  }

  function handleAddBank(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const error = onAddBank(bankName)
    if (error) {
      setFormError(error)
      return
    }

    setBankName('')
    setShowBankForm(false)
    setFormError(null)
    setSuccessMessage(null)
  }

  function handleRenameBank(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedAccount || selectedAccount.id === CASH_ACCOUNT_ID) {
      setFormError('Select a bank account to rename.')
      return
    }

    const error = onRenameBank(selectedAccount.id, renameName)
    if (error) {
      setFormError(error)
      return
    }

    setRenameName('')
    setShowRenameForm(false)
    setFormError(null)
    setSuccessMessage('Bank account renamed.')
  }

  function handleDeleteBank() {
    if (!selectedAccount || selectedAccount.id === CASH_ACCOUNT_ID) {
      setFormError('Select a bank account to delete.')
      return
    }

    const accountName = selectedAccount.name
    const confirmed = window.confirm(
      `Delete ${accountName}? Its balance will be discarded, and its expenses will become unlinked.`,
    )
    if (!confirmed) return

    const error = onDeleteBank(selectedAccount.id)
    if (error) {
      setFormError(error)
      return
    }

    setAmount('')
    setBankName('')
    setRenameName('')
    setShowBankForm(false)
    setShowRenameForm(false)
    setFormError(null)
    setSuccessMessage(`${accountName} was deleted. Its balance was discarded.`)
  }

  return (
    <section className="panel account-panel" aria-labelledby="accounts-title">
      <div className="panel-heading account-heading">
        <div>
          <p className="eyebrow">CASH AND SAVINGS</p>
          <h2 id="accounts-title">Accounts</h2>
        </div>
      </div>

      <label className="account-field" htmlFor="account-select">
        Account
        <select
          id="account-select"
          value={selectedAccountId}
          onChange={(event) => {
            onAccountChange(event.target.value)
            setShowBankForm(false)
            setShowRenameForm(false)
            setFormError(null)
            setSuccessMessage(null)
          }}
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>

      {selectedAccount ? (
        <div className="account-balance">
          <span>Current balance</span>
          <strong>{formatCurrency(selectedAccount.balance)}</strong>
        </div>
      ) : (
        <p className="account-error" role="alert">
          The selected account could not be found.
        </p>
      )}

      <form className="account-fund-form" onSubmit={handleAddFunds}>
        <label className="account-field" htmlFor="account-amount">
          Amount to add (PHP)
          <input
            id="account-amount"
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            min="0.01"
            step="0.01"
            required
          />
        </label>
        <button className="button button-primary" type="submit">
          Add
        </button>
      </form>

      <div className="account-management-actions">
        <button
          className="account-add-bank"
          type="button"
          onClick={() => {
            setShowBankForm((isVisible) => !isVisible)
            setShowRenameForm(false)
            setFormError(null)
            setSuccessMessage(null)
          }}
        >
          {showBankForm ? 'Cancel' : 'Add bank'}
        </button>
        {selectedAccount && selectedAccount.id !== CASH_ACCOUNT_ID && (
          <>
            <button
              className="account-rename-bank"
              type="button"
              onClick={() => {
                setRenameName(selectedAccount.name)
                setShowRenameForm((isVisible) => !isVisible)
                setShowBankForm(false)
                setFormError(null)
                setSuccessMessage(null)
              }}
            >
              {showRenameForm ? 'Cancel rename' : 'Rename bank'}
            </button>
            <button
              className="account-delete-bank"
              type="button"
              onClick={handleDeleteBank}
            >
              Delete bank
            </button>
          </>
        )}
      </div>

      {showBankForm && (
        <form className="bank-form" onSubmit={handleAddBank}>
          <label className="account-field" htmlFor="bank-name">
            Bank account name
            <input
              id="bank-name"
              type="text"
              value={bankName}
              onChange={(event) => setBankName(event.target.value)}
              placeholder="e.g. Savings 1"
              maxLength={50}
              required
            />
          </label>
          <button className="button button-secondary" type="submit">
            Create bank
          </button>
        </form>
      )}

      {showRenameForm && selectedAccount && (
        <form className="bank-form" onSubmit={handleRenameBank}>
          <label className="account-field" htmlFor="rename-bank-name">
            New bank account name
            <input
              id="rename-bank-name"
              type="text"
              value={renameName}
              onChange={(event) => setRenameName(event.target.value)}
              maxLength={50}
              required
            />
          </label>
          <button className="button button-secondary" type="submit">
            Save name
          </button>
        </form>
      )}

      {formError && (
        <p className="account-error" role="alert">
          {formError}
        </p>
      )}
      {successMessage && (
        <p className="account-success" role="status">
          {successMessage}
        </p>
      )}
    </section>
  )
}
