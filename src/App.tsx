import { useMemo, useState, type FormEvent } from 'react'
import './App.css'

type Role = 'viewer' | 'admin'

type TxnType = 'income' | 'expense'

type Transaction = {
  id: string
  date: string
  description: string
  category: string
  amount: number
  type: TxnType
}

const seedTransactions: Transaction[] = [
  {
    id: 't1',
    date: '2026-03-02',
    description: 'Payroll',
    category: 'Salary',
    amount: 5200,
    type: 'income',
  },
  {
    id: 't2',
    date: '2026-03-04',
    description: 'Rent',
    category: 'Housing',
    amount: 1650,
    type: 'expense',
  },
  {
    id: 't3',
    date: '2026-03-06',
    description: 'Groceries',
    category: 'Food',
    amount: 210,
    type: 'expense',
  },
  {
    id: 't4',
    date: '2026-03-08',
    description: 'ETF Contribution',
    category: 'Investments',
    amount: 600,
    type: 'expense',
  },
  {
    id: 't5',
    date: '2026-03-12',
    description: 'Freelance Project',
    category: 'Side Income',
    amount: 1200,
    type: 'income',
  },
  {
    id: 't6',
    date: '2026-03-15',
    description: 'Dining',
    category: 'Food',
    amount: 96,
    type: 'expense',
  },
  {
    id: 't7',
    date: '2026-03-18',
    description: 'Utilities',
    category: 'Housing',
    amount: 140,
    type: 'expense',
  },
  {
    id: 't8',
    date: '2026-02-27',
    description: 'Bonus',
    category: 'Salary',
    amount: 900,
    type: 'income',
  },
  {
    id: 't9',
    date: '2026-02-21',
    description: 'Gym Membership',
    category: 'Health',
    amount: 55,
    type: 'expense',
  },
  {
    id: 't10',
    date: '2026-02-14',
    description: 'Flight',
    category: 'Travel',
    amount: 480,
    type: 'expense',
  },
]

const categories = ['All', 'Salary', 'Side Income', 'Housing', 'Food', 'Travel', 'Health', 'Investments']

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
  }).format(new Date(value))

const toMonthKey = (value: string) => value.slice(0, 7)

