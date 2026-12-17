import {create} from 'zustand';
import {mainStorage} from '../storage/StorageService';

export type AppLanguage = 'en' | 'id';

const LANGUAGE_STORAGE_KEY = 'cinovaAppLanguage';

export const translations = {
  en: {
    // Navigation & Sections
    settings: 'Settings',
    preferences: 'Preferences',
    appearance: 'Appearance',
    extensions: 'Extensions',
    downloads: 'Downloads',
    watchlist: 'Watchlist',
    search: 'Search',
    about: 'About',
    updates: 'Updates',
    dataManagement: 'Data Management',
    language: 'Language',
    languageDesc: 'Choose display language for Cinova',

    // Home & Continue Watching
    all: 'All',
    continueWatching: 'Continue watching',
    clearAll: 'Clear all',
    seeAll: 'See all',
    backToAll: 'Back to All',

    // Watchlist
    manage: 'Manage',
    done: 'Done',
    filterWatchlist: 'Filter watchlist...',
    emptyWatchlistTitle: 'Your Cinova watchlist is empty',
    emptyWatchlistSubtitle:
      'Save movies and series while browsing to keep track of what to watch next.',
    exploreMovies: 'Explore Movies',
    importJson: 'Import JSON',

    // Backup & Restore
    exportFullBackup: 'Full Backup (JSON)',
    exportFullBackupDesc: 'Export Watchlist, Continue Watching, Search History & Settings',
    importFullBackup: 'Restore Backup (JSON)',
    importFullBackupDesc: 'Restore your Cinova data from a JSON backup file',
    exportWatchlist: 'Export Watchlist (JSON)',
    importWatchlist: 'Import Watchlist (JSON)',
    clearCache: 'Clear Cache',
    eraseLocalData: 'Erase all local data',

    // Info & Downloads
    share: 'Share',
    trailer: 'Trailer',
    searchDownloads: 'Search downloads...',
    storageUsed: 'Storage used',
  },
  id: {
    // Navigation & Sections
    settings: 'Pengaturan',
    preferences: 'Preferensi',
    appearance: 'Tampilan',
    extensions: 'Ekstensi',
    downloads: 'Unduhan',
    watchlist: 'Daftar Tonton',
    search: 'Pencarian',
    about: 'Tentang',
    updates: 'Pembaruan',
    dataManagement: 'Manajemen Data',
    language: 'Bahasa',
    languageDesc: 'Pilih bahasa tampilan untuk Cinova',

    // Home & Continue Watching
    all: 'Semua',
    continueWatching: 'Lanjutkan Menonton',
    clearAll: 'Hapus semua',
    seeAll: 'Lihat semua',
    backToAll: 'Kembali ke Semua',

    // Watchlist
    manage: 'Kelola',
    done: 'Selesai',
    filterWatchlist: 'Cari di daftar tonton...',
    emptyWatchlistTitle: 'Daftar tonton Cinova masih kosong',
    emptyWatchlistSubtitle:
      'Simpan film dan serial saat menjelajah agar mudah ditonton nanti.',
    exploreMovies: 'Jelajahi Film',
    importJson: 'Impor JSON',

    // Backup & Restore
    exportFullBackup: 'Backup Penuh (JSON)',
    exportFullBackupDesc: 'Ekspor Daftar Tonton, Lanjutkan Menonton, Riwayat Cari & Pengaturan',
    importFullBackup: 'Pulihkan Backup (JSON)',
    importFullBackupDesc: 'Pulihkan data Cinova dari file backup JSON',
    exportWatchlist: 'Ekspor Daftar Tonton (JSON)',
    importWatchlist: 'Impor Daftar Tonton (JSON)',
    clearCache: 'Bersihkan Cache',
    eraseLocalData: 'Hapus semua data lokal',

    // Info & Downloads
    share: 'Bagikan',
    trailer: 'Trailer',
    searchDownloads: 'Cari unduhan...',
    storageUsed: 'Penyimpanan terpakai',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export const getStoredLanguage = (): AppLanguage => {
  try {
    const saved = mainStorage.getString(LANGUAGE_STORAGE_KEY);
    if (saved === 'id' || saved === 'en') {
      return saved;
    }
  } catch {}
  return 'en';
};

export const translate = (
  language: AppLanguage,
  key: TranslationKey,
): string => {
  return translations[language]?.[key] ?? translations.en[key] ?? key;
};

interface LanguageState {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
}

export const useLanguageStore = create<LanguageState>()(set => ({
  language: getStoredLanguage(),
  setLanguage: language => {
    try {
      mainStorage.setString(LANGUAGE_STORAGE_KEY, language);
    } catch {}
    set({language});
  },
  toggleLanguage: () =>
    set(state => {
      const next: AppLanguage = state.language === 'en' ? 'id' : 'en';
      try {
        mainStorage.setString(LANGUAGE_STORAGE_KEY, next);
      } catch {}
      return {language: next};
    }),
}));

export const useT = () => {
  const language = useLanguageStore(state => state.language);
  const setLanguage = useLanguageStore(state => state.setLanguage);
  const toggleLanguage = useLanguageStore(state => state.toggleLanguage);
  const t = (key: TranslationKey) => translate(language, key);
  return {t, language, setLanguage, toggleLanguage};
};
