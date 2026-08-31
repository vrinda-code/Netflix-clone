/* ============================================================
   StreamFlix — Netflix-style clone powered by the TMDB API
   Get a free API key at https://www.themoviedb.org/settings/api
   ============================================================ */

const API_KEY = "186025b3b97cf0eb3f8477327b57fdc0"; // <-- paste your TMDB API key here
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_W500 = "https://image.tmdb.org/t/p/w500";
const IMG_ORIGINAL = "https://image.tmdb.org/t/p/original";

// Rows shown on the homepage: [Title, endpoint]
const ROWS = [
  ["Trending Now", "/trending/movie/week"],
  ["Popular on StreamFlix", "/movie/popular"],
  ["Top Rated", "/movie/top_rated"],
  ["Action & Adventure", "/discover/movie?with_genres=28"],
  ["Comedies", "/discover/movie?with_genres=35"],
  ["Horror", "/discover/movie?with_genres=27"],
  ["Sci-Fi & Fantasy", "/discover/movie?with_genres=878"],
  ["Animation", "/discover/movie?with_genres=16"],
];

const state = {
  myList: JSON.parse(localStorage.getItem("streamflix_mylist") || "[]"),
  genreMap: {},
};

const rowsContainer = document.getElementById("rows");
const myListSection = document.getElementById("myListSection");
const myListContainer = document.getElementById("myListContainer");
const myListEmpty = document.getElementById("myListEmpty");
const myListLink = document.getElementById("myListLink");

async function tmdb(path) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${BASE_URL}${path}${sep}api_key=${API_KEY}&language=en-US`);
  if (!res.ok) throw new Error(`TMDB request failed: ${res.status}`);
  return res.json();
}

function checkApiKey() {
  if (!API_KEY || API_KEY === "YOUR_TMDB_API_KEY") {
    rowsContainer.innerHTML = `
      <div class="row" style="padding: 0 4%;">
        <h3 class="row__title" style="padding:0 0 10px;">API key missing</h3>
        <p style="color: var(--text-muted); max-width: 520px;">
          Add your free TMDB API key in <code>script.js</code> (the <code>API_KEY</code> constant at the top)
          to load movies. Get one at
          <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener" style="color: var(--red); text-decoration: underline;">themoviedb.org/settings/api</a>.
        </p>
      </div>`;
    return false;
  }
  return true;
}

// ---------- Genre lookup ----------
async function loadGenres() {
  try {
    const data = await tmdb("/genre/movie/list");
    data.genres.forEach((g) => (state.genreMap[g.id] = g.name));
  } catch (e) {
    console.error("Failed to load genres", e);
  }
}

// ---------- Hero ----------
async function loadHero() {
  try {
    const data = await tmdb("/movie/popular");
    const pick = data.results[Math.floor(Math.random() * Math.min(5, data.results.length))];
    document.getElementById("hero").style.backgroundImage = `url(${IMG_ORIGINAL}${pick.backdrop_path})`;
    document.getElementById("heroTitle").textContent = pick.title;
    document.getElementById("heroOverview").textContent = pick.overview;
    document.getElementById("heroInfoBtn").onclick = () => openModal(pick.id);
    document.getElementById("heroPlayBtn").onclick = () => openModal(pick.id);
  } catch (e) {
    console.error("Failed to load hero", e);
  }
}

// ---------- Rows ----------
function renderRow(title, movies, containerEl) {
  if (!movies.length) return;
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `<h3 class="row__title">${title}</h3><div class="row__list"></div>`;
  const list = row.querySelector(".row__list");

  movies.forEach((movie) => {
    if (!movie.poster_path) return;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${IMG_W500}${movie.poster_path}" alt="${movie.title}" loading="lazy" />
      <button class="card__add" aria-label="Add to My List">+</button>
    `;
    card.querySelector("img").onclick = () => openModal(movie.id);
    const addBtn = card.querySelector(".card__add");
    updateAddButton(addBtn, movie.id);
    addBtn.onclick = (e) => {
      e.stopPropagation();
      toggleMyList(movie, addBtn);
    };
    list.appendChild(card);
  });

  containerEl.appendChild(row);
}

async function loadRows() {
  for (const [title, endpoint] of ROWS) {
    try {
      const data = await tmdb(endpoint);
      renderRow(title, data.results, rowsContainer);
    } catch (e) {
      console.error(`Failed to load row: ${title}`, e);
    }
  }
}

