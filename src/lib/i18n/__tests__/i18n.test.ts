jest.mock('../../storage/StorageService', () => ({
  mainStorage: {
    getString: jest.fn(() => 'en'),
    setString: jest.fn(),
  },
}));

import {translations, translate, type TranslationKey} from '../index';

describe('Cinova i18n translations', () => {
  it('provides matching non-empty keys for both EN and ID', () => {
    const enKeys = Object.keys(translations.en) as TranslationKey[];
    const idKeys = Object.keys(translations.id) as TranslationKey[];

    expect(idKeys.sort()).toEqual([...enKeys].sort());

    for (const key of enKeys) {
      expect(translate('en', key).trim().length).toBeGreaterThan(0);
      expect(translate('id', key).trim().length).toBeGreaterThan(0);
    }
  });

  it('returns localized labels correctly', () => {
    expect(translate('en', 'settings')).toBe('Settings');
    expect(translate('id', 'settings')).toBe('Pengaturan');
    expect(translate('id', 'watchlist')).toBe('Daftar Tonton');
  });
});
