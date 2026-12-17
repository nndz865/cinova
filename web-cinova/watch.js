// Cinova Web Player — Cinemeta Catalog + Multi-Server Embed Player + JSON Watchlist
const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
const WATCHLIST_KEY = 'cinova_web_watchlist_v1';

const SERVERS = [
  {
    id: 'vidsrc_cc',
    name: 'Server 1 (VidSrc CC)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`
        : `https://vidsrc.cc/v2/embed/movie/${id}`,
  },
  {
    id: 'vidsrc_xyz',
    name: 'Server 2 (VidSrc XYZ)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidsrc.xyz/embed/tv/${id}/${s}-${e}`
        : `https://vidsrc.xyz/embed/movie/${id}`,
  },
  {
    id: 'vidsrc_icu',
    name: 'Server 3 (VidSrc ICU)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidsrc.icu/embed/tv/${id}/${s}/${e}`
        : `https://vidsrc.icu/embed/movie/${id}`,
  },
  {
    id: 'autoembed',
    name: 'Server 4 (AutoEmbed)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}`
        : `https://player.autoembed.cc/embed/movie/${id}`,
  },
  {
    id: 'twoembed',
    name: 'Server 5 (2Embed)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`
        : `https://www.2embed.cc/embed/${id}`,
  },
];

const GENRES = [
  'All',
  'Action',
  'Sci-Fi',
  'Thriller',
  'Comedy',
  'Drama',
  'Horror',
  'Animation',
  'Romance',
  'Adventure',
  'Crime',
];

const state = {
  tab: 'movie', // 'movie' | 'series' | 'watchlist'
  genre: 'All',
  query: '',
  items: [],
  activeItem: null,
  activeServerIdx: 0,
  activeSeason: 1,
  activeEpisode: 1,
  episodesBySeason: {},
  watchlist: loadWatchlist(),
};

function loadWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWatchlist() {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(state.watchlist));
  } catch {}
}

function isInWatchlist(id) {
  return state.watchlist.some(item => item.id === id);
}

function toggleWatchlist(item) {
  if (!item || !item.id) return;
  if (isInWatchlist(item.id)) {
    state.watchlist = state.watchlist.filter(x => x.id !== item.id);
  } else {
    state.watchlist.unshift({
      id: item.id,
      type: item.type || 'movie',
      name: item.name || item.title || 'Untitled',
      poster: item.poster || '',
      releaseInfo: item.releaseInfo || '',
      imdbRating: item.imdbRating || '',
      description: item.description || '',
      genres: item.genres || [],
      updatedAt: Date.now(),
    });
  }
  saveWatchlist();
  updateWatchlistButtons();
  if (state.tab === 'watchlist') {
    renderWatchlistView();
  }
}

// DOM refs
const els = {
  heroSection: document.getElementById('heroSection'),
  genreBar: document.getElementById('genreBar'),
  sectionTitle: document.getElementById('sectionTitle'),
  sectionCount: document.getElementById('sectionCount'),
  watchlistToolbar: document.getElementById('watchlistToolbar'),
  mediaGrid: document.getElementById('mediaGrid'),
  statusBox: document.getElementById('statusBox'),
  searchInput: document.getElementById('searchInput'),
  searchClear: document.getElementById('searchClear'),
  playerModal: document.getElementById('playerModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalSubtitle: document.getElementById('modalSubtitle'),
  modalClose: document.getElementById('modalClose'),
  serverBar: document.getElementById('serverBar'),
  playerIframe: document.getElementById('playerIframe'),
  modalSynopsis: document.getElementById('modalSynopsis'),
  modalWatchlistBtn: document.getElementById('modalWatchlistBtn'),
  episodesSection: document.getElementById('episodesSection'),
  seasonSelect: document.getElementById('seasonSelect'),
  episodesGrid: document.getElementById('episodesGrid'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  importJsonInput: document.getElementById('importJsonInput'),
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFallbackPoster(title) {
  return `https://placehold.jp/24/1c1c26/ffffff/300x450.png?text=${encodeURIComponent(
    title || 'Cinova',
  )}`;
}

function renderGenres() {
  if (state.tab === 'watchlist' || state.query.trim()) {
    els.genreBar.style.display = 'none';
    return;
  }
  els.genreBar.style.display = 'flex';
  els.genreBar.innerHTML = GENRES.map(
    g =>
      `<button class="genre-chip ${state.genre === g ? 'active' : ''}" data-genre="${g}">${
        g === 'All' ? 'Semua Genre' : g
      }</button>`,
  ).join('');

  els.genreBar.querySelectorAll('.genre-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.genre = btn.dataset.genre;
      renderGenres();
      loadCatalog();
    });
  });
}

