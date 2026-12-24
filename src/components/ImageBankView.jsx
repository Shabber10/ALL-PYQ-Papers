import React, { useState, useEffect, useMemo } from 'react'
import {
  ArrowLeft,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  FolderOpen
} from 'lucide-react'
import { getImageCdnUrl, getImageRawUrl } from '../utils/urls'

const IMAGES_PER_PAGE = 24

export default function ImageBankView({ banks, selectedBankSlug, onSelectBankSlug }) {
  const selectedBank = useMemo(
    () => banks.find((b) => b.slug === selectedBankSlug) || null,
    [banks, selectedBankSlug]
  )
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  useEffect(() => {
    if (!selectedBank) return
    let active = true
    setLoading(true)
    setQuery('')
    setPage(1)

    fetch(`/data/banks/${selectedBank.slug}.json`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setImages(Array.isArray(data) ? data : [])
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setImages([])
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [selectedBank])

  const filteredImages = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return images
    return images.filter((item) => item.toLowerCase().includes(q))
  }, [images, query])

  const totalPages = Math.max(1, Math.ceil(filteredImages.length / IMAGES_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pageImages = filteredImages.slice(
    (safePage - 1) * IMAGES_PER_PAGE,
    safePage * IMAGES_PER_PAGE
  )

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx < filteredImages.length - 1 ? idx + 1 : idx))
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) => (idx > 0 ? idx - 1 : idx))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, filteredImages.length])

  if (!selectedBank) {
    return (
      <section className="table-card" style={{ padding: '1.125rem' }}>
        <div className="table-title-group" style={{ marginBottom: '1rem' }}>
          <h2 className="table-title">Question Image Banks</h2>
          <span className="table-count-badge">{banks.length} collections</span>
        </div>

        <div className="bank-grid">
          {banks.map((bank) => (
            <button
              key={bank.slug}
              type="button"
              className="bank-card"
              onClick={() => onSelectBankSlug(bank.slug)}
            >
              <div className="bank-card-top">
                <span className="bank-title">{bank.label}</span>
                <FolderOpen size={18} color="var(--accent-primary)" />
              </div>
              <span className="badge-mono">
                {bank.count.toLocaleString()} images
              </span>
            </button>
          ))}
        </div>
      </section>
    )
  }

  const activeLightboxPath =
    lightboxIndex !== null ? filteredImages[lightboxIndex] : null

  return (
    <section className="table-card" style={{ padding: '1.125rem' }}>
      <div
        className="table-header-toolbar"
        style={{ padding: '0 0 1rem', marginBottom: '1rem' }}
      >
        <div className="table-title-group">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onSelectBankSlug(null)}
          >
            <ArrowLeft size={14} />
            <span>All Banks</span>
          </button>
          <h2 className="table-title">{selectedBank.label}</h2>
          <span className="table-count-badge">
            {filteredImages.length.toLocaleString()} images
          </span>
        </div>

        <div className="search-input-wrap" style={{ minWidth: '240px' }}>
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Filter by image filename..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading {selectedBank.label} image index...
        </div>
      ) : (
        <>
          <div className="image-gallery-grid">
            {pageImages.map((relPath, idx) => {
              const globalIndex = (safePage - 1) * IMAGES_PER_PAGE + idx
              const filename = relPath.split('/').pop()
              return (
                <button
                  key={relPath}
                  type="button"
                  className="image-thumb-card"
                  onClick={() => setLightboxIndex(globalIndex)}
                >
                  <div className="image-thumb-box">
                    <img
                      src={getImageCdnUrl(relPath)}
                      alt={filename}
                      loading="lazy"
                    />
                  </div>
                  <div className="image-thumb-caption" title={filename}>
                    {filename}
                  </div>
                </button>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="pagination-container" style={{ marginTop: '1rem', paddingInline: 0 }}>
              <span className="pagination-info">
                Page {safePage} of {totalPages}
              </span>
              <div className="pagination-buttons">
                <button
                  type="button"
                  className="pagination-btn"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous image page"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="pagination-btn"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next image page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {activeLightboxPath && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="badge-mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeLightboxPath.split('/').pop()} ({lightboxIndex + 1} / {filteredImages.length})
              </span>
              <div className="modal-header-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={lightboxIndex === 0}
                  onClick={() => setLightboxIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={lightboxIndex >= filteredImages.length - 1}
                  onClick={() =>
                    setLightboxIndex((i) => Math.min(filteredImages.length - 1, i + 1))
                  }
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
                <a
                  className="btn btn-primary btn-sm"
                  href={getImageRawUrl(activeLightboxPath)}
                  download={activeLightboxPath.split('/').pop()}
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close image"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            <div className="modal-body">
              <img
                className="lightbox-img"
                src={getImageCdnUrl(activeLightboxPath)}
                alt={activeLightboxPath}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
