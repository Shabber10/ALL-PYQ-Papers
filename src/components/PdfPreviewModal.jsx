import React, { useState, useEffect } from 'react'
import { X, ExternalLink, Download, RefreshCw } from 'lucide-react'
import { getCdnUrl, getGoogleViewerUrl } from '../utils/urls'

export default function PdfPreviewModal({ paper, onClose }) {
  const isLargeFile = (paper?.size_mb || 0) > 19.5
  const [useGoogleViewer, setUseGoogleViewer] = useState(isLargeFile)

  useEffect(() => {
    setUseGoogleViewer((paper?.size_mb || 0) > 19.5)
  }, [paper?.id, paper?.size_mb])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!paper) return null

  const cdnUrl = getCdnUrl(paper.download_url, paper.size_mb)
  const iframeSrc = useGoogleViewer ? getGoogleViewerUrl(cdnUrl) : cdnUrl

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${paper.subject}`}
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h3 className="panel-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {paper.subcategory} — {paper.subject} ({paper.year})
            </h3>
            <span className="badge-mono">
              {paper.size_mb > 0 ? `${paper.size_mb} MB` : 'PDF'}
            </span>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setUseGoogleViewer((v) => !v)}
              title="Switch PDF viewer engine if inline preview does not render"
            >
              <RefreshCw size={13} />
              <span>{useGoogleViewer ? 'Direct Embed' : 'Google Viewer'}</span>
            </button>

            <a
              className="btn btn-secondary btn-sm"
              href={cdnUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={13} />
              <span>Open Tab</span>
            </a>

            <a
              className="btn btn-primary btn-sm"
              href={paper.download_url}
              download={paper.filename}
            >
              <Download size={13} />
              <span>Download</span>
            </a>

            <button
              type="button"
              className="close-btn"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <iframe
            key={iframeSrc}
            className="pdf-iframe"
            src={iframeSrc}
            title={paper.filename}
          />
        </div>
      </div>
    </div>
  )
}
