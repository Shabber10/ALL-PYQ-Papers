# ALL-PYQ-Papers Web Portal (`website` branch)

Frontend web portal for [ALL-PYQ-Papers](https://github.com/Shabber10/ALL-PYQ-Papers), deployed on **Render** with **Supabase** for community PDF uploads.

## Features

- **2,872+ Exam PDFs**: Browse Boards, JEE, NEET, and UPSC papers with cascading filters (Category, Board/Stream, Subject, Year, Study Status), column sorting, configurable rows per page, and clean query/RESTful URL routes (`/?cat=Boards`, `/papers/:id`, `/papers/:category/:year`, `/images/:slug`, `/saved/:id`).
- **Hidden Admin Console (Supabase Auth + RLS)**: Tapping the header logo 5 times opens the Supabase-protected Admin Login modal. Authenticated admins can review `pending`/`approved`/`rejected` submissions, preview PDFs, approve/reject/delete, and directly upload & publish new PDFs.
- **Community Uploads (Supabase)**: Users can upload PDFs (up to 50 MB) via the **Upload Paper** modal into Supabase Storage (`pyq-uploads`) and `pyq_submissions` (`status = 'pending'`). Approved papers (`status = 'approved'`) appear automatically in the portal.
- **In-App PDF Preview**: Inline PDF modal with Direct Embed (jsDelivr CDN, automatic `raw.githubusercontent.com` fallback for files >19.5 MB) and Google Docs Viewer toggle.
- **Study Progress & Bookmarks**: Bookmark papers, mark them as solved, view recently opened papers, and filter saved items (`localStorage`).
- **Question Image Bank**: Lazy-loaded browser across 29 exam image collections (38,715+ images) with filename filtering and a keyboard-navigable lightbox.
- **PWA & Theme Support**: Light/Dark mode toggle, custom SVG/PNG favicon, web manifest, and service worker.

## Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase project values:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Development

```bash
npm install
npm run sync   # Regenerates src/data/papers.json and public/data/image-banks.json from ../ALL-PYQ-Papers
npm run dev    # Starts local dev server on port 3000
npm run build  # Builds production bundle into dist/
```
