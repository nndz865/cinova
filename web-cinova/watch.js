// Cinova Web Player — Cross-Device Switch Server (Android/iOS/Tablet/Desktop)
// 8 verified fast unblocked embed servers + full infinite movie catalog
const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
const WATCHLIST_KEY = 'cinova_web_watchlist_v1';
const LAST_SERVER_KEY = 'cinova_web_last_server_idx_v3';
const ANTIPOPUP_KEY = 'cinova_web_antipopup_v1';

// Pre-verified IMDb -> TMDB numeric IDs for instant 0ms playback on TMDB-based servers
const KNOWN_TMDB_IDS = {
  tt11013610: 638985,
  tt7076834: 467012,
  tt16915972: 925786,
  tt27004148: 1119527,
  tt23136186: 1052865,
  tt9000302: 572468,
  tt28763074: 1176166,
  tt18436986: 1026836,
  tt11448138: 786535,
  tt30750109: 1223799,
  tt6496236: 450647,
  tt8765496: 524738,
  tt28856462: 1175161,
  tt1899353: 94329,
  tt2265171: 180299,
  tt13484872: 832544,
  tt27490380: 1126128,
  tt6116856: 449992,
  tt11564570: 661374,
  tt28630624: 1160956,
};

const tmdbIdCache = new Map(Object.entries(KNOWN_TMDB_IDS));