function App() {
  const [role, setRole] = useState<Role>('viewer')
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | TxnType>('all')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formState, setFormState] = useState<Omit<Transaction, 'id'>>({
    date: '2026-03-20',
    description: '',
    category: 'Food',
    amount: 0,
    type: 'expense',
  })

  const totals = useMemo(() => {
    const income = transactions
      .filter((txn) => txn.type === 'income')
      .reduce((acc, txn) => acc + txn.amount, 0)
    const expenses = transactions
      .filter((txn) => txn.type === 'expense')
      .reduce((acc, txn) => acc + txn.amount, 0)

    return {
      income,
      expenses,
      balance: income - expenses,
    }
  }, [transactions])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return transactions
      .filter((txn) => (typeFilter === 'all' ? true : txn.type === typeFilter))
      .filter((txn) => (categoryFilter === 'All' ? true : txn.category === categoryFilter))
      .filter((txn) => {
        if (!query) return true
        return (
          txn.description.toLowerCase().includes(query) ||
          txn.category.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        if (sortBy === 'amount') {
          return b.amount - a.amount
        }
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      })
  }, [transactions, search, typeFilter, categoryFilter, sortBy])

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>()
    transactions
      .filter((txn) => txn.type === 'expense')
      .forEach((txn) => {
        map.set(txn.category, (map.get(txn.category) ?? 0) + txn.amount)
      })
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [transactions])

  const monthlyNet = useMemo(() => {
    const map = new Map<string, number>()
    transactions.forEach((txn) => {
      const key = toMonthKey(txn.date)
      const delta = txn.type === 'income' ? txn.amount : -txn.amount
      map.set(key, (map.get(key) ?? 0) + delta)
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([key, value]) => ({ key, value }))
  }, [transactions])

  const highestCategory = expensesByCategory[0]

  const handleEdit = (txn: Transaction) => {
    setEditingId(txn.id)
    setFormState({
      date: txn.date,
      description: txn.description,
      category: txn.category,
      amount: txn.amount,
      type: txn.type,
    })
  }

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!formState.description.trim()) return
    if (formState.amount <= 0) return

    if (editingId) {
      setTransactions((prev) =>
        prev.map((txn) =>
          txn.id === editingId ? { ...txn, ...formState } : txn,
        ),
      )
      setEditingId(null)
    } else {
      setTransactions((prev) => [
        {
          id: `t${prev.length + 1}-${Date.now()}`,
          ...formState,
        },
        ...prev,
      ])
    }

    setFormState((prev) => ({
      ...prev,
      description: '',
      amount: 0,
    }))
  }

  const handleFormReset = () => {
    setEditingId(null)
    setFormState({
      date: '2026-03-20',
      description: '',
      category: 'Food',
      amount: 0,
      type: 'expense',
    })
  }

  const trendMax = Math.max(...monthlyNet.map((item) => item.value), 1)
  const trendMin = Math.min(...monthlyNet.map((item) => item.value), 0)
  const trendRange = trendMax - trendMin || 1

  const trendPoints = monthlyNet
    .map((item, index) => {
      const x = (index / (monthlyNet.length - 1 || 1)) * 260 + 20
      const y = 90 - ((item.value - trendMin) / trendRange) * 70 + 20
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="dashboard">
      <header className="topbar">
        <div>
          <p className="eyebrow">Finance dashboard</p>
          <h1>Flowline Money</h1>
          <p className="subtext">Track balance, spending, and trends in one place.</p>
        </div>
        <div className="role-switch">
          <label htmlFor="role">Role</label>
          <select id="role" value={role} onChange={(event) => setRole(event.target.value as Role)}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </header>

      <section className="summary">
        <div className="card">
          <p>Total balance</p>
          <h2>{formatCurrency(totals.balance)}</h2>
          <span className="tag up">+4.2% this month</span>
        </div>
        <div className="card">
          <p>Income</p>
          <h2>{formatCurrency(totals.income)}</h2>
          <span className="tag">Payroll and side work</span>
        </div>
        <div className="card">
          <p>Expenses</p>
          <h2>{formatCurrency(totals.expenses)}</h2>
          <span className="tag down">-3.1% from Feb</span>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Balance trend</h3>
            <p>Net movement over recent months</p>
          </div>
          <div className="trend">
            {monthlyNet.length === 0 ? (
              <p className="empty">No trend data yet.</p>
            ) : (
              <svg viewBox="0 0 320 140" role="img" aria-label="Balance trend">
                <defs>
                  <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polyline
                  points={trendPoints}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <polygon
                  points={`${trendPoints} 280,120 20,120`}
                  fill="url(#trendFill)"
                />
              </svg>
            )}
            <div className="trend-labels">
              {monthlyNet.map((item) => (
                <span key={item.key}>{item.key}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Spending breakdown</h3>
            <p>Top categories by outflow</p>
          </div>
          <div className="bars">
            {expensesByCategory.length === 0 ? (
              <p className="empty">No expense data yet.</p>
            ) : (
              expensesByCategory.map(([category, value]) => (
                <div key={category} className="bar-row">
                  <div>
                    <strong>{category}</strong>
                    <span>{formatCurrency(value)}</span>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${(value / expensesByCategory[0][1]) * 100}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="transactions">
        <div className="section-header">
          <div>
            <h3>Transactions</h3>
            <p>Search, filter, and sort activity</p>
          </div>
          <div className="controls">
            <input
              type="search"
              placeholder="Search description or category"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as 'all' | TxnType)}>
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as 'date' | 'amount')}>
              <option value="date">Newest</option>
              <option value="amount">Amount</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No transactions match the current filters.</div>
        ) : (
          <div className="table">
            <div className="table-head">
              <span>Date</span>
              <span>Description</span>
              <span>Category</span>
              <span>Type</span>
              <span className="right">Amount</span>
              <span className="right">Actions</span>
            </div>
            {filtered.map((txn) => (
              <div key={txn.id} className="table-row">
                <span>{formatDate(txn.date)}</span>
                <span>{txn.description}</span>
                <span>{txn.category}</span>
                <span className={`pill ${txn.type}`}>{txn.type}</span>
                <span className={`right amount ${txn.type}`}>
                  {txn.type === 'expense' ? '-' : '+'}{formatCurrency(txn.amount)}
                </span>
                <span className="right">
                  <button
                    className="ghost"
                    onClick={() => handleEdit(txn)}
                    disabled={role !== 'admin'}
                  >
                    Edit
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="insights">
        <div className="panel">
          <div className="panel-header">
            <h3>Insights</h3>
            <p>Helpful signals from your data</p>
          </div>
          <div className="insight-grid">
            <div>
              <h4>Highest spending category</h4>
              <p>{highestCategory ? `${highestCategory[0]} at ${formatCurrency(highestCategory[1])}` : 'No expenses yet.'}</p>
            </div>
            <div>
              <h4>Monthly comparison</h4>
              <p>
                {monthlyNet.length > 1
                  ? `Latest month net is ${formatCurrency(monthlyNet[monthlyNet.length - 1].value)}.`
                  : 'Add more transactions to compare months.'}
              </p>
            </div>
            <div>
              <h4>Income to expense ratio</h4>
              <p>
                {totals.expenses > 0
                  ? `${Math.round((totals.income / totals.expenses) * 100)}%`
                  : 'No expenses to compare.'}
              </p>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>{editingId ? 'Edit transaction' : 'Add transaction'}</h3>
            <p>{role === 'admin' ? 'Admins can update records.' : 'Switch to admin to edit.'}</p>
          </div>
          <form className="txn-form" onSubmit={handleFormSubmit}>
            <label>
              Date
              <input
                type="date"
                value={formState.date}
                onChange={(event) => setFormState((prev) => ({ ...prev, date: event.target.value }))}
                disabled={role !== 'admin'}
              />
            </label>
            <label>
              Description
              <input
                type="text"
                placeholder="What is this for"
                value={formState.description}
                onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
                disabled={role !== 'admin'}
              />
            </label>
            <label>
              Category
              <select
                value={formState.category}
                onChange={(event) => setFormState((prev) => ({ ...prev, category: event.target.value }))}
                disabled={role !== 'admin'}
              >
                {categories.filter((item) => item !== 'All').map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select
                value={formState.type}
                onChange={(event) => setFormState((prev) => ({ ...prev, type: event.target.value as TxnType }))}
                disabled={role !== 'admin'}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
            <label>
              Amount
              <input
                type="number"
                min="0"
                value={formState.amount}
                onChange={(event) => setFormState((prev) => ({ ...prev, amount: Number(event.target.value) }))}
                disabled={role !== 'admin'}
              />
            </label>
            <div className="form-actions">
              <button type="button" className="ghost" onClick={handleFormReset}>
                Reset
              </button>
              <button type="submit" disabled={role !== 'admin'}>
                {editingId ? 'Save changes' : 'Add transaction'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}

export default App
