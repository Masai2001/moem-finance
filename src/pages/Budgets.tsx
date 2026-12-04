import { useState } from 'react'
import { BrandLockup } from '../brand.tsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useFinance } from '../finance.tsx'
import { categoryLabel, sideLabel, t } from '../lib/i18n.ts'
import { saveBudget } from '../lib/db.ts'
import { addMonthsKey, formatMonth, monthKey, todayISO } from '../lib/dates.ts'
import { formatAmountInput, formatMoney, parseAmountToCents } from '../lib/money.ts'
import { spentInMonth } from '../lib/stats.ts'
import type { Budget, Category } from '../lib/types.ts'

export function BudgetsPage() {
  const finance = useFinance()
  const [month, setMonth] = useState(monthKey(todayISO()))
  const personal = finance.categories.filter((category) => category.type === 'gasto' && category.scope !== 'negocio' && category.archived === 0)
  const business = finance.categories.filter((category) => category.type === 'gasto' && category.scope === 'negocio' && category.archived === 0)
  return (
    <div className="page">
      <header className="topbar">
        <div>
          <BrandLockup />
          <h1>{t('budgets.title')}</h1>
        </div>
      </header>
      <div className="period-nav">
        <button className="icon-btn" type="button" aria-label={t('budgets.prev')} onClick={() => setMonth((current) => addMonthsKey(current, -1))}><ChevronLeft /></button>
        <strong>{formatMonth(month)}</strong>
        <button className="icon-btn" type="button" aria-label={t('budgets.next')} onClick={() => setMonth((current) => addMonthsKey(current, 1))}><ChevronRight /></button>
      </div>
      <p className="muted">{t('budgets.hint')}</p>
      <Section title={sideLabel('personal')} categories={personal} month={month} finance={finance} />
      <Section title={sideLabel('negocio')} categories={business} month={month} finance={finance} />
    </div>
  )
}

function Section({ title, categories, month, finance }: { title: string; categories: Category[]; month: string; finance: ReturnType<typeof useFinance> }) {
  return (
    <section className="stack">
      <h2>{title}</h2>
      {categories.map((category) => {
        const budget = finance.budgets.find((item) => item.categoryId === category.id && item.month === month)
        return (
          <BudgetRow
            key={`${category.id}:${month}:${budget?.amountCents ?? 0}`}
            category={category}
            month={month}
            spent={spentInMonth(finance.transactions, category.id, month)}
            budget={budget}
            onError={(message) => finance.notify(message)}
          />
        )
      })}
    </section>
  )
}

function BudgetRow({ category, month, spent, budget, onError }: { category: Category; month: string; spent: number; budget?: Budget; onError: (message: string) => void }) {
  const [value, setValue] = useState(budget ? formatAmountInput(budget.amountCents) : '')
  const cap = budget?.amountCents ?? 0
  const over = cap > 0 && spent > cap
  const width = cap > 0 ? Math.min(100, Math.round((spent / cap) * 100)) : 0
  async function save() {
    const id = `${month}:${category.id}`
    if (!value.trim()) {
      await saveBudget(null, id)
      return
    }
    const cents = parseAmountToCents(value)
    if (cents == null) {
      onError(t('budgets.invalid'))
      return
    }
    await saveBudget({ id, categoryId: category.id, month, amountCents: cents }, id)
  }
  return (
    <div className="card">
      <div className="row-between">
        <strong>{categoryLabel(category.id, category.name)}</strong>
        <span className="money">{formatMoney(spent)}</span>
      </div>
      <div className="track" aria-hidden="true">
        <div className="fill" style={{ width: `${width}%`, background: over ? '#9d3b28' : '#0e6b4f' }} />
      </div>
      <p className="muted">{cap > 0 ? (over ? t('budgets.over', { money: formatMoney(spent - cap) }) : t('budgets.left', { money: formatMoney(cap - spent) })) : t('budgets.none')}</p>
      <label className="field-block">{t('budgets.cap')}
        <input className="field" inputMode="decimal" value={value} placeholder="0.00" onChange={(event) => setValue(event.target.value)} onBlur={() => void save()} />
      </label>
    </div>
  )
}