// 6 verified live unblocked servers (NontonGo & VidFast accept IMDb/TMDB; Servers 3-6 use auto-resolved TMDB ID)
const SERVERS = [
  {
    id: 'nontongo',
    name: 'Server 1 · NontonGo 🇮🇩',
    shortName: 'NontonGo ID',
    needsTmdb: false,
    buildUrl: (type, imdbId, tmdbId, s, e) =>
      type === 'series'
        ? `https://www.nontongo.win/embed/tv/${imdbId}/${s}/${e}`
        : `https://www.nontongo.win/embed/movie/${imdbId}`,
  },
  {
    id: 'vidfast',
    name: 'Server 2 · VidFast HD ⚡',
    shortName: 'VidFast HD',
    needsTmdb: false,
    buildUrl: (type, imdbId, tmdbId, s, e) => {
      const id = tmdbId || imdbId;
      return type === 'series'
        ? `https://vidfast.vc/tv/${id}/${s}/${e}`
        : `https://vidfast.vc/movie/${id}`;
    },
  },
  {
    id: 'vidnest',
    name: 'Server 3 · VidNest ⚡',
    shortName: 'VidNest',
    needsTmdb: true,
    buildUrl: (type, imdbId, tmdbId, s, e) =>
      type === 'series'
        ? `https://vidnest.fun/tv/${tmdbId}/${s}/${e}`
        : `https://vidnest.fun/movie/${tmdbId}`,
  },
  {
    id: 'vidsrc_su',
    name: 'Server 4 · VidSrc SU',
    shortName: 'VidSrc SU',
    needsTmdb: true,
    buildUrl: (type, imdbId, tmdbId, s, e) =>
      type === 'series'
        ? `https://vidsrc.su/embed/tv/${tmdbId}/${s}/${e}`
        : `https://vidsrc.su/embed/movie/${tmdbId}`,
  },
  {
    id: 'vidrock',
    name: 'Server 5 · VidRock HD',
    shortName: 'VidRock HD',
    needsTmdb: true,
    buildUrl: (type, imdbId, tmdbId, s, e) =>
      type === 'series'
        ? `https://vidrock.net/tv/${tmdbId}/${s}/${e}`
        : `https://vidrock.net/movie/${tmdbId}`,
  },
  {
    id: 'vidplus',
    name: 'Server 6 · VidPlus HD',
    shortName: 'VidPlus HD',
    needsTmdb: true,
    buildUrl: (type, imdbId, tmdbId, s, e) =>
      type === 'series'
        ? `https://player.vidplus.to/embed/tv/${tmdbId}/${s}/${e}`
        : `https://player.vidplus.to/embed/movie/${tmdbId}`,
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
    id: 'tt16915972',
    type: 'movie',
    name: 'Pengabdi Setan 2: Communion',
    releaseInfo: '2022',
    imdbRating: '6.7',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt16915972/img',
    description:
      'Keluarga Rini pindah ke rumah susun demi keamanan, namun badai dahsyat justru membuka teror baru yang jauh lebih mengerikan.',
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
  {
    id: 'tt8765496',
    type: 'movie',
    name: 'Sebelum Iblis Menjemput',
    releaseInfo: '2018',
    imdbRating: '6.0',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt8765496/img',
    description:
      'Alfie mengunjungi vila tua ayahnya yang sekarat dan mengungkap perjanjian kelam masa lalu dengan kekuatan iblis.',
  },
  {
    id: 'tt10562872',
    type: 'movie',
    name: 'Ratu Ilmu Hitam',
    releaseInfo: '2019',
    imdbRating: '6.5',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt10562872/img',
    description:
      'Tiga sahabat kembali mengunjungi panti asuhan tempat mereka dibesarkan, namun terjebak dalam teror ilmu hitam mematikan.',
  },
  {
    id: 'tt11509184',
    type: 'movie',
    name: 'Waktu Maghrib',
    releaseInfo: '2023',
    imdbRating: '6.2',
    genres: ['Horror', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt11509184/img',
    description:
      'Sumpah serapah yang terucap tepat saat azan maghrib memicu rentetan teror gaib mengerikan di sebuah desa.',
  },
  {
    id: 'tt28668443',
    type: 'movie',
    name: 'Siksa Neraka',
    releaseInfo: '2023',
    imdbRating: '5.3',
    genres: ['Horror', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt28668443/img',
    description:
      'Empat bersaudara terseret arus sungai deras di malam hari dan terbangun di alam mengerikan penuh balasan dosa.',
  },
  {
    id: 'tt30789460',
    type: 'movie',
    name: 'Vina: Sebelum 7 Hari',
    releaseInfo: '2024',
    imdbRating: '5.4',
    genres: ['Horror', 'Drama', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt30789460/img',
    description:
      'Arwah Vina merasuki sahabatnya untuk mengungkap kebenaran di balik kematiannya yang penuh misteri.',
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
  {
    id: 'tt16358384',
    type: 'movie',
    name: 'Ngeri-Ngeri Sedap',
    releaseInfo: '2022',
    imdbRating: '8.0',
    genres: ['Comedy', 'Drama', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt16358384/img',
    description:
      'Pak Domu dan Mak Domu pura-pura bertengkar hebat demi membuat anak-anak perantau mereka pulang kampung ke Danau Toba.',
  },
  {
    id: 'tt21262270',
    type: 'movie',
    name: 'Miracle in Cell No. 7',
    releaseInfo: '2022',
    imdbRating: '7.7',
    genres: ['Drama', 'Comedy', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt21262270/img',
    description:
      'Dodo Rozak, seorang ayah dengan keterbatasan intelektual, dipenjara atas tuduhan palsu dan dibantu narapidana lain bertemu putrinya.',
  },
  {
    id: 'tt6116856',
    type: 'movie',
    name: 'The Night Comes for Us',
    releaseInfo: '2018',
    imdbRating: '6.9',
    genres: ['Action', 'Crime', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt6116856/img',
    description:
      'Mantan algojo triad membangkang demi menyelamatkan nyawa seorang gadis kecil dan harus melawan seluruh sindikat pembunuh bayaran.',
  },
  {
    id: 'tt11564570',
    type: 'movie',
    name: 'The Big 4',
    releaseInfo: '2022',
    imdbRating: '6.1',
    genres: ['Action', 'Comedy', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt11564570/img',
    description:
      'Seorang detektif jujur bekerja sama dengan empat pensiunan pembunuh bayaran eksentrik demi melacak pembunuh ayahnya.',
  },
  {
    id: 'tt28630624',
    type: 'movie',
    name: 'The Shadow Strays',
    releaseInfo: '2024',
    imdbRating: '6.5',
    genres: ['Action', 'Crime', 'Thriller', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt28630624/img',
    description:
      'Pembunuh bayaran muda berjuluk 13 menentang mentornya demi menyelamatkan seorang anak laki-laki dari sindikat kriminal.',
  },
  {
    id: 'tt32268454',
    type: 'movie',
    name: 'Ipar Adalah Maut',
    releaseInfo: '2024',
    imdbRating: '6.7',
    genres: ['Drama', 'Romance', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt32268454/img',
    description:
      'Keharmonisan rumah tangga Nisa dan Aris retak perlahan sejak adik kandung Nisa datang tinggal serumah.',
  },
  {
    id: 'tt1301590',
    type: 'movie',
    name: 'Laskar Pelangi',
    releaseInfo: '2008',
    imdbRating: '7.9',
    genres: ['Drama', 'Family', 'Indonesia'],
    poster: 'https://images.metahub.space/poster/small/tt1301590/img',
    description:
      'Kisah inspiratif sepuluh anak di Pulau Belitung yang berjuang meraih mimpi meski bersekolah di gedung tua yang hampir roboh.',
  },
];

const GENRES = [
  {key: 'All', label: 'Beranda Lengkap'},
  {key: 'Horor Indonesia', label: '🇮🇩 Horor Indonesia'},
  {key: 'Film Indonesia', label: '🇮🇩 Film Indonesia'},
  {key: 'TopRated', label: '⭐ Rating Tertinggi'},
  {key: 'Newest', label: '🆕 Terbaru'},
  {key: 'Horror', label: 'Horror'},
  {key: 'Action', label: 'Action'},
  {key: 'Sci-Fi', label: 'Sci-Fi'},
  {key: 'Thriller', label: 'Thriller'},
  {key: 'Comedy', label: 'Comedy'},
  {key: 'Drama', label: 'Drama'},
  {key: 'Animation', label: 'Anime & Animasi'},
  {key: 'Romance', label: 'Romance'},
  {key: 'Crime', label: 'Crime'},
  {key: 'Fantasy', label: 'Fantasy'},
  {key: 'Mystery', label: 'Mystery'},
];

function loadSavedServerIdx() {
  try {
    const val = Number(localStorage.getItem(LAST_SERVER_KEY));
    if (Number.isInteger(val) && val >= 0 && val < SERVERS.length) return val;
  } catch {}
  return 0;
}

function loadSavedAntiPopup() {
  try {
    return localStorage.getItem(ANTIPOPUP_KEY) === '1';
  } catch {
    return false;
  }
}

const state = {
  tab: 'home', // 'home' | 'movie' | 'series' | 'watchlist'
  genre: 'All',
  query: '',
  skip: 0,
  gridItems: [],
  isLoadingMore: false,
  hasMore: false,
  activeItem: null,
  activeServerIdx: loadSavedServerIdx(),
  antiPopup: loadSavedAntiPopup(), // Default OFF so all servers play seamlessly on Android/iOS/Tablet/Desktop!
  triedServers: new Set(),
  activeSeason: 1,
  activeEpisode: 1,
  episodesBySeason: {},
  watchlist: loadWatchlist(),
  iframeRevealTimer: null,
  iframeTimeout: null,
  loadToken: 0,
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
  infiniteSentinel: document.getElementById('infiniteSentinel'),
  loadMoreWrap: document.getElementById('loadMoreWrap'),
  loadMoreBtn: document.getElementById('loadMoreBtn'),
  statusBox: document.getElementById('statusBox'),
  searchInput: document.getElementById('searchInput'),
  searchClear: document.getElementById('searchClear'),
  playerModal: document.getElementById('playerModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalSubtitle: document.getElementById('modalSubtitle'),
  modalClose: document.getElementById('modalClose'),
  serverSelect: document.getElementById('serverSelect'),
  serverStatusBadge: document.getElementById('serverStatusBadge'),
  serverBar: document.getElementById('serverBar'),
  iframeShell: document.getElementById('iframeShell'),
  iframeProgress: document.getElementById('iframeProgress'),
  iframeMount: document.getElementById('iframeMount'),
  iframeLoader: document.getElementById('iframeLoader'),
  iframeLoaderText: document.getElementById('iframeLoaderText'),
  iframeSlowBar: document.getElementById('iframeSlowBar'),
  slowNextServerBtn: document.getElementById('slowNextServerBtn'),
  slowOpenDirectBtn: document.getElementById('slowOpenDirectBtn'),
  slowDismissBtn: document.getElementById('slowDismissBtn'),
  nextServerBtn: document.getElementById('nextServerBtn'),
  reloadServerBtn: document.getElementById('reloadServerBtn'),
  fullscreenBtn: document.getElementById('fullscreenBtn'),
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

const jsonCache = new Map();

async function fetchJson(url, timeoutMs = 8000) {
  if (jsonCache.has(url)) {
    return jsonCache.get(url);
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, controller ? {signal: controller.signal} : undefined);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    jsonCache.set(url, data);
    return data;
  } finally {
    if (timer) clearTimeout(timer);
  }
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
        item.description || 'Streaming cepat langsung di Android, iOS, Tablet & Desktop dengan 8 server Cinova.',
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

function renderGrid(items, {keepRows = false} = {}) {
  if (!keepRows) {
    els.rowsContainer.innerHTML = '';
  }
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

function setActiveNavTab(tabKey) {
  state.tab = tabKey;
  document.querySelectorAll('.nav-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabKey);
  });
}

function renderMultiRows(rows) {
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
            row.genreKey || row.targetTab
              ? `<button class="btn-small row-see-all" data-genre="${row.genreKey || 'All'}" data-tab="${
                  row.targetTab || ''
                }">Lihat semua →</button>`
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
      const targetTab = btn.dataset.tab;
      if (targetTab) {
        setActiveNavTab(targetTab);
      }
      state.genre = btn.dataset.genre || 'All';
      renderGenres();
      loadCatalog();
      window.scrollTo({top: 0, behavior: 'smooth'});
    });
  });
}

function buildCatalogUrl(catalogType, genre, skip = 0) {
  const skipPart = skip > 0 ? `/skip=${skip}` : '';
  if (genre === 'TopRated') {
    return `${CINEMETA_BASE}/catalog/${catalogType}/imdbRating${skipPart}.json`;
  }
  if (genre === 'Newest') {
    return `${CINEMETA_BASE}/catalog/${catalogType}/year${skipPart}.json`;
  }
  if (genre === 'All') {
    return `${CINEMETA_BASE}/catalog/${catalogType}/top${skipPart}.json`;
  }
  if (skip > 0) {
    return `${CINEMETA_BASE}/catalog/${catalogType}/top/genre=${encodeURIComponent(
      genre,
    )}&skip=${skip}.json`;
  }
  return `${CINEMETA_BASE}/catalog/${catalogType}/top/genre=${encodeURIComponent(genre)}.json`;
}

async function loadCatalog() {
  if (state.tab === 'watchlist') {
    renderWatchlistView();
    return;
  }

  els.watchlistToolbar.style.display = 'none';
  state.hasMore = false;
  const q = state.query.trim();

  // Curated local Indonesian genres (instant load, zero latency!)
  if (!q && state.genre === 'Horor Indonesia') {
    state.gridItems = INDONESIAN_HORROR;
    els.sectionTitle.textContent = '🇮🇩 Horor Indonesia Pilihan';
    els.sectionCount.textContent = `${INDONESIAN_HORROR.length} film`;
    els.loadMoreWrap.style.display = 'none';
    renderHero(INDONESIAN_HORROR[0]);
    renderGrid(INDONESIAN_HORROR);
    return;
  }
  if (!q && state.genre === 'Film Indonesia') {
    const allIndo = [...INDONESIAN_MOVIES, ...INDONESIAN_HORROR];
    state.gridItems = allIndo;
    els.sectionTitle.textContent = '🇮🇩 Film Indonesia Populer';
    els.sectionCount.textContent = `${allIndo.length} film`;
    els.loadMoreWrap.style.display = 'none';
    renderHero(allIndo[0]);
    renderGrid(allIndo);
    return;
  }

  // Full multi-row Homepage + Infinite All-Movies Grid underneath!
  if (!q && state.tab === 'home' && state.genre === 'All') {
    renderHero(INDONESIAN_HORROR[0]);
    els.mediaGrid.innerHTML = '';
    els.sectionHead.style.display = 'none';
    els.loadMoreWrap.style.display = 'none';

    // Instant 0ms render of local Indonesian rows so user can click & watch immediately
    renderMultiRows([
      {title: '🇮🇩 Horor Indonesia Pilihan', items: INDONESIAN_HORROR, genreKey: 'Horor Indonesia'},
      {title: '🇮🇩 Film Indonesia Populer', items: INDONESIAN_MOVIES, genreKey: 'Film Indonesia'},
    ]);
    els.statusBox.style.display = 'block';
    els.statusBox.innerHTML = '<div class="spinner"></div><p>Memuat kategori film dunia...</p>';

    const [
      topMovies,
      topMoviesPage2,
      topSeries,
      topRatedMovies,
      horrorGlobal,
      actionMovies,
      animeMovies,
      comedyMovies,
    ] = await Promise.all([
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/skip=50.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/series/top.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/imdbRating.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Horror.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Action.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Animation.json`).catch(() => ({metas: []})),
      fetchJson(`${CINEMETA_BASE}/catalog/movie/top/genre=Comedy.json`).catch(() => ({metas: []})),
    ]);

    const clean = data => (data.metas || []).filter(m => m.id && m.id.startsWith('tt'));
    const moviesPage1 = clean(topMovies);
    const moviesPage2 = clean(topMoviesPage2);

    renderMultiRows([
      {title: '🇮🇩 Horor Indonesia Pilihan', items: INDONESIAN_HORROR, genreKey: 'Horor Indonesia'},
      {title: '🇮🇩 Film Indonesia Populer', items: INDONESIAN_MOVIES, genreKey: 'Film Indonesia'},
      {title: '🔥 Film Populer Dunia', items: moviesPage1, targetTab: 'movie', genreKey: 'All'},
      {title: '📺 Serial TV & Drama Populer', items: clean(topSeries), targetTab: 'series', genreKey: 'All'},
      {title: '⭐ Rating Tertinggi IMDb', items: clean(topRatedMovies), targetTab: 'movie', genreKey: 'TopRated'},
      {title: '👻 Horor Dunia Pilihan', items: clean(horrorGlobal), targetTab: 'movie', genreKey: 'Horror'},
      {title: '💥 Aksi & Thriller', items: clean(actionMovies), targetTab: 'movie', genreKey: 'Action'},
      {title: '😂 Komedi & Keluarga', items: clean(comedyMovies), targetTab: 'movie', genreKey: 'Comedy'},
      {title: '✨ Anime & Animasi', items: clean(animeMovies), targetTab: 'movie', genreKey: 'Animation'},
    ]);

    // Also render full infinite-scrolling "Semua Film" grid right below the rows!
    const seen = new Set();
    const combinedAll = [
      ...INDONESIAN_HORROR,
      ...INDONESIAN_MOVIES,
      ...moviesPage1,
      ...moviesPage2,
    ].filter(m => {
      if (!m?.id || seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });

    state.gridItems = combinedAll;
    state.skip = moviesPage1.length + moviesPage2.length;
    state.hasMore = moviesPage2.length > 0;
    els.sectionTitle.textContent = '🎬 Jelajahi Semua Film';
    els.sectionCount.textContent = `${combinedAll.length} film ditampilkan`;
    renderGrid(combinedAll, {keepRows: true});
    els.loadMoreWrap.style.display = state.hasMore ? 'flex' : 'none';
    return;
  }

  // Single grid view (search, specific genre, or Movies/Series tab) with Infinite Load More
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
      const label = catalogType === 'series' ? 'Serial TV' : 'Film';
      const genreLabel =
        GENRES.find(g => g.key === state.genre)?.label || state.genre;
      els.sectionTitle.textContent =
        state.genre === 'All' ? `Semua ${label} Populer` : `${label} — ${genreLabel}`;

      const [page1, page2] = await Promise.all([
        fetchJson(buildCatalogUrl(catalogType, state.genre, 0)).catch(() => ({metas: []})),
        fetchJson(buildCatalogUrl(catalogType, state.genre, 50)).catch(() => ({metas: []})),
      ]);
      const seen = new Set();
      items = [...(page1.metas || []), ...(page2.metas || [])].filter(m => {
        if (!m?.id || !m.id.startsWith('tt') || seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      });
      state.skip = items.length;
      state.hasMore = (page2.metas || []).length > 0;
      if (state.hasMore) {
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
  if (state.isLoadingMore || !state.hasMore || state.query.trim() || state.tab === 'watchlist') {
    return;
  }
  const catalogType = state.tab === 'series' ? 'series' : 'movie';
  const genreForFetch = state.tab === 'home' ? 'All' : state.genre;
  const url = buildCatalogUrl(catalogType, genreForFetch, state.skip);

  state.isLoadingMore = true;
  els.loadMoreBtn.textContent = 'Memuat film lainnya...';
  els.loadMoreBtn.disabled = true;
  try {
    const data = await fetchJson(url);
    const seen = new Set(state.gridItems.map(m => m.id));
    const more = (data.metas || []).filter(
      m => m.id && m.id.startsWith('tt') && !seen.has(m.id),
    );
    if (more.length === 0) {
      state.hasMore = false;
      els.loadMoreWrap.style.display = 'none';
    } else {
      state.gridItems = [...state.gridItems, ...more];
      state.skip += more.length;
      els.sectionCount.textContent = `${state.gridItems.length} judul dimuat`;
      renderGrid(state.gridItems, {keepRows: state.tab === 'home' && state.genre === 'All'});
    }
  } catch {
    state.hasMore = false;
    els.loadMoreWrap.style.display = 'none';
  } finally {
    state.isLoadingMore = false;
    els.loadMoreBtn.textContent = 'Muat Lebih Banyak Film ↓';
    els.loadMoreBtn.disabled = false;
  }
}

function renderWatchlistView() {
  els.heroSection.style.display = 'none';
  els.genreBar.style.display = 'none';
  els.rowsContainer.innerHTML = '';
  els.loadMoreWrap.style.display = 'none';
  state.hasMore = false;
  els.watchlistToolbar.style.display = 'flex';
  els.sectionTitle.textContent = 'Watchlist Saya';
  els.sectionCount.textContent = `${state.watchlist.length} judul tersimpan`;
  renderGrid(state.watchlist);
}

function setServerStatus(text, mode = 'ready') {
  if (!els.serverStatusBadge) return;
  els.serverStatusBadge.textContent = text;
  els.serverStatusBadge.classList.remove('loading', 'slow');
  if (mode === 'loading') els.serverStatusBadge.classList.add('loading');
  if (mode === 'slow') els.serverStatusBadge.classList.add('slow');
}

function renderServerControls() {
  // 1. Mobile/Tablet friendly dropdown select
  if (els.serverSelect) {
    els.serverSelect.innerHTML = SERVERS.map(
      (srv, idx) =>
        `<option value="${idx}" ${idx === state.activeServerIdx ? 'selected' : ''}>${
          srv.name
        }</option>`,
    ).join('');
    els.serverSelect.value = String(state.activeServerIdx);
  }

  // 2. Touch-friendly horizontal pills for all devices
  els.serverBar.innerHTML = SERVERS.map((srv, idx) => {
    const isActive = idx === state.activeServerIdx;
    const isTried = state.triedServers.has(idx);
    return `<button class="server-btn ${isActive ? 'active' : ''} ${
      isTried ? 'tried' : ''
    }" role="tab" aria-selected="${isActive}" data-srv="${idx}"><span class="server-dot"></span>${
      srv.name
    }</button>`;
  }).join('');

  els.serverBar.querySelectorAll('.server-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectServer(Number(btn.dataset.srv));
    });
  });

  // Scroll active server button smoothly into view on mobile/tablet
  const activeBtn = els.serverBar.querySelector('.server-btn.active');
  if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
    activeBtn.scrollIntoView({behavior: 'smooth', block: 'nearest', inline: 'center'});
  }
}

function selectServer(idx) {
  const safeIdx = ((idx % SERVERS.length) + SERVERS.length) % SERVERS.length;
  state.activeServerIdx = safeIdx;
  state.triedServers.add(safeIdx);
  try {
    localStorage.setItem(LAST_SERVER_KEY, String(safeIdx));
  } catch {}
  renderServerControls();
  loadActiveIframe();
}

function switchToNextServer() {
  selectServer(state.activeServerIdx + 1);
}

function updateAntiPopupButton() {
  if (state.antiPopup) {
    els.antiPopupBtn.classList.add('active');
    els.antiPopupBtn.textContent = '🛡 Anti-Popup: ON';
  } else {
    els.antiPopupBtn.classList.remove('active');
    els.antiPopupBtn.textContent = '🛡 Anti-Popup: OFF';
  }
}

async function resolveTmdbId(item) {
  if (!item?.id) return null;
  if (item.tmdbId) return item.tmdbId;
  if (tmdbIdCache.has(item.id)) return tmdbIdCache.get(item.id);
  try {
    const metaType = item.type === 'series' ? 'series' : 'movie';
    const data = await fetchJson(`${CINEMETA_BASE}/meta/${metaType}/${item.id}.json`, 5000);
    const tid = data?.meta?.moviedb_id || null;
    if (tid) {
      tmdbIdCache.set(item.id, tid);
      item.tmdbId = tid;
    }
    return tid;
  } catch {
    return null;
  }
}

// Recreates the <iframe> DOM node cleanly on every switch so iOS Safari, Android Chrome,
// Tablets, and Desktop never suffer from stale sandbox attributes or about:blank race bugs.
async function loadActiveIframe() {
  const item = state.activeItem;
  if (!item) return;

  clearTimeout(state.iframeRevealTimer);
  clearTimeout(state.iframeTimeout);
  const currentToken = ++state.loadToken;

  let server = SERVERS[state.activeServerIdx] || SERVERS[0];

  els.iframeSlowBar.style.display = 'none';
  if (els.iframeProgress) els.iframeProgress.style.display = 'block';
  els.iframeLoader.style.display = 'flex';
  els.iframeLoaderText.textContent = `Menghubungkan ke ${server.name}...`;
  setServerStatus('Memuat...', 'loading');
  updateAntiPopupButton();

  // Resolve numeric TMDB ID for servers that require it (prevents 404 / "Media not found")
  let tmdbId = item.tmdbId || tmdbIdCache.get(item.id) || null;
  if (!tmdbId && (server.needsTmdb || server.id === 'vidfast')) {
    tmdbId = await resolveTmdbId(item);
    if (currentToken !== state.loadToken) return;
  }

  // If a TMDB-only server has no TMDB ID for this title, seamlessly fall back to Server 1 (NontonGo)
  if (server.needsTmdb && !tmdbId) {
    state.activeServerIdx = 0;
    server = SERVERS[0];
    renderServerControls();
  }

  const embedUrl = server.buildUrl(
    item.type || 'movie',
    item.id,
    tmdbId,
    state.activeSeason,
    state.activeEpisode,
  );

  els.openDirectBtn.href = embedUrl;
  if (els.slowOpenDirectBtn) els.slowOpenDirectBtn.href = embedUrl;

  // Cleanly destroy old iframe (stops background audio on iOS & resets sandbox)
  els.iframeMount.innerHTML = '';

  const iframe = document.createElement('iframe');
  iframe.id = 'playerIframe';
  iframe.loading = 'eager';
  iframe.title = `${item.name || 'Cinova'} — ${server.shortName}`;
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('webkitallowfullscreen', '');
  iframe.setAttribute('mozallowfullscreen', '');
  iframe.setAttribute('playsinline', '');
  iframe.setAttribute(
    'allow',
    'autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope; clipboard-write',
  );
  iframe.referrerPolicy = 'origin';

  if (state.antiPopup) {
    iframe.setAttribute(
      'sandbox',
      'allow-scripts allow-same-origin allow-forms allow-presentation allow-encrypted-media',
    );
  }

  let didLoad = false;

  iframe.addEventListener('load', () => {
    if (currentToken !== state.loadToken) return;
    didLoad = true;
    clearTimeout(state.iframeRevealTimer);
    clearTimeout(state.iframeTimeout);
    els.iframeLoader.style.display = 'none';
    if (els.iframeProgress) els.iframeProgress.style.display = 'none';
    els.iframeSlowBar.style.display = 'none';
    setServerStatus(`Aktif · ${server.shortName}`, 'ready');
  });

  iframe.addEventListener('error', () => {
    if (currentToken !== state.loadToken) return;
    clearTimeout(state.iframeRevealTimer);
    clearTimeout(state.iframeTimeout);
    els.iframeLoader.style.display = 'none';
    if (els.iframeProgress) els.iframeProgress.style.display = 'none';
    els.iframeSlowBar.style.display = 'flex';
    setServerStatus('Gagal · Coba Server Lain', 'slow');
  });

  // Never block the video frame for more than 1.6s — embed players paint fast
  // even while background scripts finish loading.
  state.iframeRevealTimer = setTimeout(() => {
    if (currentToken !== state.loadToken || didLoad) return;
    els.iframeLoader.style.display = 'none';
    setServerStatus(`Siap · ${server.shortName}`, 'ready');
  }, 1600);

  // If server still hasn't finished loading after 8s, show non-blocking switch bar
  state.iframeTimeout = setTimeout(() => {
    if (currentToken !== state.loadToken || didLoad) return;
    if (els.iframeProgress) els.iframeProgress.style.display = 'none';
    els.iframeSlowBar.style.display = 'flex';
    setServerStatus('Lambat · Coba Server Lain', 'slow');
  }, 8000);

  iframe.src = embedUrl;
  els.iframeMount.appendChild(iframe);
}

function togglePlayerFullscreen() {
  const shell = els.iframeShell;
  if (!shell) return;
  const fsEl =
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement;

  if (fsEl) {
    (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
    return;
  }

  const req =
    shell.requestFullscreen ||
    shell.webkitRequestFullscreen ||
    shell.mozRequestFullScreen ||
    shell.msRequestFullscreen;

  if (req) {
    Promise.resolve(req.call(shell)).catch(() => {
      // Fallback for iOS Safari which only allows direct tab / native video fullscreen
      if (els.openDirectBtn?.href) {
        window.open(els.openDirectBtn.href, '_blank', 'noopener,noreferrer');
      }
    });
  } else if (els.openDirectBtn?.href) {
    window.open(els.openDirectBtn.href, '_blank', 'noopener,noreferrer');
  }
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
  state.triedServers = new Set([state.activeServerIdx]);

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

  renderServerControls();
  updateWatchlistButtons();
  loadActiveIframe();

  els.playerModal.classList.add('open');
  els.playerModal.scrollTop = 0;
  document.body.style.overflow = 'hidden';

  try {
    const metaType = item.type === 'series' ? 'series' : 'movie';
    const data = await fetchJson(`${CINEMETA_BASE}/meta/${metaType}/${item.id}.json`);
    const meta = data.meta;
    if (meta && state.activeItem?.id === item.id) {
      if (meta.moviedb_id) {
        tmdbIdCache.set(item.id, meta.moviedb_id);
        item.tmdbId = meta.moviedb_id;
      }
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
  clearTimeout(state.iframeRevealTimer);
  clearTimeout(state.iframeTimeout);
  state.loadToken++;
  els.playerModal.classList.remove('open');
  els.iframeMount.innerHTML = '';
  els.iframeLoader.style.display = 'none';
  if (els.iframeProgress) els.iframeProgress.style.display = 'none';
  els.iframeSlowBar.style.display = 'none';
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
    setActiveNavTab(tabBtn.dataset.tab);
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
      setActiveNavTab('home');
    }
    renderGenres();
    loadCatalog();
  }, 320);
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

// Desktop keyboard shortcuts inside player modal (1-8, N, R, F, Escape)
document.addEventListener('keydown', e => {
  if (!els.playerModal.classList.contains('open')) return;
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  if (e.key === 'Escape') {
    closePlayer();
  } else if (e.key >= '1' && e.key <= String(SERVERS.length)) {
    selectServer(Number(e.key) - 1);
  } else if (e.key === 'n' || e.key === 'N') {
    switchToNextServer();
  } else if (e.key === 'r' || e.key === 'R') {
    loadActiveIframe();
  } else if (e.key === 'f' || e.key === 'F') {
    togglePlayerFullscreen();
  }
});

if (els.serverSelect) {
  els.serverSelect.addEventListener('change', e => {
    selectServer(Number(e.target.value));
  });
}

els.nextServerBtn.addEventListener('click', switchToNextServer);
els.reloadServerBtn.addEventListener('click', loadActiveIframe);
if (els.fullscreenBtn) {
  els.fullscreenBtn.addEventListener('click', togglePlayerFullscreen);
}
if (els.slowNextServerBtn) {
  els.slowNextServerBtn.addEventListener('click', switchToNextServer);
}
if (els.slowDismissBtn) {
  els.slowDismissBtn.addEventListener('click', () => {
    els.iframeSlowBar.style.display = 'none';
  });
}
els.antiPopupBtn.addEventListener('click', () => {
  state.antiPopup = !state.antiPopup;
  try {
    localStorage.setItem(ANTIPOPUP_KEY, state.antiPopup ? '1' : '0');
  } catch {}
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

// Automatic infinite scroll when user reaches bottom of the movie grid
if ('IntersectionObserver' in window && els.infiniteSentinel) {
  const io = new IntersectionObserver(
    entries => {
      if (entries.some(e => e.isIntersecting) && state.hasMore && !state.isLoadingMore) {
        loadMoreCatalog();
      }
    },
    {rootMargin: '420px 0px'},
  );
  io.observe(els.infiniteSentinel);
}

// Boot + handle deep-link (?imdb=tt...&type=movie|series&s=1&e=1 or ?title=...&autoplay=1 or ?genre=...)
renderGenres();
const initParams = new URLSearchParams(window.location.search);
const genreParam = initParams.get('genre');
if (genreParam && GENRES.some(g => g.key === genreParam)) {
  state.genre = genreParam;
  renderGenres();
}

const initialTitleParam = initParams.get('title');
const initialImdbParam = initParams.get('imdb');

if (initialTitleParam && !initialImdbParam) {
  els.searchInput.value = initialTitleParam;
  els.searchClear.classList.add('visible');
  state.query = initialTitleParam;
  renderGenres();
  loadCatalog().then(() => {
    if (initParams.get('autoplay') === '1' && state.gridItems.length > 0) {
      openPlayer(state.gridItems[0]);
    }
  });
} else {
  loadCatalog().then(() => {
    if (initialImdbParam && initialImdbParam.startsWith('tt')) {
      const type = initParams.get('type') === 'series' ? 'series' : 'movie';
      const s = Number(initParams.get('s') || 1);
      const e = Number(initParams.get('e') || 1);
      const known = [...INDONESIAN_HORROR, ...INDONESIAN_MOVIES].find(
        x => x.id === initialImdbParam,
      );
      openPlayer(known || {id: initialImdbParam, type, name: initialTitleParam || initialImdbParam}, s, e);
    }
  });
}
