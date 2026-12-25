import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = process.env.PYQ_REPO_PATH
  ? path.resolve(process.env.PYQ_REPO_PATH)
  : path.resolve(process.cwd(), '..', 'ALL-PYQ-Papers')

const RAW_BASE = 'https://raw.githubusercontent.com/Shabber10/ALL-PYQ-Papers/main'
const PDF_CATEGORIES = ['Boards', 'JEE', 'NEET', 'UPSC']
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif'])

const ACRONYMS = new Set([
  'aiims', 'ap', 'bitsat', 'capf', 'cbse', 'cds', 'comedk', 'eamcet',
  'iat', 'icse', 'jee', 'jipmer', 'kcet', 'kvpy', 'mht', 'nda', 'neet',
  'nest', 'pyq', 'pyqs', 'ts', 'upsc', 'viteee', 'wbjee', 'cet', 'mp', 'up', 'wb', 'tn'
])

function toTitleCase(slug) {
  return slug
    .replace(/[_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase()
      if (ACRONYMS.has(lower)) return lower.toUpperCase()
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

function walkFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkFiles(fullPath, results)
    } else if (entry.isFile()) {
      results.push(fullPath)
    }
  }
  return results
}

function extractYear(parts, filename) {
  for (const part of parts) {
    if (/^(19|20)\d{2}$/.test(part)) return part
  }
  const match = filename.match(/(19|20)\d{2}/)
  return match ? match[0] : 'Unknown'
}

function deriveSubject(category, subcategory, year, filename) {
  const base = filename.replace(/\.pdf$/i, '')
  let cleaned = base
  const subSlug = subcategory.replace(/\s+/g, '_')
  cleaned = cleaned
    .replace(new RegExp(`^${category}[-_]?`, 'i'), '')
    .replace(new RegExp(`^${subSlug}[-_]?`, 'i'), '')
    .replace(new RegExp(`[-_]?${year}[-_]?`, 'g'), '-')
    .replace(/^[-_]+|[-_]+$/g, '')
  return cleaned ? toTitleCase(cleaned) : toTitleCase(base)
}

function syncPapers() {
  const papers = []
  let id = 1

  for (const category of PDF_CATEGORIES) {
    const catDir = path.join(REPO_ROOT, category)
    const files = walkFiles(catDir).filter((f) => f.toLowerCase().endsWith('.pdf'))
    files.sort()

    for (const fullPath of files) {
      const relPath = path.relative(REPO_ROOT, fullPath).replace(/\\/g, '/')
      const parts = relPath.split('/')
      const filename = parts[parts.length - 1]
      const rawSub = parts.length > 2 ? parts[1] : category
      const subcategory = toTitleCase(rawSub)
      const year = extractYear(parts, filename)
      const subject = deriveSubject(category, subcategory, year, filename)
      const stat = fs.statSync(fullPath)
      const sizeMb = Number((stat.size / (1024 * 1024)).toFixed(2))

      papers.push({
        id: id++,
        category,
        subcategory,
        year,
        subject,
        filename,
        path: relPath,
        size_mb: sizeMb,
        download_url: `${RAW_BASE}/${relPath.split('/').map(encodeURIComponent).join('/')}`,
      })
    }
  }

  const outPath = path.resolve(process.cwd(), 'src', 'data', 'papers.json')
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, JSON.stringify(papers, null, 2))
  console.log(`Synced ${papers.length} PDF papers -> ${outPath}`)
}

function syncImageBanks() {
  const banksDir = path.resolve(process.cwd(), 'public', 'data', 'banks')
  fs.mkdirSync(banksDir, { recursive: true })

  const banks = []
  const imagesRoot = path.join(REPO_ROOT, 'Images')

  if (fs.existsSync(imagesRoot)) {
    const subdirs = fs
      .readdirSync(imagesRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()

    for (const slug of subdirs) {
      const dir = path.join(imagesRoot, slug)
      const files = walkFiles(dir)
        .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
        .sort()

      if (files.length === 0) continue

      const items = files.map((f) => {
        const rel = path.relative(REPO_ROOT, f).replace(/\\/g, '/')
        return rel
      })

      fs.writeFileSync(path.join(banksDir, `${slug}.json`), JSON.stringify(items))
      banks.push({
        slug,
        label: toTitleCase(slug),
        count: items.length,
        preview: items.slice(0, 4),
      })
    }
  }

  // Also include Boards/Quiz_Images if any images exist
  const quizDir = path.join(REPO_ROOT, 'Boards', 'Quiz_Images')
  if (fs.existsSync(quizDir)) {
    const quizFiles = walkFiles(quizDir)
      .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
      .sort()
      .map((f) => path.relative(REPO_ROOT, f).replace(/\\/g, '/'))

    if (quizFiles.length > 0) {
      fs.writeFileSync(path.join(banksDir, 'boards_quiz_images.json'), JSON.stringify(quizFiles))
      banks.push({
        slug: 'boards_quiz_images',
        label: 'Boards Quiz Images',
        count: quizFiles.length,
        preview: quizFiles.slice(0, 4),
      })
    }
  }

  const manifestPath = path.resolve(process.cwd(), 'public', 'data', 'image-banks.json')
  fs.writeFileSync(manifestPath, JSON.stringify(banks, null, 2))
  console.log(`Synced ${banks.length} image banks -> ${manifestPath}`)
}

if (!fs.existsSync(REPO_ROOT)) {
  console.error(`Repository path not found: ${REPO_ROOT}`)
  process.exit(1)
}

syncPapers()
syncImageBanks()