function renderHero(item) {
  if (!item || state.tab === 'watchlist' || state.query.trim()) {
    els.heroSection.style.display = 'none';
    return;
  }
  els.heroSection.style.display = 'flex';
  const backdrop = `https://images.metahub.space/background/medium/${item.id}/img`;
  const saved = isInWatchlist(item.id);
  const genrePills = (item.genres || [])
    .slice(0, 3)
    .map(g => `<span class="pill">${escapeHtml(g)}</span>`)
    .join('');

  els.heroSection.innerHTML = `
    <img class="hero-bg" src="${backdrop}" alt="${escapeHtml(item.name)}" onerror="this.src='${
    item.poster || ''
  }'" />
    <div class="hero-gradient"></div>
    <div class="hero-body">
      <div class="hero-meta">
        <span class="pill pill-rating">★ ${escapeHtml(item.imdbRating || 'HD')}</span>
        ${item.releaseInfo ? `<span class="pill">${escapeHtml(item.releaseInfo)}</span>` : ''}
        ${genrePills}
      </div>
      <h1 class="hero-title">${escapeHtml(item.name)}</h1>
      <p class="hero-desc">${escapeHtml(
        item.description || 'Streaming bebas iklan langsung di browser dengan multi-server Cinova.',
      )}</p>
      <div class="hero-actions">
        <button class="btn-primary" id="heroWatchBtn">▶ Tonton Sekarang</button>
        <button class="btn-secondary" id="heroWatchlistBtn">${
          saved ? '✓ Di Watchlist' : '+ Simpan ke Watchlist'
        }</button>
      </div>
    </div>
  `;

  document.getElementById('heroWatchBtn').addEventListener('click', () => openPlayer(item));
  document.getElementById('heroWatchlistBtn').addEventListener('click', () => {
    toggleWatchlist(item);
    renderHero(item);
  });
}

function renderGrid(items) {
  els.statusBox.style.display = 'none';
  if (!items || items.length === 0) {
    els.mediaGrid.innerHTML = '';
    els.statusBox.style.display = 'block';
    els.statusBox.innerHTML =
      state.tab === 'watchlist'
        ? '<p>Watchlist kamu masih kosong. Simpan film atau serial agar muncul di sini.</p>'
        : '<p>Tidak ada film atau serial yang cocok. Coba kata kunci atau genre lain.</p>';
    return;
  }

  els.mediaGrid.innerHTML = items
    .map((item, idx) => {
      const poster = item.poster || getFallbackPoster(item.name);
      return `
        <article class="media-card" data-idx="${idx}">
          <div class="poster-box">
            <img loading="lazy" src="${escapeHtml(poster)}" alt="${escapeHtml(
        item.name,
      )}" onerror="this.src='${getFallbackPoster(item.name)}'" />
            <span class="type-badge">${item.type === 'series' ? 'TV' : 'Film'}</span>
            ${
              item.imdbRating
                ? `<span class="rating-badge">★ ${escapeHtml(item.imdbRating)}</span>`
                : ''
            }
          </div>
          <div class="card-info">
            <div class="card-title">${escapeHtml(item.name)}</div>
            <div class="card-year">${escapeHtml(item.releaseInfo || '')}</div>
          </div>
        </article>
      `;
    })
    .join('');

  els.mediaGrid.querySelectorAll('.media-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.idx);
      const selected = items[idx];
      if (selected) openPlayer(selected);
    });
  });
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function loadCatalog() {
  if (state.tab === 'watchlist') {
    renderWatchlistView();
    return;
  }

  els.watchlistToolbar.style.display = 'none';
  els.mediaGrid.innerHTML = '';
  els.statusBox.style.display = 'block';
  els.statusBox.innerHTML = '<div class="spinner"></div><p>Memuat katalog Cinova...</p>';

  try {
    let items = [];
    const q = state.query.trim();

    if (q) {
      els.sectionTitle.textContent = `Hasil Pencarian: "${q}"`;
      const [moviesData, seriesData] = await Promise.all([
        fetchJson(`${CINEMETA_BASE}/catalog/movie/top/search=${encodeURIComponent(q)}.json`).catch(
          () => ({metas: []}),
        ),
        fetchJson(`${CINEMETA_BASE}/catalog/series/top/search=${encodeURIComponent(q)}.json`).catch(
          () => ({metas: []}),
        ),
      ]);
      items = [...(moviesData.metas || []), ...(seriesData.metas || [])]
        .filter(m => m.id && m.id.startsWith('tt'))
        .slice(0, 48);
    } else {
      const catalogType = state.tab === 'series' ? 'series' : 'movie';
      const label = catalogType === 'series' ? 'Serial TV Populer' : 'Film Populer';
      els.sectionTitle.textContent =
        state.genre === 'All' ? label : `${label} — ${state.genre}`;

      const url =
        state.genre === 'All'
          ? `${CINEMETA_BASE}/catalog/${catalogType}/top.json`
          : `${CINEMETA_BASE}/catalog/${catalogType}/top/genre=${encodeURIComponent(
              state.genre,
            )}.json`;

      const data = await fetchJson(url);
      items = (data.metas || []).filter(m => m.id && m.id.startsWith('tt')).slice(0, 48);
    }

    state.items = items;
    els.sectionCount.textContent = `${items.length} judul`;
    renderHero(items[0]);
    renderGrid(items);
  } catch (err) {
    console.error(err);
    els.statusBox.style.display = 'block';
    els.statusBox.innerHTML =
      '<p>Gagal memuat katalog. Periksa koneksi internet lalu muat ulang halaman.</p>';
  }
}

