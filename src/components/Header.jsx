import React, { useRef } from 'react'
import { BookOpen, FileText, Image as ImageIcon, Bookmark, Upload } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function Header({
  activeTab,
  onTabChange,
  totalPapers,
  totalImages,
  savedCount,
  onOpenUpload,
  onLogoSecretTrigger
}) {
  const tapCountRef = useRef(0)
  const tapTimerRef = useRef(null)

  const handleLogoTap = () => {
    tapCountRef.current += 1
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current)
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0
      if (onLogoSecretTrigger) onLogoSecretTrigger()
      return
    }
    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0
    }, 2500)
  }

  return (
    <header className="header">
      <div className="header-brand">
        <div className="logo-badge" onClick={handleLogoTap}>
          <BookOpen size={22} />
        </div>
        <div>
          <h1 className="header-title">ALL-PYQ-Papers</h1>
          <p className="header-subtitle">
            Previous Year Question Papers &amp; Reference Archive
          </p>
        </div>
      </div>

      <div className="header-nav">
        <nav className="nav-tabs" aria-label="Workspace sections">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'papers' ? 'active' : ''}`}
            onClick={() => onTabChange('papers')}
            title="Papers"
            aria-label={`Papers (${totalPapers.toLocaleString()})`}
          >
            <FileText size={16} />
            <span className="nav-tab-label">Papers</span>
            <span className="tab-count">{totalPapers.toLocaleString()}</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activeTab === 'images' ? 'active' : ''}`}
            onClick={() => onTabChange('images')}
            title="Image Bank"
            aria-label={`Image Bank (${totalImages.toLocaleString()})`}
          >
            <ImageIcon size={16} />
            <span className="nav-tab-label">Image Bank</span>
            <span className="tab-count">{totalImages.toLocaleString()}</span>
          </button>

          <button
            type="button"
            className={`nav-tab ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => onTabChange('saved')}
            title="Saved"
            aria-label={`Saved (${savedCount})`}
          >
            <Bookmark size={16} />
            <span className="nav-tab-label">Saved</span>
            <span className="tab-count">{savedCount}</span>
          </button>
        </nav>

        <button
          type="button"
          className="header-upload-btn"
          onClick={onOpenUpload}
          title="Upload Paper"
          aria-label="Upload Paper"
        >
          <Upload size={16} />
          <span className="upload-btn-label">Upload Paper</span>
        </button>

        <ThemeToggle />
      </div>
    </header>
  )
}
