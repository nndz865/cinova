// Cinova Web Player — Multi-Row Home (Horor Indonesia + Film Indonesia + Global + TV + Anime)
// Uses 6 fast Indonesia-verified unblocked embed servers + instant iframe loader
const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
const WATCHLIST_KEY = 'cinova_web_watchlist_v1';
const LAST_SERVER_KEY = 'cinova_web_last_server_idx';

// Verified fast HTTP 200 OK servers from Indonesia (fastest first!)
const SERVERS = [
  {
    id: 'multiembed',
    name: 'Server 1 (SuperEmbed ⚡)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://multiembed.mov/?video_id=${id}&s=${s}&e=${e}`
        : `https://multiembed.mov/?video_id=${id}`,
  },
  {
    id: 'vidfast',
    name: 'Server 2 (VidFast)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidfast.pro/tv/${id}/${s}/${e}`
        : `https://vidfast.pro/movie/${id}`,
  },
  {
    id: 'vidsrc_nl',
    name: 'Server 3 (VidSrc NL)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://player.vidsrc.nl/embed/tv/${id}/${s}/${e}`
        : `https://player.vidsrc.nl/embed/movie/${id}`,
  },
  {
    id: 'vidsrc_vip',
    name: 'Server 4 (VidSrc VIP)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidsrc.vip/embed/tv/${id}/${s}/${e}`
        : `https://vidsrc.vip/embed/movie/${id}`,
  },
  {
    id: 'vidsrc_to',
    name: 'Server 5 (VidSrc TO)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://vidsrc.to/embed/tv/${id}/${s}/${e}`
        : `https://vidsrc.to/embed/movie/${id}`,
  },
  {
    id: 'embed_su',
    name: 'Server 6 (Embed SU)',
    buildUrl: (type, id, s, e) =>
      type === 'series'
        ? `https://embed.su/embed/tv/${id}/${s}/${e}`
        : `https://embed.su/embed/movie/${id}`,
  },
];

