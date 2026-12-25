import React from 'react'
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ExternalLink,
  Download,
  Eye,
  Bookmark,
  CheckCircle2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react'
import { getCdnUrl } from '../utils/urls'

function SortIcon({ field, sortConfig }) {
  if (sortConfig.key !== field) return <ArrowUpDown size={13} />
  return sortConfig.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />
}

export default function Table({
  papers,
  selectedPaper,
  onSelectPaper,
  currentPage,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  sortConfig,
  onSort,
  savedIds,
  solvedIds,
  onToggleSave,
  onToggleSolved,
  onPreview,
  title = 'Exam Papers'
}) {
  const totalPages = Math.max(1, Math.ceil(papers.length / itemsPerPage))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * itemsPerPage
  const paginatedPapers = papers.slice(startIndex, startIndex + itemsPerPage)

  const getCategoryBadgeClass = (category) => {
    switch (category.toLowerCase()) {
      case 'boards':
        return 'badge badge-boards'
      case 'upsc':
        return 'badge badge-upsc'
      case 'jee':
        return 'badge badge-jee'
      case 'neet':
        return 'badge badge-neet'
      default:
        return 'badge'
    }
  }

  return (
    <div className="table-card">
      <div className="table-header-toolbar">
        <div className="table-title-group">
          <h2 className="table-title">{title}</h2>
          <span className="table-count-badge">
            {papers.length.toLocaleString()} {papers.length === 1 ? 'paper' : 'papers'}
          </span>
        </div>

        <label className="per-page-wrap">
          <span>Rows</span>
          <select
            className="per-page-select"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          >
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
      </div>

      {/* Desktop / Tablet Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => onSort('subject')}>
                  <span>Paper Subject</span>
                  <SortIcon field="subject" sortConfig={sortConfig} />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => onSort('category')}>
                  <span>Category</span>
                  <SortIcon field="category" sortConfig={sortConfig} />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => onSort('subcategory')}>
                  <span>Subcategory</span>
                  <SortIcon field="subcategory" sortConfig={sortConfig} />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => onSort('year')}>
                  <span>Year</span>
                  <SortIcon field="year" sortConfig={sortConfig} />
                </button>
              </th>
              <th>
                <button type="button" className="sort-th-btn" onClick={() => onSort('size_mb')}>
                  <span>Size</span>
                  <SortIcon field="size_mb" sortConfig={sortConfig} />
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPapers.length > 0 ? (
              paginatedPapers.map((paper) => {
                const isSaved = savedIds.has(paper.id)
                const isSolved = solvedIds.has(paper.id)
                const cdnUrl = getCdnUrl(paper.download_url, paper.size_mb)

                return (
                  <tr
                    key={paper.id}
                    className={selectedPaper?.id === paper.id ? 'selected' : ''}
                    onClick={() => onSelectPaper(paper)}
                  >
                    <td className="paper-name-cell" title={paper.subject}>
                      {paper.subject}
                    </td>
                    <td>
                      <span className={getCategoryBadgeClass(paper.category)}>
                        {paper.category}
                      </span>
                    </td>
                    <td>{paper.subcategory}</td>
                    <td>
                      <span className="badge-mono">{paper.year}</span>
                    </td>
                    <td>
                      <span className="badge-mono">
                        {paper.size_mb > 0 ? `${paper.size_mb} MB` : 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`icon-action-btn ${isSaved ? 'saved' : ''}`}
                          onClick={() => onToggleSave(paper.id)}
                          title={isSaved ? 'Remove bookmark' : 'Bookmark paper'}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark paper'}
                        >
                          <Bookmark size={14} />
                        </button>
                        <button
                          type="button"
                          className={`icon-action-btn ${isSolved ? 'solved' : ''}`}
                          onClick={() => onToggleSolved(paper.id)}
                          title={isSolved ? 'Mark as unsolved' : 'Mark as solved'}
                          aria-label={isSolved ? 'Mark as unsolved' : 'Mark as solved'}
                        >
                          <CheckCircle2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onPreview(paper)}
                          title="Preview PDF in app"
                        >
                          <Eye size={13} />
                          <span>Preview</span>
                        </button>
                        <a
                          className="icon-action-btn"
                          href={cdnUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open in new tab"
                          aria-label="Open in new tab"
                        >
                          <ExternalLink size={14} />
                        </a>
                        <a
                          className="icon-action-btn"
                          href={paper.download_url}
                          download={paper.filename}
                          title="Download PDF"
                          aria-label="Download PDF"
                        >
                          <Download size={14} />
                        </a>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  No papers found matching your current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="mobile-paper-list">
        {paginatedPapers.length > 0 ? (
          paginatedPapers.map((paper) => {
            const isSaved = savedIds.has(paper.id)
            const isSolved = solvedIds.has(paper.id)
            const cdnUrl = getCdnUrl(paper.download_url, paper.size_mb)

            return (
              <div
                key={paper.id}
                className={`mobile-paper-card ${selectedPaper?.id === paper.id ? 'selected' : ''}`}
                onClick={() => onSelectPaper(paper)}
              >
                <div className="mobile-card-top">
                  <span className="mobile-card-title">{paper.subject}</span>
                  <span className={getCategoryBadgeClass(paper.category)}>{paper.category}</span>
                </div>
                <div className="mobile-card-meta">
                  <span>{paper.subcategory}</span>
                  <span className="badge-mono">{paper.year}</span>
                  <span className="badge-mono">
                    {paper.size_mb > 0 ? `${paper.size_mb} MB` : 'N/A'}
                  </span>
                </div>
                <div className="mobile-card-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`icon-action-btn ${isSaved ? 'saved' : ''}`}
                    onClick={() => onToggleSave(paper.id)}
                    aria-label="Bookmark"
                  >
                    <Bookmark size={14} />
                  </button>
                  <button
                    type="button"
                    className={`icon-action-btn ${isSolved ? 'solved' : ''}`}
                    onClick={() => onToggleSolved(paper.id)}
                    aria-label="Mark solved"
                  >
                    <CheckCircle2 size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onPreview(paper)}
                  >
                    <Eye size={13} />
                    <span>Preview</span>
                  </button>
                  <a
                    className="btn btn-secondary btn-sm"
                    href={cdnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={13} />
                    <span>Open</span>
                  </a>
                  <a
                    className="btn btn-secondary btn-sm"
                    href={paper.download_url}
                    download={paper.filename}
                  >
                    <Download size={13} />
                  </a>
                </div>
              </div>
            )
          })
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No papers found matching your current filters.
          </div>
        )}
      </div>

      {papers.length > 0 && (
        <div className="pagination-container">
          <span className="pagination-info">
            Showing <strong>{startIndex + 1}</strong> to{' '}
            <strong>{Math.min(startIndex + itemsPerPage, papers.length)}</strong> of{' '}
            <strong>{papers.length.toLocaleString()}</strong>
          </span>

          <div className="pagination-buttons">
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(1)}
              disabled={safePage === 1}
              title="First Page"
              aria-label="First Page"
            >
              <ChevronsLeft size={16} />
            </button>
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(safePage - 1)}
              disabled={safePage === 1}
              title="Previous Page"
              aria-label="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="page-pill">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(safePage + 1)}
              disabled={safePage === totalPages}
              title="Next Page"
              aria-label="Next Page"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="pagination-btn"
              onClick={() => onPageChange(totalPages)}
              disabled={safePage === totalPages}
              title="Last Page"
              aria-label="Last Page"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
