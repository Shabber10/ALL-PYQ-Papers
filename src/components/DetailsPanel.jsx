import React, { useState } from 'react'
import {
  X,
  ExternalLink,
  Download,
  Eye,
  Bookmark,
  CheckCircle2,
  Share2,
  Check,
  Clock
} from 'lucide-react'
import { getCdnUrl } from '../utils/urls'

export default function DetailsPanel({
  paper,
  onClose,
  isSaved,
  isSolved,
  onToggleSave,
  onToggleSolved,
  onPreview,
  recentPapers,
  onSelectPaper
}) {
  const [copied, setCopied] = useState(false)

  if (!paper) return null

  const cdnUrl = getCdnUrl(paper.download_url, paper.size_mb)

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/papers/${encodeURIComponent(String(paper.id))}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback if clipboard is unavailable
      window.prompt('Copy paper link:', shareUrl)
    }
  }

  return (
    <aside className="details-panel" aria-label="Paper details">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">{paper.subject}</h3>
          <span className="badge-mono">ID #{paper.id}</span>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close details panel"
        >
          <X size={17} />
        </button>
      </div>

      <div className="panel-content">
        <div className="panel-status-row">
          <button
            type="button"
            className={`btn btn-secondary ${isSaved ? 'saved' : ''}`}
            style={
              isSaved
                ? {
                    background: 'var(--amber-bg)',
                    color: 'var(--amber-text)',
                    borderColor: 'var(--amber-border)'
                  }
                : undefined
            }
            onClick={() => onToggleSave(paper.id)}
          >
            <Bookmark size={15} />
            <span>{isSaved ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            style={
              isSolved
                ? {
                    background: 'var(--emerald-bg)',
                    color: 'var(--emerald-text)',
                    borderColor: 'var(--emerald-border)'
                  }
                : undefined
            }
            onClick={() => onToggleSolved(paper.id)}
          >
            <CheckCircle2 size={15} />
            <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
          </button>
        </div>

        <div className="meta-grid">
          <div className="meta-group">
            <span className="meta-label">Category</span>
            <span className="meta-value">{paper.category}</span>
          </div>

          <div className="meta-group">
            <span className="meta-label">Subcategory</span>
            <span className="meta-value">{paper.subcategory}</span>
          </div>

          <div className="meta-group">
            <span className="meta-label">Exam Year</span>
            <span className="meta-value">{paper.year}</span>
          </div>

          <div className="meta-group">
            <span className="meta-label">File Size</span>
            <span className="meta-value">
              {paper.size_mb > 0 ? `${paper.size_mb} MB` : 'Unknown'}
            </span>
          </div>
        </div>

        <div className="meta-group">
          <span className="meta-label">Repository Path</span>
          <span className="meta-value path">{paper.path}</span>
        </div>

        <div className="panel-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onPreview(paper)}
          >
            <Eye size={16} />
            <span>Preview PDF in App</span>
          </button>

          <a
            className="btn btn-secondary"
            href={cdnUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={16} />
            <span>Open in New Tab</span>
          </a>

          <a
            className="btn btn-secondary"
            href={paper.download_url}
            download={paper.filename}
          >
            <Download size={16} />
            <span>Download PDF</span>
          </a>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopyLink}
          >
            {copied ? <Check size={16} /> : <Share2 size={16} />}
            <span>{copied ? 'Link Copied' : 'Copy Share Link'}</span>
          </button>
        </div>

        {recentPapers.length > 0 && (
          <div className="recently-viewed-box">
            <span className="meta-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={13} />
              Recently Viewed
            </span>
            {recentPapers.slice(0, 4).map((rp) => (
              <button
                key={rp.id}
                type="button"
                className="recent-item-btn"
                onClick={() => onSelectPaper(rp)}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {rp.subcategory} — {rp.subject}
                </span>
                <span className="badge-mono">{rp.year}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
