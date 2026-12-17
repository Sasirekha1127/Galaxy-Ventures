# Renvia Real Estate

React + Vite site with five pages: Home (`/`), About, Services, Projects and Contact.

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev       # development server, http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## Structure

```
src/
├── assets/        images, icons, fonts
├── components/
│   ├── common/    buttons, cards, section titles, dropdown, map
│   ├── layout/    header, footer, side panel, preloader, layout
│   └── sections/  sections shared between pages
├── pages/         one folder per page, each with its own sections/
├── routes/        route table and paths
├── hooks/         sliders, smooth scroll, animations, video popup
├── data/          text, links and image lists
├── utils/         small helpers and library setup
├── styles/        CSS split by section (start at index.css)
├── App.jsx
└── main.jsx
```

## Common edits

- **Images:** the files in `src/assets/images` are size-labelled placeholders. Replace them
  using the same file names. The logo is in `images/brand`.
- **Menu and footer links:** `src/data/navigation.js`
- **Social links:** `src/data/social.js` (currently `#`)
- **Services, projects, team, blog cards:** `src/data/`

## Before going live

- **Forms have no backend.** Contact and consultation forms show a "not connected" message
  (`src/hooks/useUnconnectedForm.js`). Newsletter and project filter forms do nothing
  (`src/utils/preventSubmit.js`).
- **Pages without a destination:** team and blog links go to About. Footer "News & Updates",
  "Terms & Conditions" and "Privacy Policy" have no dedicated page.
- **Hosting:** serve `index.html` for every route, otherwise refreshing `/about` returns 404.
- **CSS minifier:** keep `cssMinify: 'esbuild'` in `vite.config.js`. The default minifier
  drops some Bootstrap spacing rules that the theme relies on.
