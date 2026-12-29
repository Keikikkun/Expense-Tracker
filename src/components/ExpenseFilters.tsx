import { EXPENSE_CATEGORIES } from '../types/expense'
import type { ExpenseCategory } from '../types/expense'

export type CategoryFilter = ExpenseCategory | 'all'

type MonthOption = {
  value: string
  label: string
}

type ExpenseFiltersProps = {
  months: MonthOption[]
  selectedMonth: string
  selectedCategory: CategoryFilter
  onMonthChange: (month: string) => void
  onCategoryChange: (category: CategoryFilter) => void
}

const categoryOptions: CategoryFilter[] = ['all', ...EXPENSE_CATEGORIES]

export function ExpenseFilters({
  months,
  selectedMonth,
  selectedCategory,
  onMonthChange,
  onCategoryChange,
}: ExpenseFiltersProps) {
  return (
    <section className="panel filters-panel" aria-labelledby="filters-title">
      <h2 id="filters-title">Filter expenses</h2>
      <div className="filter-fields">
        <label className="filter-field" htmlFor="month-filter">
          Month
          <select
            id="month-filter"
            value={selectedMonth}
            onChange={(event) => onMonthChange(event.target.value)}
          >
            <option value="all">All months</option>
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field" htmlFor="category-filter">
          Category
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(event) => {
              const selectedCategory = categoryOptions.find(
                (category) => category === event.target.value,
              )
              if (selectedCategory) onCategoryChange(selectedCategory)
            }}
          >
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category === 'all' ? 'All categories' : category}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
