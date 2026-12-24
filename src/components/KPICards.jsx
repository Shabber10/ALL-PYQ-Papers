import React from 'react'
import { FileText, Award, Layers, Clipboard, Bookmark, CheckCircle2 } from 'lucide-react'

export default function KPICards({
  stats,
  activeCategory,
  onSelectCategory,
  savedCount,
  solvedCount
}) {
  const cards = [
    {
      key: '',
      tone: 'kpi-blue',
      label: 'Total PDF Papers',
      value: stats.total,
      icon: <FileText size={20} />,
    },
    {
      key: 'UPSC',
      tone: 'kpi-indigo',
      label: 'UPSC Papers',
      value: stats.upsc,
      icon: <Award size={20} />,
    },
    {
      key: 'JEE',
      tone: 'kpi-emerald',
      label: 'JEE & NEET',
      value: stats.competitive,
      icon: <Layers size={20} />,
    },
    {
      key: 'Boards',
      tone: 'kpi-amber',
      label: 'Board Papers',
      value: stats.boards,
      icon: <Clipboard size={20} />,
    }
  ]

  const solvedPct = stats.total > 0 ? Math.min(100, Math.round((solvedCount / stats.total) * 100)) : 0

  return (
    <>
      <div className="kpi-grid">
        {cards.map((card) => {
          const isActive =
            card.key === ''
              ? activeCategory === ''
              : card.key === 'JEE'
                ? activeCategory === 'JEE' || activeCategory === 'NEET'
                : activeCategory === card.key

          return (
            <button
              key={card.label}
              type="button"
              className={`kpi-card ${card.tone} ${isActive ? 'active' : ''}`}
              onClick={() => onSelectCategory(card.key)}
            >
              <div className="kpi-icon-wrapper">{card.icon}</div>
              <div className="kpi-info">
                <span className="kpi-label">{card.label}</span>
                <span className="kpi-value">{card.value.toLocaleString()}</span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="progress-strip">
        <div className="progress-metrics">
          <span className="progress-metric">
            <CheckCircle2 size={16} color="var(--emerald-text)" />
            Solved: {solvedCount} / {stats.total.toLocaleString()} ({solvedPct}%)
          </span>
          <span className="progress-metric">
            <Bookmark size={16} color="var(--amber-text)" />
            Bookmarked: {savedCount}
          </span>
        </div>
        <div className="progress-bar-track" aria-label="Solved progress">
          <div className="progress-bar-fill" style={{ width: `${solvedPct}%` }} />
        </div>
      </div>
    </>
  )
}
