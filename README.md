# Aarun Pong — Software Development Portfolio

A fully static portfolio: no build step, no install step, no backend.
Pure HTML + CSS + JavaScript (Anime.js and Google Fonts load from CDNs).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page — entry point hosts look for |
| `styles.css` | Malaysian-inspired theme (edit colors in `:root` at the top) |
| `script.js` | Canvas particles, Anime.js reveals, mobile menu, stat counters |
| `favicon.svg` | Browser tab icon |
| `README.md` | This guide |

## Preview locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy (free options — pick one)

### Option 1: GitHub Pages

1. Create a new repository on GitHub (e.g. `portfolio`).
2. From this folder, run:

```bash
git init
git add .
git commit -m "Deploy portfolio"
git branch -M main
git remote add origin https://github.com/majonecodex/portfolio.git
git push -u origin main
```

3. On GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save**.
4. Your site appears at `https://YOUR-USERNAME.github.io/portfolio/`.

### Option 2: Netlify (fastest)

- Drag this whole folder onto <https://app.netlify.com/drop> — done.
- Or connect the Git repo: **Build command:** (leave empty), **Publish directory:** `.`

### Option 3: Vercel

```bash
npx vercel --prod
```

- Framework preset: **Other**, build command: (none), output directory: `./`

### Option 4: Cloudflare Pages

1. **Workers & Pages → Create → Pages → Upload assets** and drop this folder, or connect the Git repo.
2. Build command: (none) — Output directory: `/`

## Customizing later

- Search `index.html` for the `EDIT` comments: hero copy, stats (`data-target`), project descriptions + links, experience, contact details.
- Colors: edit the `:root` variables at the top of `styles.css`.
- Project links currently use working `mailto:` actions; swap any of them for GitHub/demo URLs when ready.
