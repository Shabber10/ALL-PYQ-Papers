import React, { useState, useMemo, useEffect, useRef } from 'react'
import Header from './components/Header'
import KPICards from './components/KPICards'
import FilterBar from './components/FilterBar'
import Table from './components/Table'
import DetailsPanel from './components/DetailsPanel'
import PdfPreviewModal from './components/PdfPreviewModal'
import ImageBankView from './components/ImageBankView'
import UploadPaperModal from './components/UploadPaperModal'
import AdminConsole from './components/AdminConsole'
import { supabase } from './utils/supabase'
import { parseRoute, buildRoute } from './utils/router'
import papersData from './data/papers.json'

const STORAGE_KEYS = {
  saved: 'pyq_saved_ids_v1',
  solved: 'pyq_solved_ids_v1',
  recent: 'pyq_recent_ids_v1'
}

function loadIdSet(key) {
  try {
    const raw = localStorage.getItem(key)
    return new Set(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

function loadIdArray(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function App() {
  const initialRoute = useMemo(
    () => parseRoute(window.location.pathname, window.location.search, papersData),
    []
  )

  const [activeTab, setActiveTab] = useState(() => initialRoute.activeTab)
  const [selectedBankSlug, setSelectedBankSlug] = useState(() => initialRoute.bankSlug)
  const [filters, setFilters] = useState(() => ({
    search: initialRoute.search,
    category: initialRoute.category,
    subcategory: initialRoute.subcategory,
    subject: initialRoute.subject,
    year: initialRoute.year,
    status: initialRoute.status
  }))
  const [sortConfig, setSortConfig] = useState({ key: 'year', direction: 'desc' })
  const [itemsPerPage, setItemsPerPage] = useState(20)
  const [currentPage, setCurrentPage] = useState(1)

  const [selectedPaper, setSelectedPaper] = useState(() => {
    if (!initialRoute.paperId) return null
    return papersData.find((p) => String(p.id) === String(initialRoute.paperId)) || null
  })
  const [previewPaper, setPreviewPaper] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [adminMode, setAdminMode] = useState(() => Boolean(initialRoute.isAdmin))
  const [communityPapers, setCommunityPapers] = useState([])

  const [savedIds, setSavedIds] = useState(() => loadIdSet(STORAGE_KEYS.saved))
  const [solvedIds, setSolvedIds] = useState(() => loadIdSet(STORAGE_KEYS.solved))
  const [recentIds, setRecentIds] = useState(() => loadIdArray(STORAGE_KEYS.recent))
  const [imageBanks, setImageBanks] = useState([])

  const searchInputRef = useRef(null)

  useEffect(() => {
    fetch('/data/image-banks.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setImageBanks(data)
      })
      .catch(() => {})
  }, [])

  const fetchCommunityPapers = () => {
    if (!supabase) return
    supabase
      .from('pyq_submissions')
      .select('id, category, subcategory, year, subject, filename, storage_path, public_url, size_mb')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (Array.isArray(data)) {
          setCommunityPapers(
            data.map((row) => ({
              id: `sb-${row.id}`,
              category: row.category,
              subcategory: row.subcategory,
              year: row.year,
              subject: row.subject,
              filename: row.filename,
              path: row.storage_path,
              size_mb: Number(row.size_mb) || 0,
              download_url: row.public_url,
              source: 'community'
            }))
          )
        }
      })
  }

  useEffect(() => {
    fetchCommunityPapers()
  }, [])

  const allPapers = useMemo(
    () => [...communityPapers, ...papersData],
    [communityPapers]
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(Array.from(savedIds)))
  }, [savedIds])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(Array.from(solvedIds)))
  }, [solvedIds])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentIds))
  }, [recentIds])

  // Sync RESTful path URL & dynamic route metadata
  useEffect(() => {
    const nextUrl = buildRoute({
      activeTab,
      adminMode,
      filters,
      selectedPaper,
      selectedBankSlug
    })
    const currentUrl = `${window.location.pathname}${window.location.search}`
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl)
    }

    let pageTitle = 'ALL-PYQ-Papers — Previous Year Question Papers Archive'
    let pageDesc =
      'Search, preview, bookmark, and download 2,870+ Previous Year Question Papers (UPSC, JEE, NEET, State & Central Boards) and 38,700+ question images.'
    if (adminMode) {
      pageTitle = 'Admin Console — ALL-PYQ-Papers'
    } else if (activeTab === 'images') {
      pageTitle = selectedBankSlug
        ? `${selectedBankSlug.toUpperCase()} Image Bank — ALL-PYQ-Papers`
        : 'Question Image Bank — ALL-PYQ-Papers'
    } else if (activeTab === 'saved') {
      pageTitle = 'Saved Papers — ALL-PYQ-Papers'
    } else if (selectedPaper) {
      pageTitle = `${selectedPaper.subject} (${selectedPaper.year}) — ALL-PYQ-Papers`
    } else if (filters.category) {
      pageTitle = filters.year
        ? `${filters.category} ${filters.year} Question Papers — ALL-PYQ-Papers`
        : `${filters.category} Question Papers — ALL-PYQ-Papers`
      pageDesc = `Browse and download ${filters.category} previous year question papers.`
    }
    document.title = pageTitle

    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', pageDesc)

    let metaRobots = document.querySelector('meta[name="robots"]')
    if (!metaRobots) {
      metaRobots = document.createElement('meta')
      metaRobots.setAttribute('name', 'robots')
      document.head.appendChild(metaRobots)
    }
    metaRobots.setAttribute('content', adminMode ? 'noindex, nofollow' : 'index, follow')
  }, [activeTab, adminMode, filters, selectedPaper, selectedBankSlug])

  // Handle browser Back / Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRoute(window.location.pathname, window.location.search, allPapers)
      setActiveTab(parsed.activeTab)
      setAdminMode(Boolean(parsed.isAdmin))
      setSelectedBankSlug(parsed.bankSlug)
      setFilters({
        search: parsed.search,
        category: parsed.category,
        subcategory: parsed.subcategory,
        subject: parsed.subject,
        year: parsed.year,
        status: parsed.status
      })
      setSelectedPaper(
        parsed.paperId
          ? allPapers.find((p) => String(p.id) === String(parsed.paperId)) || null
          : null
      )
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [allPapers])

  // Global keyboard shortcuts (/ to search, Esc to close drawer)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        setActiveTab('papers')
        setTimeout(() => searchInputRef.current?.focus(), 0)
      } else if (e.key === 'Escape' && !previewPaper) {
        setSelectedPaper(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewPaper])

  const overallStats = useMemo(() => {
    let total = allPapers.length
    let upsc = 0
    let competitive = 0
    let boards = 0

    allPapers.forEach((p) => {
      if (p.category === 'UPSC') upsc++
      else if (p.category === 'Boards') boards++
      else if (p.category === 'JEE' || p.category === 'NEET') competitive++
    })

    return { total, upsc, competitive, boards }
  }, [allPapers])

  const totalImages = useMemo(
    () => imageBanks.reduce((sum, b) => sum + (b.count || 0), 0),
    [imageBanks]
  )

  const handleSelectPaper = (paper) => {
    setSelectedPaper(paper)
    if (paper) {
      setRecentIds((prev) => [paper.id, ...prev.filter((id) => id !== paper.id)].slice(0, 8))
    }
  }

  const handlePreviewPaper = (paper) => {
    handleSelectPaper(paper)
    setPreviewPaper(paper)
  }

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSolved = (id) => {
    setSolvedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const availableSubcategories = useMemo(() => {
    const subs = new Set()
    allPapers.forEach((p) => {
      if (!filters.category || p.category === filters.category) {
        subs.add(p.subcategory)
      }
    })
    return Array.from(subs).sort()
  }, [allPapers, filters.category])

  const availableSubjects = useMemo(() => {
    const subjs = new Set()
    allPapers.forEach((p) => {
      if (filters.category && p.category !== filters.category) return
      if (filters.subcategory && p.subcategory !== filters.subcategory) return
      subjs.add(p.subject)
    })
    return Array.from(subjs).sort()
  }, [allPapers, filters.category, filters.subcategory])

  const availableYears = useMemo(() => {
    const yrs = new Set()
    allPapers.forEach((p) => {
      if (filters.category && p.category !== filters.category) return
      if (filters.subcategory && p.subcategory !== filters.subcategory) return
      if (filters.subject && p.subject !== filters.subject) return
      if (p.year && p.year !== 'Unknown') yrs.add(p.year)
    })
    return Array.from(yrs).sort((a, b) => b.localeCompare(a))
  }, [allPapers, filters.category, filters.subcategory, filters.subject])

  const handleFilterChange = (key, value) => {
    setCurrentPage(1)
    setFilters((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'category') {
        next.subcategory = ''
        next.subject = ''
      } else if (key === 'subcategory') {
        next.subject = ''
      }
      return next
    })
  }

  const handleReset = () => {
    setFilters({
      search: '',
      category: '',
      subcategory: '',
      subject: '',
      year: '',
      status: ''
    })
    setSelectedPaper(null)
    setCurrentPage(1)
  }

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const filteredPapers = useMemo(() => {
    const query = filters.search.trim().toLowerCase()

    const list = allPapers.filter((paper) => {
      if (activeTab === 'saved' && !savedIds.has(paper.id)) return false
      if (filters.category && paper.category !== filters.category) return false
      if (filters.subcategory && paper.subcategory !== filters.subcategory) return false
      if (filters.subject && paper.subject !== filters.subject) return false
      if (filters.year && paper.year !== filters.year) return false

      if (filters.status === 'saved' && !savedIds.has(paper.id)) return false
      if (filters.status === 'solved' && !solvedIds.has(paper.id)) return false
      if (filters.status === 'unsolved' && solvedIds.has(paper.id)) return false

      if (query) {
        return (
          paper.subject.toLowerCase().includes(query) ||
          paper.category.toLowerCase().includes(query) ||
          paper.subcategory.toLowerCase().includes(query) ||
          paper.year.toLowerCase().includes(query) ||
          paper.filename.toLowerCase().includes(query)
        )
      }
      return true
    })

    const dir = sortConfig.direction === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      const av = a[sortConfig.key]
      const bv = b[sortConfig.key]
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * dir
      }
      return String(av).localeCompare(String(bv)) * dir
    })
  }, [allPapers, activeTab, filters, sortConfig, savedIds, solvedIds])

  const recentPapers = useMemo(
    () =>
      recentIds
        .map((id) => allPapers.find((p) => p.id === id))
        .filter((p) => Boolean(p) && p.id !== selectedPaper?.id),
    [allPapers, recentIds, selectedPaper?.id]
  )

  return (
    <div className="app-container">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab)
          setAdminMode(false)
          setCurrentPage(1)
        }}
        totalPapers={overallStats.total}
        totalImages={totalImages || 38715}
        savedCount={savedIds.size}
        onOpenUpload={() => setUploadOpen(true)}
        onLogoSecretTrigger={() => setAdminMode(true)}
      />

      <AdminConsole
        isOpen={adminMode}
        onClose={() => setAdminMode(false)}
        onPapersUpdated={fetchCommunityPapers}
      />

      {activeTab === 'images' ? (
        <ImageBankView
          banks={imageBanks}
          selectedBankSlug={selectedBankSlug}
          onSelectBankSlug={setSelectedBankSlug}
        />
      ) : (
        <>
          <KPICards
            stats={overallStats}
            activeCategory={filters.category}
            onSelectCategory={(cat) => {
              setActiveTab('papers')
              handleFilterChange('category', cat)
            }}
          />

          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
            availableSubcategories={availableSubcategories}
            availableSubjects={availableSubjects}
            availableYears={availableYears}
            searchInputRef={searchInputRef}
          />

          <main className={`main-layout ${selectedPaper ? 'with-drawer' : ''}`}>
            <Table
              papers={filteredPapers}
              selectedPaper={selectedPaper}
              onSelectPaper={handleSelectPaper}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={(n) => {
                setItemsPerPage(n)
                setCurrentPage(1)
              }}
              sortConfig={sortConfig}
              onSort={handleSort}
              savedIds={savedIds}
              solvedIds={solvedIds}
              onToggleSave={toggleSave}
              onToggleSolved={toggleSolved}
              onPreview={handlePreviewPaper}
              title={activeTab === 'saved' ? 'Saved & Bookmarked Papers' : 'Exam Papers'}
            />

            {selectedPaper && (
              <DetailsPanel
                paper={selectedPaper}
                onClose={() => setSelectedPaper(null)}
                isSaved={savedIds.has(selectedPaper.id)}
                isSolved={solvedIds.has(selectedPaper.id)}
                onToggleSave={toggleSave}
                onToggleSolved={toggleSolved}
                onPreview={handlePreviewPaper}
                recentPapers={recentPapers}
                onSelectPaper={handleSelectPaper}
              />
            )}
          </main>
        </>
      )}

      <PdfPreviewModal
        paper={previewPaper}
        onClose={() => setPreviewPaper(null)}
      />

      <UploadPaperModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
      />
    </div>
  )
}