function renderWatchlistView() {
  els.heroSection.style.display = 'none';
  els.genreBar.style.display = 'none';
  els.watchlistToolbar.style.display = 'flex';
  els.sectionTitle.textContent = 'Watchlist Saya';
  els.sectionCount.textContent = `${state.watchlist.length} judul tersimpan`;
  renderGrid(state.watchlist);
}

function renderServerButtons() {
  els.serverBar.innerHTML =
    '<span class="server-label">Pilih Server:</span>' +
    SERVERS.map(
      (srv, idx) =>
        `<button class="server-btn ${idx === state.activeServerIdx ? 'active' : ''}" data-srv="${idx}">${
          srv.name
        }</button>`,
    ).join('');

  els.serverBar.querySelectorAll('.server-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeServerIdx = Number(btn.dataset.srv);
      renderServerButtons();
      loadActiveIframe();
    });
  });
}

function loadActiveIframe() {
  const item = state.activeItem;
  if (!item) return;
  const server = SERVERS[state.activeServerIdx] || SERVERS[0];
  const embedUrl = server.buildUrl(
    item.type || 'movie',
    item.id,
    state.activeSeason,
    state.activeEpisode,
  );
  els.playerIframe.src = embedUrl;
}

function updateWatchlistButtons() {
  if (!state.activeItem) return;
  const saved = isInWatchlist(state.activeItem.id);
  els.modalWatchlistBtn.textContent = saved ? '✓ Tersimpan di Watchlist' : '+ Simpan ke Watchlist';
}

function renderEpisodesForSeason(seasonNum) {
  const eps = state.episodesBySeason[seasonNum] || [];
  els.episodesGrid.innerHTML = eps
    .map(
      ep => `
      <button class="ep-btn ${
        Number(seasonNum) === state.activeSeason && Number(ep.episode) === state.activeEpisode
          ? 'active'
          : ''
      }" data-ep="${ep.episode}">
        <div class="ep-num">Episode ${ep.episode}</div>
        <div class="ep-name">${escapeHtml(ep.name || ep.title || `Episode ${ep.episode}`)}</div>
      </button>
    `,
    )
    .join('');

  els.episodesGrid.querySelectorAll('.ep-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeSeason = Number(seasonNum);
      state.activeEpisode = Number(btn.dataset.ep);
      renderEpisodesForSeason(seasonNum);
      loadActiveIframe();
    });
  });
}

async function openPlayer(item, initialSeason = 1, initialEpisode = 1) {
  state.activeItem = item;
  state.activeSeason = initialSeason;
  state.activeEpisode = initialEpisode;
  state.episodesBySeason = {};

  els.modalTitle.textContent = item.name || item.id;
  els.modalSubtitle.textContent = [
    item.type === 'series' ? 'Serial TV' : 'Film',
    item.releaseInfo,
    item.imdbRating ? `IMDb ★ ${item.imdbRating}` : '',
  ]
    .filter(Boolean)
    .join(' • ');
  els.modalSynopsis.textContent = item.description || 'Memuat sinopsis...';
  els.episodesSection.style.display = 'none';

  renderServerButtons();
  updateWatchlistButtons();
  loadActiveIframe();

  els.playerModal.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Fetch full metadata (synopsis & seasons/episodes for series)
  try {
    const metaType = item.type === 'series' ? 'series' : 'movie';
    const data = await fetchJson(`${CINEMETA_BASE}/meta/${metaType}/${item.id}.json`);
    const meta = data.meta;
    if (meta && state.activeItem?.id === item.id) {
      els.modalTitle.textContent = meta.name || item.name || item.id;
      els.modalSynopsis.textContent =
        meta.description || 'Nikmati streaming tanpa gangguan melalui Cinova Web Player.';

      if (metaType === 'series' && Array.isArray(meta.videos) && meta.videos.length > 0) {
        const grouped = {};
        meta.videos.forEach(v => {
          const s = Number(v.season || 0);
          if (s <= 0) return;
          if (!grouped[s]) grouped[s] = [];
          grouped[s].push(v);
        });
        const seasons = Object.keys(grouped)
          .map(Number)
          .sort((a, b) => a - b);

        if (seasons.length > 0) {
          state.episodesBySeason = grouped;
          if (!grouped[state.activeSeason]) {
            state.activeSeason = seasons[0];
            state.activeEpisode = grouped[seasons[0]][0]?.episode || 1;
          }
          els.seasonSelect.innerHTML = seasons
            .map(s => `<option value="${s}">Season ${s}</option>`)
            .join('');
          els.seasonSelect.value = String(state.activeSeason);
          els.episodesSection.style.display = 'block';
          renderEpisodesForSeason(state.activeSeason);
        }
      }
    }
  } catch (err) {
    console.warn('Meta load warning:', err);
  }
}

