import React from 'react'
import { Search, RotateCcw, X } from 'lucide-react'

const CATEGORIES = [
  { value: '', label: 'All Exams', cls: 'chip-all' },
  { value: 'Boards', label: 'Boards', cls: 'chip-boards' },
  { value: 'JEE', label: 'JEE', cls: 'chip-jee' },
  { value: 'NEET', label: 'NEET', cls: 'chip-neet' },
  { value: 'UPSC', label: 'UPSC', cls: 'chip-upsc' }
]

export default function FilterBar({
  filters,
  onFilterChange,
  onReset,
  availableSubcategories,
  availableSubjects,
  availableYears,
  searchInputRef
}) {
  return (
    <section className="filter-card" aria-label="Filter exam papers">
      <div className="chip-row">
        <div className="category-chips" role="group" aria-label="Quick category filter">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              className={`chip-btn ${cat.cls} ${filters.category === cat.value ? 'active' : ''}`}
              onClick={() => onFilterChange('category', cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="shortcut-hint">
          <span>Quick search</span>
          <kbd>/</kbd>
          <span>Close panel</span>
          <kbd>Esc</kbd>
        </div>
      </div>

      <div className="filter-grid">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="Search subject, board, year, or filename..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            aria-label="Search papers"
          />
          {filters.search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => onFilterChange('search', '')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          className="filter-select"
          value={filters.subcategory}
          onChange={(e) => onFilterChange('subcategory', e.target.value)}
          disabled={!filters.category && availableSubcategories.length === 0}
          aria-label="Filter by subcategory or board"
        >
          <option value="">All Boards / Streams</option>
          {availableSubcategories.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.subject}
          onChange={(e) => onFilterChange('subject', e.target.value)}
          aria-label="Filter by subject"
        >
          <option value="">All Subjects</option>
          {availableSubjects.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.year}
          onChange={(e) => onFilterChange('year', e.target.value)}
          aria-label="Filter by year"
        >
          <option value="">All Years</option>
          {availableYears.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          aria-label="Filter by study status"
        >
          <option value="">All Status</option>
          <option value="saved">Bookmarked</option>
          <option value="solved">Solved</option>
          <option value="unsolved">Unsolved</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          title="Reset all filters"
        >
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>
      </div>
    </section>
  )
}
