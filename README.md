# ALL-PYQ-Papers Web Portal (`website` branch)

Frontend web portal for [ALL-PYQ-Papers](https://github.com/Shabber10/ALL-PYQ-Papers), deployed at **https://pyqs-by-shabber.netlify.app/**.

## Features

- **2,872+ Exam PDFs**: Browse Boards, JEE, NEET, and UPSC papers with cascading filters (Category, Board/Stream, Subject, Year, Study Status), column sorting, configurable rows per page, and URL query sync (`?cat=`, `?sub=`, `?subj=`, `?year=`, `?status=`, `?q=`, `?tab=`, `?paper=`).
- **In-App PDF Preview**: Inline PDF modal with Direct Embed (jsDelivr CDN, automatic `raw.githubusercontent.com` fallback for files >19.5 MB) and Google Docs Viewer toggle.
- **Study Progress & Bookmarks**: Bookmark papers, mark them as solved, view recently opened papers, and filter saved items (`localStorage`).
- **Question Image Bank**: Lazy-loaded browser across 29 exam image collections (38,715+ images) with filename filtering and a keyboard-navigable lightbox.
- **PWA & Theme Support**: Light/Dark mode toggle, custom SVG/PNG favicon, web manifest, and service worker.

## Development

```bash
npm install
npm run sync   # Regenerates src/data/papers.json and public/data/image-banks.json from ../ALL-PYQ-Papers
npm run dev    # Starts local dev server on port 3000
npm run build  # Builds production bundle into dist/
```
