import React, { useState, useEffect, useMemo } from 'react'
import {
  ShieldCheck,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Eye,
  Upload,
  Search,
  RefreshCw,
  FileText,
  X,
  AlertCircle,
  ArrowLeft
} from 'lucide-react'
import { supabase } from '../utils/supabase'

const MAX_MB = 50

export default function AdminConsole({ isOpen, onClose, onPapersUpdated }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const [submissions, setSubmissions] = useState([])
  const [loadingRows, setLoadingRows] = useState(false)
  const [statusFilter, setStatusFilter] = useState('pending')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)

  const [previewItem, setPreviewItem] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  const [upCat, setUpCat] = useState('JEE')
  const [upSub, setUpSub] = useState('')
  const [upYear, setUpYear] = useState('2025')
  const [upSubject, setUpSubject] = useState('')
  const [upFile, setUpFile] = useState(null)
  const [upBusy, setUpBusy] = useState(false)
  const [upError, setUpError] = useState('')
  const [upSuccess, setUpSuccess] = useState('')

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }
    const syncCookie = (active) => {
      const secure = window.location.protocol === 'https:' ? '; Secure' : ''
      if (active) {
        document.cookie = `all_pyq_admin_active=1; path=/; max-age=604800; SameSite=Lax${secure}`
      } else {
        document.cookie = `all_pyq_admin_active=; path=/; max-age=0; SameSite=Lax${secure}`
      }
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      syncCookie(Boolean(data.session))
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      syncCookie(Boolean(nextSession))
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const fetchSubmissions = async () => {
    if (!supabase || !session) return
    setLoadingRows(true)
    const { data, error } = await supabase
      .from('pyq_submissions')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && Array.isArray(data)) {
      setSubmissions(data)
    }
    setLoadingRows(false)
  }

  useEffect(() => {
    if (isOpen && session) {
      fetchSubmissions()
    }
  }, [isOpen, session])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    if (!supabase) {
      setAuthError('Supabase is not configured.')
      return
    }
    setSigningIn(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })
    if (error) {
      setAuthError(error.message)
    } else {
      setPassword('')
    }
    setSigningIn(false)
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut()
    setSubmissions([])
    onClose()
  }

  const handleStatusChange = async (row, nextStatus) => {
    setBusyId(row.id)
    const { error } = await supabase
      .from('pyq_submissions')
      .update({ status: nextStatus })
      .eq('id', row.id)

    if (!error) {
      setSubmissions((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: nextStatus } : item))
      )
      if (onPapersUpdated) onPapersUpdated()
    }
    setBusyId(null)
  }

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete "${row.subject}" permanently?`)) return
    setBusyId(row.id)
    if (row.storage_path) {
      await supabase.storage.from('pyq-uploads').remove([row.storage_path])
    }
    const { error } = await supabase.from('pyq_submissions').delete().eq('id', row.id)
    if (!error) {
      setSubmissions((prev) => prev.filter((item) => item.id !== row.id))
      if (onPapersUpdated) onPapersUpdated()
    }
    setBusyId(null)
  }

  const handleDirectUpload = async (e) => {
    e.preventDefault()
    setUpError('')
    setUpSuccess('')
    if (!upSub.trim() || !upYear.trim() || !upSubject.trim() || !upFile) {
      setUpError('Fill in all required fields and choose a PDF.')
      return
    }
    if (upFile.size > MAX_MB * 1024 * 1024) {
      setUpError(`File exceeds ${MAX_MB} MB limit.`)
      return
    }
    setUpBusy(true)
    try {
      const safeName = upFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `uploads/${upCat}/${upYear.trim()}/${Date.now()}-${safeName}`

      const { error: uploadErr } = await supabase.storage
        .from('pyq-uploads')
        .upload(storagePath, upFile, { contentType: 'application/pdf', upsert: false })
      if (uploadErr) throw uploadErr

      const { data: pub } = supabase.storage.from('pyq-uploads').getPublicUrl(storagePath)
      const sizeMb = Number((upFile.size / (1024 * 1024)).toFixed(2))

      const { data: inserted, error: insertErr } = await supabase
        .from('pyq_submissions')
        .insert({
          category: upCat,
          subcategory: upSub.trim(),
          year: upYear.trim(),
          subject: upSubject.trim(),
          filename: upFile.name,
          storage_path: storagePath,
          public_url: pub.publicUrl,
          size_mb: sizeMb,
          uploader_name: 'Admin',
          status: 'approved'
        })
        .select()
        .single()

      if (insertErr) throw insertErr

      if (inserted) setSubmissions((prev) => [inserted, ...prev])
      if (onPapersUpdated) onPapersUpdated()
      setUpSuccess('Uploaded and published directly to the live website!')
      setUpSub('')
      setUpSubject('')
      setUpFile(null)
    } catch (err) {
      setUpError(err?.message || 'Upload failed.')
    } finally {
      setUpBusy(false)
    }
  }

  const counts = useMemo(() => {
    let pending = 0
    let approved = 0
    let rejected = 0
    submissions.forEach((s) => {
      if (s.status === 'pending') pending++
      else if (s.status === 'approved') approved++
      else if (s.status === 'rejected') rejected++
    })
    return { pending, approved, rejected, total: submissions.length }
  }, [submissions])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return submissions.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (!q) return true
      return (
        row.subject.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.subcategory.toLowerCase().includes(q) ||
        row.year.toLowerCase().includes(q) ||
        (row.uploader_name || '').toLowerCase().includes(q)
      )
    })
  }, [submissions, statusFilter, search])

  if (!isOpen) return null

  if (authLoading) {
    return (
      <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
        <div className="admin-login-card">
          <div style={{ fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center' }}>
            Checking Admin Session...
          </div>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label="Admin Login">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="admin-shield-badge">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>Admin Login</h2>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Sign in to review &amp; publish papers
                </p>
              </div>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <form className="admin-login-form" onSubmit={handleLogin}>
            {authError && (
              <div className="admin-banner-error">
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            <label className="admin-field">
              <span>Admin Email</span>
              <input
                type="email"
                className="admin-input"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </label>

            <label className="admin-field">
              <span>Password</span>
              <input
                type="password"
                className="admin-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', marginTop: '0.35rem' }}>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="admin-btn admin-btn-primary" disabled={signingIn}>
                {signingIn ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-console-wrap">
      <div className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="admin-shield-badge">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>Admin Console</h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Signed in as {session.user.email}
            </p>
          </div>
        </div>

        <div className="admin-topbar-actions">
          <button type="button" className="admin-btn admin-btn-emerald" onClick={() => setUploadOpen(true)}>
            <Upload size={15} />
            <span>Direct Upload &amp; Publish</span>
          </button>

          <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>Public Portal</span>
          </button>

          <button type="button" className="admin-btn admin-btn-secondary" onClick={handleSignOut}>
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <button
          type="button"
          className={`kpi-card kpi-amber ${statusFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setStatusFilter('pending')}
        >
          <div className="kpi-icon-wrapper"><Clock size={20} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Pending Review</span>
            <span className="kpi-value">{counts.pending}</span>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card kpi-emerald ${statusFilter === 'approved' ? 'active' : ''}`}
          onClick={() => setStatusFilter('approved')}
        >
          <div className="kpi-icon-wrapper"><CheckCircle2 size={20} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Approved (Live)</span>
            <span className="kpi-value">{counts.approved}</span>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card kpi-indigo ${statusFilter === 'rejected' ? 'active' : ''}`}
          onClick={() => setStatusFilter('rejected')}
        >
          <div className="kpi-icon-wrapper"><XCircle size={20} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Rejected</span>
            <span className="kpi-value">{counts.rejected}</span>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card kpi-blue ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          <div className="kpi-icon-wrapper"><FileText size={20} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Total Submissions</span>
            <span className="kpi-value">{counts.total}</span>
          </div>
        </button>
      </div>

      <section className="table-card" style={{ padding: '1rem' }}>
        <div className="admin-toolbar">
          <div className="admin-chip-group">
            {['pending', 'approved', 'rejected', 'all'].map((st) => (
              <button
                key={st}
                type="button"
                className={`category-pill ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="admin-search-wrap">
              <Search size={15} className="admin-search-icon" />
              <input
                type="text"
                className="admin-input"
                style={{ paddingLeft: '2.1rem' }}
                placeholder="Search subject, board, uploader..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              onClick={fetchSubmissions}
              disabled={loadingRows}
            >
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="table-responsive" style={{ marginTop: '0.85rem' }}>
          <table className="papers-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Exam</th>
                <th>Board / Stream</th>
                <th>Year</th>
                <th>Size</th>
                <th>Uploader</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 700 }}>{row.subject}</td>
                    <td>{row.category}</td>
                    <td>{row.subcategory}</td>
                    <td className="mono">{row.year}</td>
                    <td className="mono">{row.size_mb} MB</td>
                    <td>{row.uploader_name || 'Anonymous'}</td>
                    <td>
                      <span className={`admin-status-badge status-${row.status}`}>{row.status}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn-primary admin-btn-sm"
                          onClick={() => setPreviewItem(row)}
                        >
                          <Eye size={13} />
                          <span>Preview</span>
                        </button>

                        {row.status !== 'approved' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-emerald admin-btn-sm"
                            disabled={busyId === row.id}
                            onClick={() => handleStatusChange(row, 'approved')}
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve</span>
                          </button>
                        )}

                        {row.status !== 'rejected' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary admin-btn-sm"
                            disabled={busyId === row.id}
                            onClick={() => handleStatusChange(row, 'rejected')}
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="admin-btn admin-btn-rose admin-btn-sm"
                          disabled={busyId === row.id}
                          onClick={() => handleDelete(row)}
                          aria-label="Delete submission"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    {loadingRows ? 'Loading submissions...' : 'No submissions in this view.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {previewItem && (
        <div className="admin-modal-backdrop" onClick={() => setPreviewItem(null)}>
          <div className="admin-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-login-header">
              <div>
                <h3 style={{ margin: 0 }}>{previewItem.subject}</h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {previewItem.category} · {previewItem.subcategory} · {previewItem.year}
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setPreviewItem(null)}>
                <X size={18} />
              </button>
            </div>
            <iframe
              title={previewItem.subject}
              src={previewItem.public_url}
              style={{ width: '100%', height: '72vh', border: 'none', borderRadius: '8px', marginTop: '0.75rem' }}
            />
          </div>
        </div>
      )}

      {uploadOpen && (
        <div className="admin-modal-backdrop" onClick={() => setUploadOpen(false)}>
          <div className="admin-login-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-login-header">
              <h3 style={{ margin: 0 }}>Direct Upload &amp; Publish</h3>
              <button type="button" className="icon-btn" onClick={() => setUploadOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form className="admin-login-form" onSubmit={handleDirectUpload}>
              {upError && (
                <div className="admin-banner-error">
                  <AlertCircle size={16} />
                  <span>{upError}</span>
                </div>
              )}
              {upSuccess && (
                <div className="admin-banner-success">
                  <CheckCircle2 size={16} />
                  <span>{upSuccess}</span>
                </div>
              )}

              <label className="admin-field">
                <span>Exam Category</span>
                <select className="admin-input" value={upCat} onChange={(e) => setUpCat(e.target.value)}>
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                  <option value="UPSC">UPSC</option>
                  <option value="Boards">Boards</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Board / Stream (e.g. Main, CBSE, Prelims)</span>
                <input
                  type="text"
                  className="admin-input"
                  value={upSub}
                  onChange={(e) => setUpSub(e.target.value)}
                  required
                />
              </label>

              <label className="admin-field">
                <span>Year</span>
                <input
                  type="text"
                  className="admin-input"
                  value={upYear}
                  onChange={(e) => setUpYear(e.target.value)}
                  required
                />
              </label>

              <label className="admin-field">
                <span>Subject / Paper Title</span>
                <input
                  type="text"
                  className="admin-input"
                  value={upSubject}
                  onChange={(e) => setUpSubject(e.target.value)}
                  required
                />
              </label>

              <label className="admin-field">
                <span>PDF File (max {MAX_MB} MB)</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="admin-input"
                  onChange={(e) => setUpFile(e.target.files?.[0] || null)}
                  required
                />
              </label>

              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', marginTop: '0.35rem' }}>
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setUploadOpen(false)}>
                  Close
                </button>
                <button type="submit" className="admin-btn admin-btn-emerald" disabled={upBusy}>
                  {upBusy ? 'Publishing...' : 'Upload & Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
