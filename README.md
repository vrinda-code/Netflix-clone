# StreamFlix — Netflix Clone

A Netflix-style movie browsing UI built with plain HTML, CSS, and JavaScript, pulling live movie data from [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

**Live demo:** _(add your GitHub Pages link here once deployed)_

![screenshot placeholder](screenshot.png)

## Features

- Hero banner spotlighting a random popular movie
- Horizontal scrolling rows by category (Trending, Popular, Top Rated, and genre-based rows)
- Click any poster to open a detail modal (overview, rating, runtime, genres)
- Search movies by title
- "My List" — add/remove titles, saved in `localStorage`
- Responsive layout, keyboard-accessible modal (Esc to close), respects reduced-motion preference

## Tech

- Vanilla HTML/CSS/JS — no framework, no build step
- [TMDB API](https://developers.themoviedb.org/3) for movie data and images
- `localStorage` for persisting "My List" between visits

## Setup

1. Clone this repo:
   ```bash
   git clone https://github.com/YOUR_USERNAME/netflix-clone.git
   cd netflix-clone
   ```
2. Get a free TMDB API key: create an account at [themoviedb.org](https://www.themoviedb.org/), go to **Settings → API**, and request a key (approved instantly for personal use).
3. Open `script.js` and paste your key into the `API_KEY` constant near the top:
   ```js
   const API_KEY = "your-real-key-here";
   ```
4. Open `index.html` in a browser (or use a local server, e.g. `npx serve` or the VS Code "Live Server" extension).

## Project structure

```
netflix-clone/
├── index.html      # markup
├── style.css        # styling
├── script.js        # TMDB fetch logic, rendering, search, modal, My List
└── README.md
```

## What I built this to practice

- Consuming a REST API (fetch, async/await, error handling)
- Building UI state (My List) that persists across sessions
- Responsive, component-like layout without a framework
- Accessible modal patterns (focus, Escape to close, reduced motion)

## Notes

- This is a learning/portfolio project inspired by Netflix's UI. It is not affiliated with or endorsed by Netflix, and uses TMDB data under TMDB's terms of use.
- Ideas for extending it: pagination/infinite scroll on search, a details page instead of a modal, video trailers via the TMDB `/videos` endpoint, user auth with a backend.
