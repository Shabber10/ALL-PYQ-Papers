const VALID_CATEGORIES = {
  boards: 'Boards',
  jee: 'JEE',
  neet: 'NEET',
  upsc: 'UPSC'
}

export function parseRoute(pathname, search, papers) {
  const segments = pathname
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map((s) => decodeURIComponent(s))

  const params = new URLSearchParams(search)

  const rawCat = (params.get('cat') || params.get('category') || '').trim().toLowerCase()
  const rawYear = (params.get('year') || '').trim()

  const state = {
    activeTab: 'papers',
    isAdmin: false,
    category: VALID_CATEGORIES[rawCat] || '',
    year: /^(19|20)\d{2}$/.test(rawYear) ? rawYear : '',
    paperId: null,
    bankSlug: null,
    search: params.get('q') || '',
    subcategory: params.get('sub') || '',
    subject: params.get('subj') || '',
    status: params.get('status') || ''
  }

  // Legacy ?paper=341 support
  const legacyPaper = params.get('paper')
  if (legacyPaper) {
    state.paperId = legacyPaper
  }

  if (segments.length === 0) {
    return state
  }

  const head = segments[0].toLowerCase()

  if (head === 'admin') {
    state.isAdmin = true
    return state
  }

  if (head === 'images') {
    state.activeTab = 'images'
    if (segments[1]) {
      state.bankSlug = segments[1]
    }
    return state
  }

  if (head === 'saved') {
    state.activeTab = 'saved'
    if (segments[1]) {
      state.paperId = segments[1]
    }
    return state
  }

  if (head === 'papers') {
    state.activeTab = 'papers'
    const second = segments[1]
    if (second) {
      const catMatch = VALID_CATEGORIES[second.toLowerCase()]
      if (catMatch) {
        state.category = catMatch
        if (segments[2] && /^(19|20)\d{2}$/.test(segments[2])) {
          state.year = segments[2]
        } else if (segments[2]) {
          state.paperId = segments[2]
        }
      } else {
        state.paperId = second
      }
    }
    return state
  }

  // Direct category shorthand: /jee, /neet, /upsc, /boards
  const directCat = VALID_CATEGORIES[head]
  if (directCat) {
    state.activeTab = 'papers'
    state.category = directCat
    if (segments[1] && /^(19|20)\d{2}$/.test(segments[1])) {
      state.year = segments[1]
    }
    return state
  }

  return state
}

export function buildRoute({ activeTab, adminMode, filters, selectedPaper, selectedBankSlug }) {
  if (adminMode) {
    return '/admin'
  }

  let path = '/'
  const query = new URLSearchParams()

  if (activeTab === 'images') {
    return selectedBankSlug ? `/images/${encodeURIComponent(selectedBankSlug)}` : '/images'
  }

  if (activeTab === 'saved') {
    path = selectedPaper ? `/saved/${encodeURIComponent(String(selectedPaper.id))}` : '/saved'
  } else if (selectedPaper) {
    path = `/papers/${encodeURIComponent(String(selectedPaper.id))}`
    if (filters.category) query.set('cat', filters.category)
    if (filters.year) query.set('year', filters.year)
  } else if (filters.category) {
    path = filters.year ? `/${filters.category}/${filters.year}` : `/${filters.category}`
  } else {
    path = '/'
    if (filters.year) query.set('year', filters.year)
  }

  if (filters.search) query.set('q', filters.search)
  if (filters.subcategory) query.set('sub', filters.subcategory)
  if (filters.subject) query.set('subj', filters.subject)
  if (filters.status) query.set('status', filters.status)

  const qs = query.toString()
  return qs ? `${path}?${qs}` : path
}