// Curated Indonesian Horror Movies (Verified IMDb IDs)
const INDONESIAN_HORROR = [
  {
    id: 'tt11013610',
    type: 'movie',
    name: 'KKN di Desa Penari',
    releaseInfo: '2022',
    imdbRating: '6.0',
    genres: ['Horror', 'Mystery', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt11013610/img',
    description:
      'Enam mahasiswa melaksanakan KKN di sebuah desa terpencil yang menyimpan misteri penari gaib Badarawuhi.',
  },
  {
    id: 'tt7076834',
    type: 'movie',
    name: 'Pengabdi Setan',
    releaseInfo: '2017',
    imdbRating: '6.5',
    genres: ['Horror', 'Mystery', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt7076834/img',
    description:
      'Setelah ibu mereka meninggal karena penyakit aneh selama tiga tahun, teror mengerikan mulai menghantui keluarga Rini.',
  },
  {
    id: 'tt27004148',
    type: 'movie',
    name: 'Siksa Kubur',
    releaseInfo: '2024',
    imdbRating: '7.0',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt27004148/img',
    description:
      'Sita tidak percaya agama dan bertekad membuktikan bahwa siksa kubur tidak nyata dengan masuk ke liang lahat orang paling berdosa.',
  },
  {
    id: 'tt23136186',
    type: 'movie',
    name: 'Sewu Dino',
    releaseInfo: '2023',
    imdbRating: '6.0',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt23136186/img',
    description:
      'Sri direkrut keluarga Atmojo untuk melakukan ritual memandikan Dela yang terkena santet mengerikan Sewu Dino.',
  },
  {
    id: 'tt9000302',
    type: 'movie',
    name: 'Perempuan Tanah Jahanam',
    releaseInfo: '2019',
    imdbRating: '6.6',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt9000302/img',
    description:
      'Maya kembali ke desa leluhurnya untuk mencari warisan, namun justru diburu penduduk desa demi memutus kutukan kelam.',
  },
  {
    id: 'tt28763074',
    type: 'movie',
    name: 'Badarawuhi di Desa Penari',
    releaseInfo: '2024',
    imdbRating: '5.8',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt28763074/img',
    description:
      'Mila pergi ke Desa Penari untuk mengembalikan gelang sakral milik Badarawuhi demi menyembuhkan ibunya.',
  },
  {
    id: 'tt18436986',
    type: 'movie',
    name: 'Qodrat',
    releaseInfo: '2022',
    imdbRating: '6.5',
    genres: ['Horror', 'Action', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt18436986/img',
    description:
      'Ustaz Qodrat pulang ke pesantren tempatnya menuntut ilmu dan harus menghadapi gangguan iblis Assuala yang merasuki warga.',
  },
  {
    id: 'tt11448138',
    type: 'movie',
    name: 'Ivanna',
    releaseInfo: '2022',
    imdbRating: '5.8',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt11448138/img',
    description:
      'Ambar yang memiliki keterbatasan penglihatan mendapatkan penglihatan mengerikan tentang arwah Ivanna di panti jompo.',
  },
  {
    id: 'tt30750109',
    type: 'movie',
    name: 'Pemandi Jenazah',
    releaseInfo: '2024',
    imdbRating: '6.2',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt30750109/img',
    description:
      'Lela mewarisi profesi ibunya sebagai pemandi jenazah dan mulai menemukan kejanggalan misterius pada jasad-jasad di desanya.',
  },
  {
    id: 'tt6496236',
    type: 'movie',
    name: 'Danur',
    releaseInfo: '2017',
    imdbRating: '5.6',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt6496236/img',
    description:
      'Risa memiliki kemampuan melihat makhluk gaib dan bersahabat dengan tiga anak hantu Belanda hingga teror baru muncul.',
  },
];

// Curated Indonesian Popular Movies (Verified IMDb IDs)
const INDONESIAN_MOVIES = [
  {
    id: 'tt28856462',
    type: 'movie',
    name: 'Agak Laen',
    releaseInfo: '2024',
    imdbRating: '7.6',
    genres: ['Comedy', 'Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt28856462/img',
    description:
      'Empat sahabat penjaga rumah hantu pasar malam panik saat seorang pengunjung meninggal di wahana mereka, malah membuatnya viral.',
  },
  {
    id: 'tt1899353',
    type: 'movie',
    name: 'The Raid: Redemption',
    releaseInfo: '2011',
    imdbRating: '7.6',
    genres: ['Action', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt1899353/img',
    description:
      'Tim SWAT terjebak di gedung apartemen 30 lantai yang dikuasai gembong kriminal paling kejam di Jakarta.',
  },
  {
    id: 'tt2265171',
    type: 'movie',
    name: 'The Raid 2: Berandal',
    releaseInfo: '2014',
    imdbRating: '7.9',
    genres: ['Action', 'Crime', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt2265171/img',
    description:
      'Rama menyamar masuk ke sindikat kriminal Jakarta demi membongkar korupsi dan melindungi keluarganya.',
  },
  {
    id: 'tt13484872',
    type: 'movie',
    name: 'Mencuri Raden Saleh',
    releaseInfo: '2022',
    imdbRating: '7.3',
    genres: ['Action', 'Crime', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt13484872/img',
    description:
      'Sekelompok anak muda dengan keahlian berbeda merencanakan pencurian lukisan bersejarah Penangkapan Pangeran Diponegoro.',
  },
  {
    id: 'tt27490380',
    type: 'movie',
    name: '13 Bom di Jakarta',
    releaseInfo: '2023',
    imdbRating: '6.6',
    genres: ['Action', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt27490380/img',
    description:
      'Kota Jakarta mencekam ketika jaringan teroris menyebar 13 bom dan mengancam meledakkannya setiap 8 jam.',
  },
];

const GENRES = [
  {key: 'All', label: 'Beranda Lengkap'},
  {key: 'Horor Indonesia', label: '🇮🇩 Horor Indonesia'},
  {key: 'Film Indonesia', label: '🇮🇩 Film Indonesia'},
  {key: 'Horror', label: 'Horror'},
  {key: 'Action', label: 'Action'},
  {key: 'Sci-Fi', label: 'Sci-Fi'},
  {key: 'Thriller', label: 'Thriller'},
  {key: 'Comedy', label: 'Comedy'},
  {key: 'Drama', label: 'Drama'},
  {key: 'Animation', label: 'Anime & Animasi'},
  {key: 'Romance', label: 'Romance'},
];

const state = {
  tab: 'home', // 'home' | 'movie' | 'series' | 'watchlist'
  genre: 'All',
  query: '',
  skip: 0,
  gridItems: [],
  activeItem: null,
  activeServerIdx: Number(localStorage.getItem(LAST_SERVER_KEY) || 0) % SERVERS.length,
  antiPopup: true,
  activeSeason: 1,
  activeEpisode: 1,
  episodesBySeason: {},
  watchlist: loadWatchlist(),
  iframeTimeout: null,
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

const els = {
  heroSection: document.getElementById('heroSection'),
  genreBar: document.getElementById('genreBar'),
  rowsContainer: document.getElementById('rowsContainer'),
  sectionHead: document.getElementById('sectionHead'),
  sectionTitle: document.getElementById('sectionTitle'),
  sectionCount: document.getElementById('sectionCount'),
  watchlistToolbar: document.getElementById('watchlistToolbar'),
  mediaGrid: document.getElementById('mediaGrid'),
  loadMoreWrap: document.getElementById('loadMoreWrap'),
  loadMoreBtn: document.getElementById('loadMoreBtn'),
  statusBox: document.getElementById('statusBox'),
  searchInput: document.getElementById('searchInput'),
  searchClear: document.getElementById('searchClear'),
  playerModal: document.getElementById('playerModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalSubtitle: document.getElementById('modalSubtitle'),
  modalClose: document.getElementById('modalClose'),
  serverBar: document.getElementById('serverBar'),
  playerIframe: document.getElementById('playerIframe'),
  iframeLoader: document.getElementById('iframeLoader'),
  iframeLoaderText: document.getElementById('iframeLoaderText'),
  nextServerBtn: document.getElementById('nextServerBtn'),
  reloadServerBtn: document.getElementById('reloadServerBtn'),
  antiPopupBtn: document.getElementById('antiPopupBtn'),
  openDirectBtn: document.getElementById('openDirectBtn'),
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

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function renderGenres() {
  if (state.tab === 'watchlist' || state.query.trim()) {
    els.genreBar.style.display = 'none';
    return;
  }
  els.genreBar.style.display = 'flex';
  els.genreBar.innerHTML = GENRES.map(
    g =>
      `<button class="genre-chip ${state.genre === g.key ? 'active' : ''}" data-genre="${g.key}">${
        g.label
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
        item.description || 'Streaming bebas iklan langsung di browser dengan multi-server cepat Cinova.',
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

function buildCardHtml(item, keyAttr) {
  const poster = item.poster || getFallbackPoster(item.name);
  return `
    <article class="media-card" ${keyAttr}>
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
}

function renderGrid(items) {
  els.rowsContainer.innerHTML = '';
  els.sectionHead.style.display = 'flex';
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

  els.mediaGrid.innerHTML = items.map((item, idx) => buildCardHtml(item, `data-idx="${idx}"`)).join('');
  els.mediaGrid.querySelectorAll('.media-card').forEach(card => {
    card.addEventListener('click', () => {
      const selected = items[Number(card.dataset.idx)];
      if (selected) openPlayer(selected);
    });
  });
}

function renderMultiRows(rows) {
  els.sectionHead.style.display = 'none';
  els.mediaGrid.innerHTML = '';
  els.loadMoreWrap.style.display = 'none';
  els.statusBox.style.display = 'none';

  els.rowsContainer.innerHTML = rows
    .filter(r => r.items && r.items.length > 0)
    .map(
      (row, rIdx) => `
      <section class="catalog-row">
        <div class="section-head">
          <div>
            <h2 class="section-title">${escapeHtml(row.title)}</h2>
            <span class="section-count">${row.items.length} judul</span>
          </div>
          ${
            row.genreKey
              ? `<button class="btn-small row-see-all" data-genre="${row.genreKey}">Lihat semua →</button>`
              : ''
          }
        </div>
        <div class="horizontal-strip">
          ${row.items
            .map((item, iIdx) => buildCardHtml(item, `data-row="${rIdx}" data-idx="${iIdx}"`))
            .join('')}
        </div>
      </section>
    `,
    )
    .join('');

  els.rowsContainer.querySelectorAll('.media-card').forEach(card => {
    card.addEventListener('click', () => {
      const row = rows[Number(card.dataset.row)];
      const item = row?.items[Number(card.dataset.idx)];
      if (item) openPlayer(item);
    });
  });

  els.rowsContainer.querySelectorAll('.row-see-all').forEach(btn => {
    btn.addEventListener('click', () => {
      state.genre = btn.dataset.genre;
      renderGenres();
      loadCatalog();
      window.scrollTo({top: 0, behavior: 'smooth'});
    });
  });
}

async function loadCatalog() {
  if (state.tab === 'watchlist') {
    renderWatchlistView();
    return;
  }

  els.watchlistToolbar.style.display = 'none';
  const q = state.query.trim();

  // Curated local Indonesian genres (instant load, zero latency!)
  if (!q && state.genre === 'Horor Indonesia') {
    els.sectionTitle.textContent = '🇮🇩 Horor Indonesia Pilihan';
    els.sectionCount.textContent = `${INDONESIAN_HORROR.length} film`;
    els.loadMoreWrap.style.display = 'none';
    renderHero(INDONESIAN_HORROR[0]);
    renderGrid(INDONESIAN_HORROR);
    return;
  }
  if (!q && state.genre === 'Film Indonesia') {
    const allIndo = [...INDONESIAN_MOVIES, ...INDONESIAN_HORROR];
    els.sectionTitle.textContent = '🇮🇩 Film Indonesia Populer';
    els.sectionCount.textContent = `${allIndo.length} film`;
    els.loadMoreWrap.style.display = 'none';
    renderHero(allIndo[0]);
    renderGrid(allIndo);
    return;
  }

  // Full multi-row Homepage when on 'home' tab and genre === 'All' and no search query
  if (!q && state.tab === 'home' && state.genre === 'All') {
    renderHero(INDONESIAN_HORROR[0]);
    els.statusBox.style.display = 'block';
    els.statusBox.innerHTML = '<div class="spinner"></div><p>Memuat semua kategori film Cinova...</p>';

    const [topMovies, topSeries, horrorGlobal, actionMovies, animeMovies, comedyMovies] = await Promise.all([
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/series/top.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Horror.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Action.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Animation.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Comedy.json`).catch(() => ({metas: []})),
    ]);

    const clean = data => (data.metas || []).filter(m => m.id && m.id.startsWith('tt'));
    const moviesList = clean(topMovies);

    renderMultiRows([
      {title: '🇮🇩 Horor Indonesia Pilihan', items: INDONESIAN_HORROR, genreKey: 'Horor Indonesia'},
      {title: '🇮🇩 Film Indonesia Populer', items: INDONESIAN_MOVIES, genreKey: 'Film Indonesia'},
      {title: '🔥 Semua Film Populer Dunia', items: moviesList, genreKey: ''},
      {title: '📺 Serial TV & Drama Populer', items: clean(topSeries), genreKey: ''},
      {title: '👻 Horor Dunia Pilihan', items: clean(horrorGlobal), genreKey: 'Horror'},
      {title: '💥 Aksi & Thriller', items: clean(actionMovies), genreKey: 'Action'},
      {title: '😂 Komedi & Keluarga', items: clean(comedyMovies), genreKey: 'Comedy'},
      {title: '✨ Anime & Animasi', items: clean(animeMovies), genreKey: 'Animation'},
    ]);
    return;
  }

  // Single grid view (search, specific genre, or Movies/Series tab) with Load More pagination
  state.skip = 0;
  state.gridItems = [];
  els.rowsContainer.innerHTML = '';
  els.mediaGrid.innerHTML = '';
  els.loadMoreWrap.style.display = 'none';
  els.statusBox.style.display = 'block';
  els.statusBox.innerHTML = '<div class="spinner"></div><p>Memuat katalog Cinova...</p>';

  try {
    let items = [];
    if (q) {
      els.sectionTitle.textContent = `Hasil Pencarian: "${q}"`;
      const localMatches = [...INDONESIAN_HORROR, ...INDONESIAN_MOVIES].filter(item =>
        item.name.toLowerCase().includes(q.toLowerCase()),
      );
      const [moviesData, seriesData] = await Promise.all([
        fetchJson(`${CINEMETA_BASE}/catalog/movie/top/search=${encodeURIComponent(q)}.json`).catch(
          () => ({metas: []}),
        ),
        fetchJson(`${CINEMETA_BASE}/catalog/series/top/search=${encodeURIComponent(q)}.json`).catch(
          () => ({metas: []}),
        ),
      ]);
      const seen = new Set(localMatches.map(m => m.id));
      const remote = [...(moviesData.metas || []), ...(seriesData.metas || [])].filter(
        m => m.id && m.id.startsWith('tt') && !seen.has(m.id),
      );
      items = [...localMatches, ...remote];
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
      items = (data.metas || []).filter(m => m.id && m.id.startsWith('tt'));
      state.skip = items.length;
      if (items.length >= 20) {
        els.loadMoreWrap.style.display = 'flex';
      }
    }

    state.gridItems = items;
    els.sectionCount.textContent = `${items.length} judul dimuat`;
    renderHero(items[0]);
    renderGrid(items);
  } catch (err) {
    console.error(err);
    els.statusBox.style.display = 'block';
    els.statusBox.innerHTML =
      '<p>Gagal memuat katalog. Periksa koneksi internet lalu muat ulang halaman.</p>';
  }
}

async function loadMoreCatalog() {
  if (state.query.trim() || state.tab === 'watchlist') return;
  const catalogType = state.tab === 'series' ? 'series' : 'movie';
  const url =
    state.genre === 'All'
      ? `${CINEMETA_BASE}/catalog/${catalogType}/top/skip=${state.skip}.json`
      : `${CINEMETA_BASE}/catalog/${catalogType}/top/genre=${encodeURIComponent(
          state.genre,
        )}&skip=${state.skip}.json`;

  els.loadMoreBtn.textContent = 'Memuat film lainnya...';
  els.loadMoreBtn.disabled = true;
  try {
    const data = await fetchJson(url);
    const seen = new Set(state.gridItems.map(m => m.id));
    const more = (data.metas || []).filter(
      m => m.id && m.id.startsWith('tt') && !seen.has(m.id),
    );
    if (more.length === 0) {
      els.loadMoreWrap.style.display = 'none';
    } else {
      state.gridItems = [...state.gridItems, ...more];
      state.skip += more.length;
      els.sectionCount.textContent = `${state.gridItems.length} judul dimuat`;
      renderGrid(state.gridItems);
    }
  } catch {
    els.loadMoreWrap.style.display = 'none';
  } finally {
    els.loadMoreBtn.textContent = 'Muat Lebih Banyak Film ↓';
    els.loadMoreBtn.disabled = false;
  }
}

function renderWatchlistView() {
  els.heroSection.style.display = 'none';
  els.genreBar.style.display = 'none';
  els.rowsContainer.innerHTML = '';
  els.watchlistToolbar.style.display = 'flex';
  els.sectionTitle.textContent = 'Watchlist Saya';
  els.sectionCount.textContent = `${state.watchlist.length} judul tersimpan`;
  renderGrid(state.watchlist);
}

function renderServerButtons() {
  els.serverBar.innerHTML =
    '<span class="server-label">Server:</span>' +
    SERVERS.map(
      (srv, idx) =>
        `<button class="server-btn ${idx === state.activeServerIdx ? 'active' : ''}" data-srv="${idx}"><span class="server-dot"></span>${
          srv.name
        }</button>`,
    ).join('');

  els.serverBar.querySelectorAll('.server-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeServerIdx = Number(btn.dataset.srv);
      try {
        localStorage.setItem(LAST_SERVER_KEY, String(state.activeServerIdx));
      } catch {}
      renderServerButtons();
      loadActiveIframe();
    });
  });
}

function switchToNextServer() {
  state.activeServerIdx = (state.activeServerIdx + 1) % SERVERS.length;
  try {
    localStorage.setItem(LAST_SERVER_KEY, String(state.activeServerIdx));
  } catch {}
  renderServerButtons();
  loadActiveIframe();
}

function applyAntiPopupAttribute() {
  if (state.antiPopup) {
    els.playerIframe.setAttribute(
      'sandbox',
      'allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media',
    );
    els.antiPopupBtn.classList.add('active');
    els.antiPopupBtn.textContent = '🛡 Anti-Popup: ON';
  } else {
    els.playerIframe.removeAttribute('sandbox');
    els.antiPopupBtn.classList.remove('active');
    els.antiPopupBtn.textContent = '🛡 Anti-Popup: OFF';
  }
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

  els.openDirectBtn.href = embedUrl;
  applyAntiPopupAttribute();

  clearTimeout(state.iframeTimeout);
  els.iframeLoader.style.display = 'flex';
  els.iframeLoaderText.textContent = `Menghubungkan ke ${server.name}...`;

  els.playerIframe.onload = () => {
    clearTimeout(state.iframeTimeout);
    els.iframeLoader.style.display = 'none';
  };

  state.iframeTimeout = setTimeout(() => {
    els.iframeLoaderText.textContent =
      'Server agak lambat — klik "Ganti Server" atau "Buka Tab Baru".';
  }, 5500);

  els.playerIframe.src = 'about:blank';
  requestAnimationFrame(() => {
    els.playerIframe.src = embedUrl;
  });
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

  try {
    const metaType = item.type === 'series' ? 'series' : 'movie';
    const data = await fetchJson(`${CINEMETA_BASE}/meta/${metaType}/${item.id}.json`);
    const meta = data.meta;
    if (meta && state.activeItem?.id === item.id) {
      els.modalTitle.textContent = item.name || meta.name || item.id;
      if (!item.description && meta.description) {
        els.modalSynopsis.textContent = meta.description;
      }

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
  clearTimeout(state.iframeTimeout);
  els.playerModal.classList.remove('open');
  els.playerIframe.src = 'about:blank';
  els.iframeLoader.style.display = 'none';
  document.body.style.overflow = '';
}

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
      state.tab = 'home';
      document.querySelectorAll('.nav-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === 'home');
      });
    }
    renderGenres();
    loadCatalog();
  }, 350);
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

els.nextServerBtn.addEventListener('click', switchToNextServer);
els.reloadServerBtn.addEventListener('click', loadActiveIframe);
els.antiPopupBtn.addEventListener('click', () => {
  state.antiPopup = !state.antiPopup;
  loadActiveIframe();
});
els.loadMoreBtn.addEventListener('click', loadMoreCatalog);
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

// Boot + handle deep-link (?imdb=tt...&type=movie|series&s=1&e=1 or ?genre=Horor+Indonesia)
renderGenres();
const initParams = new URLSearchParams(window.location.search);
const genreParam = initParams.get('genre');
if (genreParam && GENRES.some(g => g.key === genreParam)) {
  state.genre = genreParam;
  renderGenres();
}
loadCatalog().then(() => {
  const imdb = initParams.get('imdb');
  const titleParam = initParams.get('title');
  if (imdb && imdb.startsWith('tt')) {
    const type = initParams.get('type') === 'series' ? 'series' : 'movie';
    const s = Number(initParams.get('s') || 1);
    const e = Number(initParams.get('e') || 1);
    const known = [...INDONESIAN_HORROR, ...INDONESIAN_MOVIES].find(x => x.id === imdb);
    openPlayer(known || {id: imdb, type, name: titleParam || imdb}, s, e);
  } else if (titleParam) {
    els.searchInput.value = titleParam;
    els.searchClear.classList.add('visible');
    state.query = titleParam;
    renderGenres();
    loadCatalog();
  }
});
