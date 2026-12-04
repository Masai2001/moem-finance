import { Avatar } from './avatar.tsx'
import { categoryLabel, t } from './lib/i18n.ts'
import { formatMoney } from './lib/money.ts'
import type { CatRow, TrendPoint } from './lib/stats.ts'

export function CategoryBars({ rows, empty }: { rows: CatRow[]; empty: string }) {
  if (!rows.length) return <p className="muted">{empty}</p>
  const max = Math.max(...rows.map((row) => row.cents), 1)
  return (
    <ul className="bars">
      {rows.map((row) => (
        <li key={row.id}>
          <div className="row-between">
            <span className="chip" style={{ paddingLeft: 4 }}>{row.icon ? <Avatar icon={row.icon} color={row.color} label={categoryLabel(row.id, row.name)} size={22} /> : null}{categoryLabel(row.id, row.name)}</span>
            <span className="money">{formatMoney(row.cents)}</span>
          </div>
          <div className="track" aria-hidden="true">
            <div className="fill" style={{ width: `${Math.max(4, (row.cents / max) * 100)}%`, background: row.color }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function TrendChart({ points, title }: { points: TrendPoint[]; title: string }) {
  const alive = points.some((point) => point.income > 0 || point.expense > 0)
  if (!alive) return <p className="muted">{t('chart.empty')}</p>
  const max = Math.max(...points.flatMap((point) => [point.income, point.expense]), 1)
  const label = points.map((point) => t('chart.point', { label: point.label, income: formatMoney(point.income), expense: formatMoney(point.expense) })).join('. ')
  if (points.length > 12) return <LineChart points={points} max={max} title={title} label={label} />
  const slot = points.length <= 8 ? 44 : 28
  const width = Math.max(320, points.length * slot + 24)
  const base = 132
  const height = 168
  return (
    <div className="chart-scroll">
      <svg role="img" aria-label={`${title}. ${label}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {points.map((point, index) => {
          const x = 12 + index * slot
          const expenseH = (point.expense / max) * 100
          const incomeH = (point.income / max) * 100
          return (
            <g key={point.key}>
              <rect x={x} y={base - expenseH} width={12} height={expenseH} rx={3} fill="#e07a4c" />
              <rect x={x + 14} y={base - incomeH} width={12} height={incomeH} rx={3} fill="#1f9d6a" />
              <text x={x + 12} y={152} textAnchor="middle" fontSize="10" fill="currentColor">{point.label}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function LineChart({ points, max, title, label }: { points: TrendPoint[]; max: number; title: string; label: string }) {
  const width = 340
  const base = 132
  const pathFor = (key: 'income' | 'expense') => points.map((point, index) => {
    const x = 16 + (index * (width - 32)) / Math.max(1, points.length - 1)
    const y = base - (point[key] / max) * 108
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  const step = Math.ceil(points.length / 6)
  return (
    <svg role="img" aria-label={`${title}. ${label}`} width="100%" viewBox={`0 0 ${width} 168`}>
      <path d={pathFor('expense')} fill="none" stroke="#e07a4c" strokeWidth="2.5" />
      <path d={pathFor('income')} fill="none" stroke="#1f9d6a" strokeWidth="2.5" />
      {points.map((point, index) => index % step === 0 ? (
        <text key={point.key} x={16 + (index * (width - 32)) / Math.max(1, points.length - 1)} y={154} textAnchor="middle" fontSize="10" fill="currentColor">{point.label}</text>
      ) : null)}
    </svg>
  )
}

export function ChartLegend() {
  return (
    <div className="legend">
      <span><i className="swatch" style={{ background: '#e07a4c' }} />{t('chart.expenses')}</span>
      <span><i className="swatch" style={{ background: '#1f9d6a' }} />{t('chart.income')}</span>
    </div>
  )
}
