import React from 'react'
import { FileText, Award, Layers, Clipboard } from 'lucide-react'

export default function KPICards({
  stats,
  activeCategory,
  onSelectCategory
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

  return (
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
  )
}