// ---------- My List ----------
function saveMyList() {
  localStorage.setItem("streamflix_mylist", JSON.stringify(state.myList));
}

function isInMyList(id) {
  return state.myList.some((m) => m.id === id);
}

function toggleMyList(movie, btnEl) {
  if (isInMyList(movie.id)) {
    state.myList = state.myList.filter((m) => m.id !== movie.id);
  } else {
    state.myList.push({
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
    });
  }
  saveMyList();
  if (btnEl) updateAddButton(btnEl, movie.id);
  renderMyList();
}

function updateAddButton(btnEl, movieId) {
  if (isInMyList(movieId)) {
    btnEl.classList.add("added");
    btnEl.textContent = "✓";
  } else {
    btnEl.classList.remove("added");
    btnEl.textContent = "+";
  }
}

function renderMyList() {
  myListContainer.innerHTML = "";
  if (!state.myList.length) {
    myListEmpty.style.display = "block";
    return;
  }
  myListEmpty.style.display = "none";
  state.myList.forEach((movie) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${IMG_W500}${movie.poster_path}" alt="${movie.title}" loading="lazy" />
      <button class="card__add added" aria-label="Remove from My List">✓</button>
    `;
    card.querySelector("img").onclick = () => openModal(movie.id);
    card.querySelector(".card__add").onclick = (e) => {
      e.stopPropagation();
      toggleMyList(movie);
    };
    myListContainer.appendChild(card);
  });
}

myListLink.onclick = (e) => {
  e.preventDefault();
  const showingList = myListSection.style.display !== "none";
  myListSection.style.display = showingList ? "none" : "block";
  rowsContainer.style.display = showingList ? "block" : "none";
  document.getElementById("hero").style.display = showingList ? "flex" : "none";
  if (!showingList) renderMyList();
};

// ---------- Modal ----------
const modalOverlay = document.getElementById("modalOverlay");

async function openModal(movieId) {
  try {
    const movie = await tmdb(`/movie/${movieId}`);
    document.getElementById("modalBackdrop").style.backgroundImage = movie.backdrop_path
      ? `url(${IMG_ORIGINAL}${movie.backdrop_path})`
      : `url(${IMG_W500}${movie.poster_path})`;
    document.getElementById("modalTitle").textContent = movie.title;
    document.getElementById("modalOverview").textContent = movie.overview;
    document.getElementById("modalRating").textContent = `★ ${movie.vote_average.toFixed(1)}`;
    document.getElementById("modalYear").textContent = movie.release_date ? movie.release_date.slice(0, 4) : "—";
    document.getElementById("modalRuntime").textContent = movie.runtime ? `${movie.runtime} min` : "";
    document.getElementById("modalGenres").textContent = movie.genres.map((g) => g.name).join(", ");

    const listBtn = document.getElementById("modalListBtn");
    updateAddButton(listBtn, movie.id);
    listBtn.onclick = () => toggleMyList(movie, listBtn);

    modalOverlay.classList.add("open");
  } catch (e) {
    console.error("Failed to load movie details", e);
  }
}

document.getElementById("modalClose").onclick = () => modalOverlay.classList.remove("open");
modalOverlay.onclick = (e) => {
  if (e.target === modalOverlay) modalOverlay.classList.remove("open");
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") modalOverlay.classList.remove("open");
});

// ---------- Search ----------
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

async function runSearch() {
  const query = searchInput.value.trim();
  if (!query) return;
  try {
    const data = await tmdb(`/search/movie?query=${encodeURIComponent(query)}`);
    rowsContainer.innerHTML = "";
    myListSection.style.display = "none";
    document.getElementById("hero").style.display = "none";
    rowsContainer.style.display = "block";
    renderRow(`Results for "${query}"`, data.results, rowsContainer);
    if (!data.results.length) {
      rowsContainer.innerHTML = `<p class="empty-msg">No results found for "${query}".</p>`;
    }
  } catch (e) {
    console.error("Search failed", e);
  }
}

searchBtn.onclick = runSearch;
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runSearch();
});

// ---------- Navbar scroll effect ----------
window.addEventListener("scroll", () => {
  document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 40);
});

// ---------- Init ----------
async function init() {
  if (!checkApiKey()) return;
  await loadGenres();
  await loadHero();
  await loadRows();
  renderMyList();
}

init();