function closePlayer() {
  els.playerModal.classList.remove('open');
  els.playerIframe.src = 'about:blank';
  document.body.style.overflow = '';
}

// Watchlist JSON Export/Import (compatible with Cinova Android backup format)
function exportWatchlistJson() {
  const payload = {
    app: 'Cinova',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    count: state.watchlist.length,
    items: state.watchlist.map(item => ({
      title: item.name,
      link: `https://cinova.loc.cc/watch.html?imdb=${item.id}&type=${item.type || 'movie'}`,
      provider: 'cinova-web',
      poster: item.poster || '',
      id: item.id,
      type: item.type || 'movie',
      updatedAt: item.updatedAt || Date.now(),
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinova-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// Event bindings
document.querySelectorAll('.nav-tab').forEach(tabBtn => {
  tabBtn.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
    tabBtn.classList.add('active');
    state.tab = tabBtn.dataset.tab;
    state.genre = 'All';
    state.query = '';
    els.searchInput.value = '';
    els.searchClear.classList.remove('visible');
    renderGenres();
    loadCatalog();
  });
});

let searchTimer;
els.searchInput.addEventListener('input', e => {
  const val = e.target.value;
  els.searchClear.classList.toggle('visible', val.length > 0);
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = val;
    if (state.tab === 'watchlist') {
      state.tab = 'movie';
      document.querySelectorAll('.nav-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === 'movie');
      });
    }
    renderGenres();
    loadCatalog();
  }, 380);
});

els.searchClear.addEventListener('click', () => {
  els.searchInput.value = '';
  els.searchClear.classList.remove('visible');
  state.query = '';
  renderGenres();
  loadCatalog();
});

els.modalClose.addEventListener('click', closePlayer);
els.playerModal.addEventListener('click', e => {
  if (e.target === els.playerModal) closePlayer();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && els.playerModal.classList.contains('open')) {
    closePlayer();
  }
});

els.modalWatchlistBtn.addEventListener('click', () => {
  if (state.activeItem) toggleWatchlist(state.activeItem);
});

els.seasonSelect.addEventListener('change', e => {
  const season = Number(e.target.value);
  state.activeSeason = season;
  const firstEp = state.episodesBySeason[season]?.[0]?.episode || 1;
  state.activeEpisode = Number(firstEp);
  renderEpisodesForSeason(season);
  loadActiveIframe();
});

els.exportJsonBtn.addEventListener('click', exportWatchlistJson);
els.importJsonInput.addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : parsed.items || [];
    let added = 0;
    arr.forEach(entry => {
      const id =
        entry.id ||
        (typeof entry.link === 'string' && entry.link.match(/tt\d+/)?.[0]) ||
        null;
      if (id && !isInWatchlist(id)) {
        state.watchlist.push({
          id,
          type: entry.type || 'movie',
          name: entry.title || entry.name || id,
          poster: entry.poster || '',
          updatedAt: entry.updatedAt || Date.now(),
        });
        added++;
      }
    });
    saveWatchlist();
    renderWatchlistView();
    alert(added > 0 ? `Berhasil mengimpor ${added} judul!` : 'Semua judul sudah ada di Watchlist.');
  } catch {
    alert('File JSON tidak valid.');
  }
  e.target.value = '';
});

// Boot + handle deep-link (?imdb=tt...&type=movie|series&s=1&e=1)
renderGenres();
loadCatalog().then(() => {
  const params = new URLSearchParams(window.location.search);
  const imdb = params.get('imdb');
  const titleParam = params.get('title');
  if (imdb && imdb.startsWith('tt')) {
    const type = params.get('type') === 'series' ? 'series' : 'movie';
    const s = Number(params.get('s') || 1);
    const e = Number(params.get('e') || 1);
    openPlayer({id: imdb, type, name: titleParam || imdb}, s, e);
  } else if (titleParam) {
    els.searchInput.value = titleParam;
    els.searchClear.classList.add('visible');
    state.query = titleParam;
    renderGenres();
    loadCatalog();
  }
});
