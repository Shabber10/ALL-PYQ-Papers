import React, { useState, useEffect } from 'react'
import { X, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '../utils/supabase'

const MAX_MB = 50

export default function UploadPaperModal({ isOpen, onClose }) {
  const [category, setCategory] = useState('JEE')
  const [subcategory, setSubcategory] = useState('')
  const [year, setYear] = useState('2025')
  const [subject, setSubject] = useState('')
  const [uploaderName, setUploaderName] = useState('')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleFileChange = (selected) => {
    setError('')
    setSuccess(false)
    if (!selected) {
      setFile(null)
      return
    }
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are accepted.')
      return
    }
    if (selected.size > MAX_MB * 1024 * 1024) {
      setError(`File size must be ${MAX_MB} MB or less.`)
      return
    }
    setFile(selected)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!supabase) {
      setError('Upload service is not configured.')
      return
    }
    if (!subcategory.trim() || !year.trim() || !subject.trim() || !file) {
      setError('Please fill in all required fields and attach a PDF file.')
      return
    }

    setSubmitting(true)
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `uploads/${category}/${year.trim()}/${Date.now()}-${safeName}`

      const { error: uploadErr } = await supabase.storage
        .from('pyq-uploads')
        .upload(storagePath, file, {
          contentType: 'application/pdf',
          upsert: false
        })

      if (uploadErr) throw uploadErr

      const { data: pub } = supabase.storage.from('pyq-uploads').getPublicUrl(storagePath)
      const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2))

      const { error: insertErr } = await supabase.from('pyq_submissions').insert({
        category,
        subcategory: subcategory.trim(),
        year: year.trim(),
        subject: subject.trim(),
        filename: file.name,
        storage_path: storagePath,
        public_url: pub.publicUrl,
        size_mb: sizeMb,
        uploader_name: uploaderName.trim(),
        status: 'pending'
      })

      if (insertErr) throw insertErr

      setSuccess(true)
      setSubcategory('')
      setSubject('')
      setUploaderName('')
      setFile(null)
    } catch (err) {
      setError(err?.message || 'Failed to upload paper. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Upload Question Paper"
      onClick={onClose}
    >
      <div className="upload-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="panel-title">Upload Question Paper</h3>
            <span className="badge-mono">PDF up to {MAX_MB} MB — reviewed before publishing</span>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close upload modal"
          >
            <X size={17} />
          </button>
        </div>

        <form className="upload-form" onSubmit={handleSubmit}>
          {error && (
            <div className="form-banner form-banner-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="form-banner form-banner-success">
              <CheckCircle2 size={16} />
              <span>
                Paper uploaded! It is in the review queue and will appear in the archive once approved.
              </span>
            </div>
          )}

          <div className="form-grid-2">
            <label className="form-field">
              <span className="meta-label">Exam Category *</span>
              <select
                className="filter-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="Boards">Boards</option>
                <option value="JEE">JEE</option>
                <option value="NEET">NEET</option>
                <option value="UPSC">UPSC</option>
              </select>
            </label>

            <label className="form-field">
              <span className="meta-label">Year *</span>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 2025"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                maxLength={4}
                pattern="(19|20)\d{2}"
                required
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label className="form-field">
              <span className="meta-label">Board / Stream *</span>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. CBSE, Main, NDA, Civil Services"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span className="meta-label">Subject / Paper Name *</span>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Physics, Mathematics Shift 1"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </label>
          </div>

          <label className="form-field">
            <span className="meta-label">Your Name (Optional)</span>
            <input
              type="text"
              className="form-input"
              placeholder="Contributor name"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
            />
          </label>

          <label className="file-drop-zone">
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              hidden
            />
            {file ? (
              <div className="file-selected-info">
                <FileText size={20} color="var(--accent-primary)" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{file.name}</div>
                  <div className="badge-mono">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </div>
                </div>
              </div>
            ) : (
              <div className="file-drop-placeholder">
                <Upload size={22} color="var(--accent-primary)" />
                <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Click to select a PDF file
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  PDF only, up to {MAX_MB} MB
                </span>
              </div>
            )}
          </label>

          <div className="upload-form-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Upload size={15} />
              <span>{submitting ? 'Uploading...' : 'Submit Paper'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
